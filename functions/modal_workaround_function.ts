import { DefineFunction, Schema, SlackFunction } from "deno-slack-sdk/mod.ts";

export const ModalWorkaroundFunction = DefineFunction({
  callback_id: "modal_workaround_function",
  title: "Modal Anti-Close Workaround",
  description: "Modal con opción de reanudación efímera o cancelación explícita",
  source_file: "functions/modal_workaround_function.ts",
  input_parameters: {
    properties: {
      interactivity: { type: Schema.slack.types.interactivity },
    },
    required: ["interactivity"],
  },
  output_parameters: {
    properties: {
      nombre: { type: Schema.types.string },
      comentario: { type: Schema.types.string },
    },
    required: ["nombre", "comentario"],
  },
});

// 1. Estructura Reutilizable del Modal
const buildModalView = (nombreInicial = "", comentarioInicial = "") => ({
  type: "modal" as const,
  callback_id: "persistent_modal_view",
  notify_on_close: true,
  title: { type: "plain_text" as const, text: "Formulario Persistente" },
  submit: { type: "plain_text" as const, text: "Enviar" },
  close: { type: "plain_text" as const, text: "Cancelar" },
  blocks: [
    {
      type: "input",
      block_id: "block_nombre",
      element: {
        type: "plain_text_input",
        action_id: "input_nombre",
        initial_value: nombreInicial,
      },
      label: { type: "plain_text", text: "Nombre" },
    },
    {
      type: "input",
      block_id: "block_comentario",
      element: {
        type: "plain_text_input",
        action_id: "input_comentario",
        multiline: true,
        initial_value: comentarioInicial,
      },
      label: { type: "plain_text", text: "Comentario" },
    },
  ],
});

export default SlackFunction(
  ModalWorkaroundFunction,
  async ({ inputs, client }) => {
    // Apertura inicial del modal
    const response = await client.views.open({
      interactivity_pointer: inputs.interactivity.interactivity_pointer,
      view: buildModalView(),
    });

    if (response.error) return { completed: false, error: response.error };
    return { completed: false };
  },
)
  // 2. Manejador de Cierre: Envía mensaje efímero con dos opciones de decisión
  .addViewClosedHandler("persistent_modal_view", async ({ body, client }) => {
    console.log(">>> MODAL CERRADO. Ofreciendo opciones de reanudación o cancelación...");

    const userId = body.user.id;

    await client.chat.postEphemeral({
      channel: userId,
      user: userId,
      text: "Has cerrado el formulario.",
      blocks: [
        {
          type: "section",
          text: {
            type: "mrkdwn",
            text: "⚠️ **El formulario no fue enviado.** ¿Qué deseas hacer con esta solicitud?",
          },
        },
        {
          type: "actions",
          elements: [
            {
              type: "button",
              action_id: "reopen_modal_btn",
              text: { type: "plain_text", text: " Reabrir Formulario" },
              style: "primary",
            },
            {
              type: "button",
              action_id: "cancel_workflow_btn",
              text: { type: "plain_text", text: " Cancelar Definitivamente" },
              style: "danger",
            },
          ],
        },
      ],
    });
  })
  // 3. Manejador de Reabrir: Genera nuevo interactivity_pointer y reabre el modal
  .addBlockActionsHandler("reopen_modal_btn", async ({ body, client }) => {
    console.log(">>> USUARIO DECIDIÓ REABRIR EL MODAL.");

    const interactivityPointer = body.interactivity.interactivity_pointer;

    await client.views.open({
      interactivity_pointer: interactivityPointer,
      view: buildModalView(),
    });
  })
  // 4. Manejador de Cancelación Definitiva: Finaliza la función de forma limpia
  .addBlockActionsHandler("cancel_workflow_btn", async ({ body, client }) => {
    console.log(">>> USUARIO DECIDIÓ CANCELAR DEFINITIVAMENTE. Finalizando Custom Step...");

    // Finalizamos la ejecución del paso en el engine de workflows
    await client.functions.completeUnhandled({
      function_execution_id: body.function_data.execution_id,
    });

    console.log(">>> EJECUCIÓN CANCELADA Y LIMPIADA EXITOSAMENTE <<<");
  })
  // 5. Manejador de Envío: Finalización exitosa
  .addViewSubmissionHandler("persistent_modal_view", async ({ view, client, body }) => {
    console.log(">>> FORMULARIO ENVIADO EXITOSAMENTE.");

    const values = view.state.values;
    const nombre = values.block_nombre.input_nombre.value || "";
    const comentario = values.block_comentario.input_comentario.value || "";

    await client.functions.completeSuccess({
      function_execution_id: body.function_data.execution_id,
      outputs: { nombre, comentario },
    });
  });
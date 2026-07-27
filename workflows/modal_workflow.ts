import { DefineWorkflow, Schema } from "deno-slack-sdk/mod.ts";
import { ModalWorkaroundFunction } from "../functions/modal_workaround_function.ts";

export const ModalWorkflow = DefineWorkflow({
  callback_id: "modal_workflow",
  title: "Prueba de Modal Persistente",
  description: "Workflow para testear el reintento automático al cerrar un modal",
  input_parameters: {
    properties: {
      interactivity: {
        type: Schema.slack.types.interactivity,
      },
      channel: {
        type: Schema.slack.types.channel_id,
      },
    },
    required: ["interactivity"],
  },
});

// Agregamos el paso de la función
const step1 = ModalWorkflow.addStep(ModalWorkaroundFunction, {
  interactivity: ModalWorkflow.inputs.interactivity,
});

// Opcional: Publicar el resultado en un canal
ModalWorkflow.addStep(Schema.slack.functions.SendMessage, {
  channel_id: ModalWorkflow.inputs.channel,
  message: `*Formulario recibido con éxito*\n*Nombre:* ${step1.outputs.nombre}\n*Comentario:* ${step1.outputs.comentario}`,
});
import { Trigger } from "deno-slack-sdk/types.ts";
import { ModalWorkflow } from "../workflows/modal_workflow.ts";

const linkTrigger: Trigger<typeof ModalWorkflow.definition> = {
  type: "shortcut",
  name: "Probar Modal Persistente",
  description: "Abre el modal con workaround anti-cierre",
  workflow: `#/workflows/${ModalWorkflow.definition.callback_id}`,
  inputs: {
    interactivity: {
      value: "{{data.interactivity}}",
    },
    channel: {
      value: "{{data.channel_id}}",
    },
  },
};

export default linkTrigger;
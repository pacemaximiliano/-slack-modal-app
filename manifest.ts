import { Manifest } from "deno-slack-sdk/mod.ts";
import { ModalWorkaroundFunction } from "./functions/modal_workaround_function.ts";
import { ModalWorkflow } from "./workflows/modal_workflow.ts";

export default Manifest({
  name: "modal-workaround-app",
  description: "App para evitar el cierre accidental de modales",
  icon: "assets/default_app_icon.png",
  functions: [ModalWorkaroundFunction],
  workflows: [ModalWorkflow],
  outgoingDomains: [],
  botScopes: ["commands", "chat:write", "chat:write.public"],
});
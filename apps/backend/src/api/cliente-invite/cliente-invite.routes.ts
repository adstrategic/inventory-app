import { Router } from "express";
import { processRequest } from "zod-express-middleware";
import { crearClienteInviteSchema } from "./cliente-invite.validator.js";
import { postClienteInviteHandler } from "./cliente-invite.controller.js";

const router: Router = Router();

router.post(
  "/",
  processRequest({ body: crearClienteInviteSchema }),
  postClienteInviteHandler,
);

export default router;

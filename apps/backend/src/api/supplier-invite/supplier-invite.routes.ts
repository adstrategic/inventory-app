import { Router } from "express";
import { processRequest } from "zod-express-middleware";
import { crearSupplierInviteSchema } from "./supplier-invite.validator.js";
import { postSupplierInviteHandler } from "./supplier-invite.controller.js";

const router: Router = Router();

router.post(
  "/",
  processRequest({ body: crearSupplierInviteSchema }),
  postSupplierInviteHandler,
);

export default router;

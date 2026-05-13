import { Router } from "express";
import { processRequest } from "zod-express-middleware";
import { crearVendorInviteSchema } from "./vendor-invite.validator.js";
import { postVendorInviteHandler } from "./vendor-invite.controller.js";

const router: Router = Router();

router.post(
  "/",
  processRequest({ body: crearVendorInviteSchema }),
  postVendorInviteHandler,
);

export default router;

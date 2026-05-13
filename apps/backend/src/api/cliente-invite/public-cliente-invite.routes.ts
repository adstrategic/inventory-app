import { Router } from "express";
import { processRequest } from "zod-express-middleware";
import {
  inviteTokenParamSchema,
  publicCiudadesQuerySchema,
  publicRegistrarClienteBodySchema,
} from "./cliente-invite.validator.js";
import {
  getPublicInviteCiudadesHandler,
  getPublicInviteMetadataHandler,
  postPublicInviteSubmitHandler,
} from "./public-cliente-invite.controller.js";

import { createSimpleRateLimiter } from "./simple-rate-limit.js";

const router: Router = Router();

const readLimiter = createSimpleRateLimiter(120, 60_000);
const writeLimiter = createSimpleRateLimiter(20, 60_000);

router.get(
  "/:token",
  readLimiter,
  processRequest({ params: inviteTokenParamSchema }),
  getPublicInviteMetadataHandler,
);

router.post(
  "/:token/submit",
  writeLimiter,
  processRequest({
    params: inviteTokenParamSchema,
    body: publicRegistrarClienteBodySchema,
  }),
  postPublicInviteSubmitHandler,
);

export default router;

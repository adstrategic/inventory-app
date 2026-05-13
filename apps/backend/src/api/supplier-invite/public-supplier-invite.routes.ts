import { Router } from "express";
import { processRequest } from "zod-express-middleware";
import {
  inviteTokenParamSchema,
  publicRegistrarSupplierBodySchema,
} from "./supplier-invite.validator.js";
import {
  getPublicInviteMetadataHandler,
  postPublicInviteSubmitHandler,
} from "./public-supplier-invite.controller.js";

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
    body: publicRegistrarSupplierBodySchema,
  }),
  postPublicInviteSubmitHandler,
);

export default router;

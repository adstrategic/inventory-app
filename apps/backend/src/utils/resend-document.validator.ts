import { z } from "zod";

/** Body for the "resend document by email" endpoints. */
export const resendDocumentBodySchema = z.object({
  email: z.string().trim().email("Valid email is required"),
});

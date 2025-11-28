import { z } from "zod";

// Schema for getting document by ID
export const getDocumentByIdSchema = z.object({
  documentId: z.coerce
    .number()
    .int()
    .positive("The document ID must be a positive number"),
});

// Types
export type GetDocumentByIdParams = z.infer<typeof getDocumentByIdSchema>;


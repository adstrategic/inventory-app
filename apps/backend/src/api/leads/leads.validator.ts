import { z } from "zod";

export const createLeadSchema = z.object({
  companyName: z.string().min(1).max(255),
  email: z.string().email().max(255),
  blueBookNumber: z.string().max(30).nullable().optional(),
  location: z.string().max(150).nullable().optional(),
  phone: z.string().max(30).nullable().optional(),
  active: z.boolean().optional(),
});

export const updateLeadSchema = z.object({
  companyName: z.string().min(1).max(255).optional(),
  email: z.string().email().max(255).optional(),
  blueBookNumber: z.string().max(30).nullable().optional(),
  location: z.string().max(150).nullable().optional(),
  phone: z.string().max(30).nullable().optional(),
  active: z.boolean().optional(),
});

export const leadIdParamsSchema = z.object({
  id: z.coerce.number().int().positive(),
});

export type CreateLeadDto = z.infer<typeof createLeadSchema>;
export type UpdateLeadDto = z.infer<typeof updateLeadSchema>;

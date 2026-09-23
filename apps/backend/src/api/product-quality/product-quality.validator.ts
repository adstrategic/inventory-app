import { z } from "zod";

export const productQualityReportSchema = z.object({
  arrivalTime: z.string().max(50).optional().default(""),
  buyer: z.string().max(200).default(""),
  buyerContacted: z.string().min(1).max(20),
  date: z.string().min(1).max(40),
  lot: z.string().min(1).max(100),
  notes: z.string().max(5000).default(""),
  photos: z.array(z.string().startsWith("data:image/")).max(100).default([]),
  product: z.string().min(1).max(200),
  quality: z.string().max(200).default(""),
  quantity: z.string().max(50).default("0"),
  repackAuthorized: z.string().min(1).max(20),
  responsable: z.string().min(1).max(100),
  returnMade: z.string().min(1).max(20),
  returnNumber: z.string().max(50).default("0"),
  returnValue: z.string().max(50).default("No"),
  reviewedBoxes: z.string().max(50).default("0"),
  totalBoxes: z.string().max(50).default("0"),
  vendor: z.string().max(200).default(""),
});

export const downloadProductQualitySchema = productQualityReportSchema;

export const sendProductQualitySchema = productQualityReportSchema.extend({
  recipients: z
    .array(z.string().email())
    .min(1, "At least one recipient is required")
    .max(20),
});

export type ProductQualityReportDto = z.infer<typeof productQualityReportSchema>;
export type DownloadProductQualityDto = z.infer<
  typeof downloadProductQualitySchema
>;
export type SendProductQualityDto = z.infer<typeof sendProductQualitySchema>;

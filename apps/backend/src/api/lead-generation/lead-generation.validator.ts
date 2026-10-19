import { z } from "zod";

const priceItemSchema = z.object({
  name: z.string().min(1).max(200),
  quantity: z.number().int().positive().nullable().optional(),
  priceMode: z.enum(["FIXED", "RANGE"]),
  fixed: z.number().nonnegative().nullable().optional(),
  min: z.number().nonnegative().nullable().optional(),
  max: z.number().nonnegative().nullable().optional(),
});

export const saveLeadGenCatalogSchema = z.object({
  items: z.array(priceItemSchema).max(200),
});

const sendPriceListItemSchema = z.object({
  name: z.string().min(1).max(200),
  price: z.string().min(1).max(50),
  quantity: z.number().int().positive().nullable().optional(),
});

export const sendPriceListSchema = z.object({
  items: z.array(sendPriceListItemSchema).max(200),
});

export type SaveLeadGenCatalogDto = z.infer<typeof saveLeadGenCatalogSchema>;
export type SaveLeadGenCatalogItemDto = z.infer<typeof priceItemSchema>;
export type SendPriceListDto = z.infer<typeof sendPriceListSchema>;

import { z } from "zod";

export const updateReminderConfigSchema = z.object({
  statementRemindersEnabled: z.boolean(),
});

export type UpdateReminderConfigBody = z.infer<
  typeof updateReminderConfigSchema
>;

import { z } from "zod";

export const invitationFormSchema = z.object({
  email: z
    .string()
    .min(1, "El email es requerido")
    .email("Por favor ingresa un email válido"),
  role: z.enum(["org_admin", "warehouse_manager"], {
    required_error: "El rol es requerido",
  }),
});

export type InvitationFormData = z.infer<typeof invitationFormSchema>;

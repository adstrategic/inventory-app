import { z } from "zod";

// Enum para estados de invitación
export const InvitationStatus = z.enum([
  "PENDING",
  "ACCEPTED",
  "EXPIRED",
  "CANCELLED",
]);

// Esquema para crear invitación
export const createInvitationSchema = z.object({
  email: z.string().email("Invalid email"),
  role: z.enum(["org_admin", "warehouse_manager"], {
    errorMap: () => ({
      message: "The role must be: org_admin or warehouse_manager",
    }),
  }),
  message: z
    .string()
    .max(500, "The message cannot exceed 500 characters")
    .optional()
    .nullable(),
});

// Esquema para listar invitaciones
export const listInvitationsSchema = z.object({
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(10),
  status: InvitationStatus.optional(),
  search: z.string().optional(), // Buscar por email o código
});

// Esquema para obtener invitación por código
export const getInvitationByCodeSchema = z.object({
  code: z.string().min(1, "The code is required"),
});

// Esquema para aceptar invitación
export const acceptInvitationSchema = z.object({
  code: z.string().min(1, "The code is required"),
});

// Esquema para cancelar invitación
export const cancelInvitationSchema = z.object({
  id: z.string().uuid("Invalid ID"),
});

// Esquema para eliminar usuario
export const deleteUserSchema = z.object({
  userId: z.string().uuid("Invalid user ID"),
});

// Tipos TypeScript
export type CreateInvitationDto = z.infer<typeof createInvitationSchema>;
export type ListInvitationsDto = z.infer<typeof listInvitationsSchema>;
export type AcceptInvitationDto = z.infer<typeof acceptInvitationSchema>;
export type CancelInvitationDto = z.infer<typeof cancelInvitationSchema>;
export type DeleteUserDto = z.infer<typeof deleteUserSchema>;

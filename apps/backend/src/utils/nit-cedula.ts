import { z } from "zod";

/** Letters, digits, and hyphens (e.g. CL100012 or 900123456-1). */
export const NIT_CEDULA_REGEX = /^[A-Za-z0-9-]+$/;

export const nitCedulaSchema = (maxLength = 40) =>
  z
    .string({ required_error: "NIT/Cedula is required" })
    .min(1, "NIT/Cedula cannot be empty")
    .max(maxLength, `NIT/Cedula cannot exceed ${maxLength} characters`)
    .regex(
      NIT_CEDULA_REGEX,
      "NIT/Cedula must contain only letters, numbers, and hyphens",
    );

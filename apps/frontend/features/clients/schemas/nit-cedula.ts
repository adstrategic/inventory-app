import { z } from "zod";

/** Letters, digits, and hyphens (e.g. CL100012 or 900123456-1). */
export const NIT_CEDULA_REGEX = /^[A-Za-z0-9-]+$/;

export const nitCedulaField = (maxLength: number) =>
  z
    .string()
    .min(1, "NIT/ID is required")
    .max(maxLength, `NIT/ID must be ${maxLength} characters or less`)
    .regex(
      NIT_CEDULA_REGEX,
      "NIT/ID must contain only letters, numbers, and hyphens",
    );

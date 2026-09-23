import { prisma } from "../../core/db.js";
import type { CreateLeadDto, UpdateLeadDto } from "./leads.validator.js";

/**
 * Lead contacts for lead-generation emails.
 *
 * Sends currently go to LEAD_GEN_TEST_EMAIL only. When real sending is enabled,
 * filter with `LDActivo: true` and de-duplicate by email before sending.
 */
export const listLeads = async (organizationId: string) => {
  return prisma.lead.findMany({
    where: { LDOrganizationId: organizationId },
    orderBy: { LDCompanyName: "asc" },
  });
};

export const createLead = async (
  dto: CreateLeadDto,
  organizationId: string,
  usuario: string,
) => {
  return prisma.lead.create({
    data: {
      LDOrganizationId: organizationId,
      LDCompanyName: dto.companyName.trim(),
      LDEmail: dto.email.trim(),
      LDBlueBookNumber: dto.blueBookNumber?.trim() || null,
      LDLocation: dto.location?.trim() || null,
      LDPhone: dto.phone?.trim() || null,
      LDActivo: dto.active ?? true,
      usuario,
    },
  });
};

export const updateLead = async (
  id: number,
  dto: UpdateLeadDto,
  organizationId: string,
) => {
  const existing = await prisma.lead.findFirst({
    where: { LDId: id, LDOrganizationId: organizationId },
    select: { LDId: true },
  });
  if (!existing) {
    throw new Error("Lead not found.");
  }

  const data: Record<string, unknown> = {};
  if (dto.companyName !== undefined) {
    data.LDCompanyName = dto.companyName.trim();
  }
  if (dto.email !== undefined) {
    data.LDEmail = dto.email.trim();
  }
  if (dto.blueBookNumber !== undefined) {
    data.LDBlueBookNumber = dto.blueBookNumber?.trim() || null;
  }
  if (dto.location !== undefined) {
    data.LDLocation = dto.location?.trim() || null;
  }
  if (dto.phone !== undefined) {
    data.LDPhone = dto.phone?.trim() || null;
  }
  if (dto.active !== undefined) {
    data.LDActivo = dto.active;
  }

  return prisma.lead.update({
    where: { LDId: id },
    data,
  });
};

export const deleteLead = async (id: number, organizationId: string) => {
  const existing = await prisma.lead.findFirst({
    where: { LDId: id, LDOrganizationId: organizationId },
    select: { LDId: true },
  });
  if (!existing) {
    throw new Error("Lead not found.");
  }

  await prisma.lead.delete({ where: { LDId: id } });
};

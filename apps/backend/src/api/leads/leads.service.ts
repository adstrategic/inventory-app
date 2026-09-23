import { prisma } from "../../core/db.js";
import type { CreateLeadDto, UpdateLeadDto } from "./leads.validator.js";

/**
 * Lead contacts for lead-generation emails.
 *
 * When LEAD_GEN_TEST_EMAIL is unset, sends use active leads only
 * ({@link listActiveLeadEmails}), de-duplicated by email.
 */
export const listLeads = async (organizationId: string) => {
  return prisma.lead.findMany({
    where: { LDOrganizationId: organizationId },
    orderBy: { LDCompanyName: "asc" },
  });
};

/**
 * Active lead emails for outbound sends, de-duplicated case-insensitively
 * (first company name order wins for duplicate addresses).
 */
export const listActiveLeadEmails = async (
  organizationId: string,
): Promise<string[]> => {
  const leads = await prisma.lead.findMany({
    where: {
      LDOrganizationId: organizationId,
      LDActivo: true,
    },
    orderBy: { LDCompanyName: "asc" },
    select: { LDEmail: true },
  });

  const seen = new Set<string>();
  const emails: string[] = [];
  for (const lead of leads) {
    const email = lead.LDEmail.trim();
    if (!email) continue;
    const key = email.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    emails.push(email);
  }
  return emails;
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

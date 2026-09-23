import { prisma } from "../../core/db.js";
import { LeadGenPriceMode, Prisma } from "../../generated/prisma/client.js";
import type { SaveLeadGenCatalogItemDto } from "./lead-generation.validator.js";

const catalogInclude = {
  invcaruni: {
    include: {
      grupo: true,
      unidadDeMedida: true,
      origenPais: {
        select: {
          id: true,
          nombre: true,
        },
      },
    },
  },
} satisfies Prisma.LeadGenerationItemInclude;

export const getCatalog = async (organizationId: string) => {
  return prisma.leadGenerationItem.findMany({
    where: { LGIOrganizationId: organizationId },
    orderBy: { LGINro: "asc" },
    include: catalogInclude,
  });
};

export const saveCatalog = async (
  items: SaveLeadGenCatalogItemDto[],
  organizationId: string,
  usuario: string,
) => {
  if (items.length > 0) {
    const productIds = items.map((item) => item.productId);
    const products = await prisma.invcaruni.findMany({
      where: {
        CKId: { in: productIds },
        CKOrganizationId: organizationId,
      },
      select: { CKId: true },
    });
    const foundIds = new Set(products.map((p) => p.CKId));
    const missing = productIds.filter((id) => !foundIds.has(id));
    if (missing.length > 0) {
      throw new Error(
        `Products not found or do not belong to the organization: ${missing.join(", ")}`,
      );
    }
  }

  await prisma.$transaction(async (tx) => {
    await tx.leadGenerationItem.deleteMany({
      where: { LGIOrganizationId: organizationId },
    });

    if (items.length === 0) return;

    await tx.leadGenerationItem.createMany({
      data: items.map((item, index) => {
        const isFixed = item.priceMode === "FIXED";
        return {
          LGIOrganizationId: organizationId,
          LGIInvcaruniId: item.productId,
          LGINro: index + 1,
          LGIPriceMode: isFixed
            ? LeadGenPriceMode.FIXED
            : LeadGenPriceMode.RANGE,
          LGIPrecioFijo: isFixed ? (item.fixed ?? null) : null,
          LGIPrecioMin: !isFixed ? (item.min ?? null) : null,
          LGIPrecioMax: !isFixed ? (item.max ?? null) : null,
          usuario,
        };
      }),
    });
  });

  return getCatalog(organizationId);
};

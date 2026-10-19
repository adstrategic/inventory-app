import { prisma } from "../../core/db.js";
import { LeadGenPriceMode } from "../../generated/prisma/client.js";
import type { SaveLeadGenCatalogItemDto } from "./lead-generation.validator.js";

export const getCatalog = async (organizationId: string) => {
  return prisma.leadGenerationItem.findMany({
    where: { LGIOrganizationId: organizationId },
    orderBy: { LGINro: "asc" },
  });
};

export const saveCatalog = async (
  items: SaveLeadGenCatalogItemDto[],
  organizationId: string,
  usuario: string,
) => {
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
          LGINombre: item.name,
          LGICantidad: item.quantity ?? null,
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

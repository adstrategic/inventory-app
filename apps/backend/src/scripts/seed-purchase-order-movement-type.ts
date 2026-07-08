/**
 * Seeds the inbound (entry) movement type used by purchase orders.
 *
 * Each organization needs exactly one Tmovkar with TProposito = PURCHASE_ORDER
 * (TTipo = 1, entry) so that registering a PACKAGE LIST (physical reception)
 * for a MAIN purchase order can create its ZERO-COST inventory entries
 * (MVEsCostoTemporalCero). The real cost is set later, when a payable invoice
 * covers the package list and re-costs those entries (which also corrects the
 * cost of exits already made). Zero-cost entries never touch the weighted
 * average, so TRecalcular=true is safe: it only applies once a cost exists.
 *
 * Run with:
 *   npx tsx src/scripts/seed-purchase-order-movement-type.ts            (all orgs)
 *   npx tsx src/scripts/seed-purchase-order-movement-type.ts <orgId>    (one org)
 */
import { prisma } from "../core/db.js";
import { TipoPropositoMovkar } from "../generated/prisma/enums.js";

async function seedForOrganization(organizationId: string) {
  const existing = await prisma.tmovkar.findFirst({
    where: {
      TOrganizationId: organizationId,
      TProposito: TipoPropositoMovkar.PURCHASE_ORDER,
    },
  });
  if (existing) {
    console.log(
      `[skip] org ${organizationId} already has a PURCHASE_ORDER movement type (TId ${existing.TId})`,
    );
    return;
  }

  // Next TClase for entry types (TTipo = 1) and next org sequence.
  const lastEntry = await prisma.tmovkar.findFirst({
    where: { TOrganizationId: organizationId, TTipo: 1 },
    orderBy: { TClase: "desc" },
  });
  const nextClase = (lastEntry?.TClase || 0) + 1;

  const lastSeq = await prisma.tmovkar.findFirst({
    where: { TOrganizationId: organizationId },
    orderBy: { TOrgSecuencia: "desc" },
  });
  const nextSeq = (lastSeq?.TOrgSecuencia || 0) + 1;

  const created = await prisma.tmovkar.create({
    data: {
      TOrganizationId: organizationId,
      TProposito: TipoPropositoMovkar.PURCHASE_ORDER,
      TTipo: 1, // entrada (entry)
      TClase: nextClase,
      TDescripcion: "Compra (Orden de Compra)",
      TAbreviatura: "COMPRA",
      TValor: 1,
      TAfecta: true,
      TProv: true,
      TRecalcular: true,
      // TRequiere / TPedido / TFactura / TCliente / TAjusteInventario default to false.
      TOrgSecuencia: nextSeq,
      usuario: "system-seed",
    },
  });
  console.log(
    `[ok] org ${organizationId}: created PURCHASE_ORDER movement type (TId ${created.TId})`,
  );
}

async function main() {
  const orgArg = process.argv[2];
  if (orgArg) {
    await seedForOrganization(orgArg);
  } else {
    const orgs = await prisma.organization.findMany({ select: { id: true } });
    for (const org of orgs) {
      await seedForOrganization(org.id);
    }
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (err) => {
    console.error(err);
    await prisma.$disconnect();
    process.exit(1);
  });

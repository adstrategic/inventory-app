/*
  Warnings:

  - The values [PENDING_COST,COSTED] on the enum `EstadoPackageList` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "business"."EstadoPackageList_new" AS ENUM ('PENDING_INVOICE', 'INVOICED');
ALTER TABLE "business"."package_list_g" ALTER COLUMN "PLGEstado" DROP DEFAULT;
ALTER TABLE "business"."package_list_g" ALTER COLUMN "PLGEstado" TYPE "business"."EstadoPackageList_new" USING ("PLGEstado"::text::"business"."EstadoPackageList_new");
ALTER TYPE "business"."EstadoPackageList" RENAME TO "EstadoPackageList_old";
ALTER TYPE "business"."EstadoPackageList_new" RENAME TO "EstadoPackageList";
DROP TYPE "business"."EstadoPackageList_old";
ALTER TABLE "business"."package_list_g" ALTER COLUMN "PLGEstado" SET DEFAULT 'PENDING_INVOICE';
COMMIT;

-- AlterTable
ALTER TABLE "business"."package_list_g" ALTER COLUMN "PLGEstado" SET DEFAULT 'PENDING_INVOICE';

-- CreateTable
CREATE TABLE "business"."cost_variance" (
    "CVId" SERIAL NOT NULL,
    "CVOrganizationId" TEXT NOT NULL,
    "CVInvcaruniId" INTEGER NOT NULL,
    "CVAlmacenId" INTEGER NOT NULL,
    "CVMes" SMALLINT NOT NULL,
    "CVAno" SMALLINT NOT NULL,
    "CVFecha" TIMESTAMP(3) NOT NULL,
    "CVValorInventario" DECIMAL(13,2) NOT NULL,
    "CVValorGasto" DECIMAL(13,2) NOT NULL,
    "CVCantidadEnMano" DECIMAL(9,2) NOT NULL,
    "CVCantidadRecibida" DECIMAL(9,2) NOT NULL,
    "CVPayableInvoiceUId" INTEGER NOT NULL,
    "CVMovkarId" INTEGER NOT NULL,
    "creadoOModificado" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "usuario" VARCHAR(50) NOT NULL,

    CONSTRAINT "cost_variance_pkey" PRIMARY KEY ("CVId")
);

-- CreateIndex
CREATE INDEX "cost_variance_CVOrganizationId_CVInvcaruniId_CVAlmacenId_CV_idx" ON "business"."cost_variance"("CVOrganizationId", "CVInvcaruniId", "CVAlmacenId", "CVMes", "CVAno");

-- CreateIndex
CREATE INDEX "cost_variance_CVOrganizationId_CVMes_CVAno_idx" ON "business"."cost_variance"("CVOrganizationId", "CVMes", "CVAno");

-- CreateIndex
CREATE UNIQUE INDEX "cost_variance_CVPayableInvoiceUId_key" ON "business"."cost_variance"("CVPayableInvoiceUId");

-- AddForeignKey
ALTER TABLE "business"."cost_variance" ADD CONSTRAINT "cost_variance_CVOrganizationId_fkey" FOREIGN KEY ("CVOrganizationId") REFERENCES "auth"."organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "business"."cost_variance" ADD CONSTRAINT "cost_variance_CVInvcaruniId_fkey" FOREIGN KEY ("CVInvcaruniId") REFERENCES "business"."invcaruni"("CKId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "business"."cost_variance" ADD CONSTRAINT "cost_variance_CVAlmacenId_fkey" FOREIGN KEY ("CVAlmacenId") REFERENCES "business"."almacenes"("ALId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "business"."cost_variance" ADD CONSTRAINT "cost_variance_CVPayableInvoiceUId_fkey" FOREIGN KEY ("CVPayableInvoiceUId") REFERENCES "business"."payable_invoice_u"("PIUId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "business"."cost_variance" ADD CONSTRAINT "cost_variance_CVMovkarId_fkey" FOREIGN KEY ("CVMovkarId") REFERENCES "business"."movkar"("MVId") ON DELETE RESTRICT ON UPDATE CASCADE;

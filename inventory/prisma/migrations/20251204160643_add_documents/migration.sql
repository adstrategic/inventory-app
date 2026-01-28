/*
  Warnings:

  - Made the column `DOGVendedorId` on table `dispatch_order_g` required. This step will fail if there are existing NULL values in that column.
  - Made the column `DOULote` on table `dispatch_order_u` required. This step will fail if there are existing NULL values in that column.
  - Made the column `DOUTipoMovimientoId` on table `dispatch_order_u` required. This step will fail if there are existing NULL values in that column.

*/
-- CreateEnum
CREATE TYPE "DocumentType" AS ENUM ('DISPATCH_ORDER', 'PURCHASE_ORDER', 'INVOICE');

-- DropForeignKey
ALTER TABLE "dispatch_order_g" DROP CONSTRAINT "dispatch_order_g_DOGVendedorId_fkey";

-- DropForeignKey
ALTER TABLE "dispatch_order_u" DROP CONSTRAINT "dispatch_order_u_DOUTipoMovimientoId_fkey";

-- AlterTable
ALTER TABLE "dispatch_order_g" ALTER COLUMN "DOGVendedorId" SET NOT NULL;

-- AlterTable
ALTER TABLE "dispatch_order_u" ALTER COLUMN "DOULote" SET NOT NULL,
ALTER COLUMN "DOUTipoMovimientoId" SET NOT NULL;

-- CreateTable
CREATE TABLE "documents" (
    "DOCId" SERIAL NOT NULL,
    "DOCOrganizacionId" TEXT NOT NULL,
    "DOCDocumentType" "DocumentType" NOT NULL,
    "DOCDocumentId" INTEGER NOT NULL,
    "DOCFileName" TEXT NOT NULL,
    "DOCOriginalFileName" TEXT NOT NULL,
    "DOCFileKey" TEXT NOT NULL,
    "DOCFileSize" INTEGER NOT NULL,
    "DOCMimeType" TEXT NOT NULL,
    "DOCUploadedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "DOCUploadedBy" VARCHAR(50) NOT NULL,

    CONSTRAINT "documents_pkey" PRIMARY KEY ("DOCId")
);

-- CreateIndex
CREATE INDEX "documents_DOCOrganizacionId_DOCDocumentType_DOCDocumentId_idx" ON "documents"("DOCOrganizacionId", "DOCDocumentType", "DOCDocumentId");

-- CreateIndex
CREATE INDEX "documents_DOCOrganizacionId_DOCDocumentType_idx" ON "documents"("DOCOrganizacionId", "DOCDocumentType");

-- AddForeignKey
ALTER TABLE "documents" ADD CONSTRAINT "documents_DOCOrganizacionId_fkey" FOREIGN KEY ("DOCOrganizacionId") REFERENCES "organizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dispatch_order_g" ADD CONSTRAINT "dispatch_order_g_DOGVendedorId_fkey" FOREIGN KEY ("DOGVendedorId") REFERENCES "vendedores"("VId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dispatch_order_u" ADD CONSTRAINT "dispatch_order_u_DOUTipoMovimientoId_fkey" FOREIGN KEY ("DOUTipoMovimientoId") REFERENCES "tmovkar"("TId") ON DELETE RESTRICT ON UPDATE CASCADE;

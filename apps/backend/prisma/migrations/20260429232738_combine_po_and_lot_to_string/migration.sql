/*
  Warnings:

  - You are about to drop the column `FGPurchaseOrderId` on the `facturag` table. All the data in the column will be lost.
  - You are about to drop the column `MVPedido` on the `movkar` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "business"."dispatch_order_u" ALTER COLUMN "DOULote" SET DATA TYPE TEXT;

-- AlterTable
ALTER TABLE "business"."facturag" DROP COLUMN "FGPurchaseOrderId";

-- AlterTable
ALTER TABLE "business"."facturau" ADD COLUMN     "FUOriginalItemId" INTEGER,
ALTER COLUMN "FULote" SET DATA TYPE TEXT;

-- AlterTable
ALTER TABLE "business"."kardex_det" ALTER COLUMN "KDLote" SET DATA TYPE TEXT;

-- AlterTable
ALTER TABLE "business"."kardex_lote" ALTER COLUMN "KLLote" SET DATA TYPE TEXT;

-- AlterTable
ALTER TABLE "business"."movkar" DROP COLUMN "MVPedido",
ALTER COLUMN "MVLote" SET DATA TYPE TEXT;

-- CreateIndex
CREATE INDEX "facturau_FUOrganizationId_FUOriginalItemId_idx" ON "business"."facturau"("FUOrganizationId", "FUOriginalItemId");

-- AddForeignKey
ALTER TABLE "business"."facturau" ADD CONSTRAINT "facturau_FUOriginalItemId_fkey" FOREIGN KEY ("FUOriginalItemId") REFERENCES "business"."facturau"("FUId") ON DELETE SET NULL ON UPDATE CASCADE;

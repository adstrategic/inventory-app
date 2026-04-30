/*
  Warnings:

  - You are about to drop the column `DOUCantidadDevuelta` on the `dispatch_order_u` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "dispatch_order_u" DROP COLUMN "DOUCantidadDevuelta",
ADD COLUMN     "DOUTipoMovimientoId" INTEGER;

-- AddForeignKey
ALTER TABLE "dispatch_order_u" ADD CONSTRAINT "dispatch_order_u_DOUTipoMovimientoId_fkey" FOREIGN KEY ("DOUTipoMovimientoId") REFERENCES "tmovkar"("TId") ON DELETE SET NULL ON UPDATE CASCADE;

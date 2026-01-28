/*
  Warnings:

  - You are about to drop the column `FUImpuesto` on the `facturau` table. All the data in the column will be lost.
  - You are about to drop the column `FUVrUnitario` on the `facturau` table. All the data in the column will be lost.
  - You are about to alter the column `FUCantidad` on the `facturau` table. The data in that column could be lost. The data in that column will be cast from `Decimal(6,2)` to `Integer`.

*/
-- AlterEnum
ALTER TYPE "EstadoFactura" ADD VALUE 'INVOICED';

-- DropForeignKey
ALTER TABLE "movkar" DROP CONSTRAINT "movkar_MVClienteId_fkey";

-- DropForeignKey
ALTER TABLE "movkar" DROP CONSTRAINT "movkar_MVProveedorId_fkey";

-- AlterTable
ALTER TABLE "facturag" ADD COLUMN     "FGValorTotal" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "facturau" DROP COLUMN "FUImpuesto",
DROP COLUMN "FUVrUnitario",
ADD COLUMN     "FUVrConImpuesto" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "FUVrNeto" INTEGER NOT NULL DEFAULT 0,
ALTER COLUMN "FUCantidad" SET DATA TYPE INTEGER,
ALTER COLUMN "FUDetalle" SET DATA TYPE TEXT,
ALTER COLUMN "FUDescuento" SET DATA TYPE INTEGER;

-- AddForeignKey
ALTER TABLE "movkar" ADD CONSTRAINT "movkar_MVProveedorId_fkey" FOREIGN KEY ("MVProveedorId") REFERENCES "mproved"("MPId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "movkar" ADD CONSTRAINT "movkar_MVClienteId_fkey" FOREIGN KEY ("MVClienteId") REFERENCES "cltemae"("CId") ON DELETE RESTRICT ON UPDATE CASCADE;

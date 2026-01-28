/*
  Warnings:

  - You are about to drop the column `FGValorTotal` on the `facturag` table. All the data in the column will be lost.
  - You are about to drop the column `FUVrConImpuesto` on the `facturau` table. All the data in the column will be lost.
  - Added the required column `FGValorTotalBruto` to the `facturag` table without a default value. This is not possible if the table is not empty.
  - Added the required column `FGValorTotalNeto` to the `facturag` table without a default value. This is not possible if the table is not empty.
  - Changed the type of `FGPago` on the `facturag` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Added the required column `FUVrBruto` to the `facturau` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "TipoPago" AS ENUM ('CONTADO', 'CANJE', 'CREDITO');

-- AlterTable
ALTER TABLE "facturag" DROP COLUMN "FGValorTotal",
ADD COLUMN     "FGValorTotalBruto" INTEGER NOT NULL,
ADD COLUMN     "FGValorTotalNeto" INTEGER NOT NULL,
DROP COLUMN "FGPago",
ADD COLUMN     "FGPago" "TipoPago" NOT NULL;

-- AlterTable
ALTER TABLE "facturau" DROP COLUMN "FUVrConImpuesto",
ADD COLUMN     "FUTieneImpuesto" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "FUVrBruto" INTEGER NOT NULL,
ALTER COLUMN "FUVrNeto" DROP DEFAULT;

-- CreateIndex
CREATE INDEX "facturag_FGPago_idx" ON "facturag"("FGPago");

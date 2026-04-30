/*
  Warnings:

  - You are about to alter the column `DOUCantidad` on the `dispatch_order_u` table. The data in that column could be lost. The data in that column will be cast from `Integer` to `Decimal(9,2)`.
  - You are about to alter the column `DOUDescuento` on the `dispatch_order_u` table. The data in that column could be lost. The data in that column will be cast from `Integer` to `Decimal(9,2)`.
  - You are about to alter the column `DOUVrNeto` on the `dispatch_order_u` table. The data in that column could be lost. The data in that column will be cast from `Integer` to `Decimal(9,2)`.
  - You are about to alter the column `DOUVrBruto` on the `dispatch_order_u` table. The data in that column could be lost. The data in that column will be cast from `Integer` to `Decimal(9,2)`.
  - You are about to alter the column `DOUVrUnitario` on the `dispatch_order_u` table. The data in that column could be lost. The data in that column will be cast from `Integer` to `Decimal(9,2)`.
  - You are about to alter the column `FUCantidad` on the `facturau` table. The data in that column could be lost. The data in that column will be cast from `Integer` to `Decimal(9,2)`.
  - You are about to alter the column `FUDescuento` on the `facturau` table. The data in that column could be lost. The data in that column will be cast from `Integer` to `Decimal(9,2)`.
  - You are about to alter the column `FUVrNeto` on the `facturau` table. The data in that column could be lost. The data in that column will be cast from `Integer` to `Decimal(9,2)`.
  - You are about to alter the column `FUVrBruto` on the `facturau` table. The data in that column could be lost. The data in that column will be cast from `Integer` to `Decimal(9,2)`.
  - You are about to alter the column `FUVrUnitario` on the `facturau` table. The data in that column could be lost. The data in that column will be cast from `Integer` to `Decimal(9,2)`.
  - A unique constraint covering the columns `[TorganizationId,TProposito]` on the table `tmovkar` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "dispatch_order_u" ALTER COLUMN "DOUCantidad" SET DATA TYPE DECIMAL(9,2),
ALTER COLUMN "DOUDescuento" SET DATA TYPE DECIMAL(9,2),
ALTER COLUMN "DOUVrNeto" SET DATA TYPE DECIMAL(9,2),
ALTER COLUMN "DOUVrBruto" SET DATA TYPE DECIMAL(9,2),
ALTER COLUMN "DOUVrUnitario" SET DATA TYPE DECIMAL(9,2);

-- AlterTable
ALTER TABLE "facturau" ALTER COLUMN "FUCantidad" SET DATA TYPE DECIMAL(9,2),
ALTER COLUMN "FUDescuento" SET DATA TYPE DECIMAL(9,2),
ALTER COLUMN "FUVrNeto" SET DATA TYPE DECIMAL(9,2),
ALTER COLUMN "FUVrBruto" SET DATA TYPE DECIMAL(9,2),
ALTER COLUMN "FUVrUnitario" SET DATA TYPE DECIMAL(9,2);

-- CreateIndex
CREATE UNIQUE INDEX "tmovkar_TorganizationId_TProposito_key" ON "tmovkar"("TorganizationId", "TProposito");

/*
  Warnings:

  - You are about to alter the column `DOGValorTotalNeto` on the `dispatch_order_g` table. The data in that column could be lost. The data in that column will be cast from `Integer` to `Decimal(9,2)`.
  - You are about to alter the column `DOGValorTotalBruto` on the `dispatch_order_g` table. The data in that column could be lost. The data in that column will be cast from `Integer` to `Decimal(9,2)`.
  - You are about to alter the column `FGValorTotalBruto` on the `facturag` table. The data in that column could be lost. The data in that column will be cast from `Integer` to `Decimal(9,2)`.
  - You are about to alter the column `FGValorTotalNeto` on the `facturag` table. The data in that column could be lost. The data in that column will be cast from `Integer` to `Decimal(9,2)`.
  - You are about to alter the column `FGSaldo` on the `facturag` table. The data in that column could be lost. The data in that column will be cast from `Integer` to `Decimal(9,2)`.
  - You are about to alter the column `MCValor` on the `mov_cxc` table. The data in that column could be lost. The data in that column will be cast from `Integer` to `Decimal(9,2)`.

*/
-- AlterTable
ALTER TABLE "dispatch_order_g" ALTER COLUMN "DOGValorTotalNeto" SET DATA TYPE DECIMAL(9,2),
ALTER COLUMN "DOGValorTotalBruto" SET DATA TYPE DECIMAL(9,2);

-- AlterTable
ALTER TABLE "facturag" ALTER COLUMN "FGValorTotalBruto" SET DATA TYPE DECIMAL(9,2),
ALTER COLUMN "FGValorTotalNeto" SET DATA TYPE DECIMAL(9,2),
ALTER COLUMN "FGSaldo" SET DATA TYPE DECIMAL(9,2);

-- AlterTable
ALTER TABLE "mov_cxc" ALTER COLUMN "MCValor" SET DATA TYPE DECIMAL(9,2);

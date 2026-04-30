/*
  Warnings:

  - You are about to alter the column `DOGPesoTotalKg` on the `dispatch_order_g` table. The data in that column could be lost. The data in that column will be cast from `Decimal(9,2)` to `Decimal(9,3)`.
  - You are about to alter the column `DOUPesoTotalKg` on the `dispatch_order_u` table. The data in that column could be lost. The data in that column will be cast from `Decimal(9,2)` to `Decimal(9,3)`.

*/
-- AlterTable
ALTER TABLE "business"."dispatch_order_g" ADD COLUMN     "DOGEmittedPdfNeedsWarehouseRefresh" BOOLEAN NOT NULL DEFAULT false,
ALTER COLUMN "DOGPesoTotalKg" SET DATA TYPE DECIMAL(9,3);

-- AlterTable
ALTER TABLE "business"."dispatch_order_u" ALTER COLUMN "DOUPesoTotalKg" SET DATA TYPE DECIMAL(9,3);

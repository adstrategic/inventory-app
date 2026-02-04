/*
  Warnings:

  - Added the required column `DOUCostoPromedio` to the `dispatch_order_u` table without a default value. This is not possible if the table is not empty.
  - Added the required column `FUCostoPromedio` to the `facturau` table without a default value. This is not possible if the table is not empty.
  - Added the required column `MVCostoUltimo` to the `movkar` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "dispatch_order_u" ADD COLUMN     "DOUCostoPromedio" DECIMAL(9,2) NOT NULL;

-- AlterTable
ALTER TABLE "facturau" ADD COLUMN     "FUCostoPromedio" DECIMAL(9,2) NOT NULL;

-- AlterTable
ALTER TABLE "movkar" ADD COLUMN     "MVCostoUltimo" DECIMAL(9,2) NOT NULL;

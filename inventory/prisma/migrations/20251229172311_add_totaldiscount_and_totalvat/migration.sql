/*
  Warnings:

  - Added the required column `DOGTotalDescuento` to the `dispatch_order_g` table without a default value. This is not possible if the table is not empty.
  - Added the required column `DOGTotalIVA` to the `dispatch_order_g` table without a default value. This is not possible if the table is not empty.
  - Added the required column `FGTotalDescuento` to the `facturag` table without a default value. This is not possible if the table is not empty.
  - Added the required column `FGTotalIVA` to the `facturag` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "dispatch_order_g" ADD COLUMN     "DOGTotalDescuento" DECIMAL(9,2) NOT NULL,
ADD COLUMN     "DOGTotalIVA" DECIMAL(9,2) NOT NULL;

-- AlterTable
ALTER TABLE "facturag" ADD COLUMN     "FGTotalDescuento" DECIMAL(9,2) NOT NULL,
ADD COLUMN     "FGTotalIVA" DECIMAL(9,2) NOT NULL;

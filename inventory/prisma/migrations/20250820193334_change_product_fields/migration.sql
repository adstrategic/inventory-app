/*
  Warnings:

  - Made the column `CKPorcenMargenTopeDesc` on table `invcaruni` required. This step will fail if there are existing NULL values in that column.
  - Made the column `CKTopeDescuento` on table `invcaruni` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "invcaruni" ALTER COLUMN "CKPrecioPublico" SET DATA TYPE DECIMAL(9,2),
ALTER COLUMN "CKPrecioVenta1" SET DATA TYPE DECIMAL(9,2),
ALTER COLUMN "CKPrecioVenta2" SET DATA TYPE DECIMAL(9,2),
ALTER COLUMN "CKPorcenMargenTopeDesc" SET NOT NULL,
ALTER COLUMN "CKPorcenMargenTopeDesc" SET DEFAULT 0,
ALTER COLUMN "CKTopeDescuento" SET NOT NULL,
ALTER COLUMN "CKTopeDescuento" SET DEFAULT 0,
ALTER COLUMN "CKTopeDescuento" SET DATA TYPE DECIMAL(9,2);

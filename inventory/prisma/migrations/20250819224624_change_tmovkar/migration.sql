/*
  Warnings:

  - Added the required column `TCodigo` to the `tmovkar` table without a default value. This is not possible if the table is not empty.
  - Added the required column `TTipo` to the `tmovkar` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "almacenes" ALTER COLUMN "ALCuentaContable" SET DEFAULT '';

-- AlterTable
ALTER TABLE "invcaruni" ALTER COLUMN "CKPorcenMargenTopeDesc" DROP NOT NULL,
ALTER COLUMN "CKTopeDescuento" DROP NOT NULL;

-- AlterTable
ALTER TABLE "tmovkar" ADD COLUMN     "TCodigo" INTEGER NOT NULL,
ADD COLUMN     "TTipo" INTEGER NOT NULL;

/*
  Warnings:

  - You are about to drop the column `KFechaUltimoConteo` on the `kardex_lote` table. All the data in the column will be lost.
  - Added the required column `KLFechaUltimaEntrada` to the `kardex_lote` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "kardex" ALTER COLUMN "KUltimoConteo" DROP NOT NULL,
ALTER COLUMN "KFechaUltimoConteo" DROP NOT NULL;

-- AlterTable
ALTER TABLE "kardex_lote" DROP COLUMN "KFechaUltimoConteo",
ADD COLUMN     "KLFechaUltimaEntrada" DATE NOT NULL,
ADD COLUMN     "KLFechaUltimoConteo" DATE,
ALTER COLUMN "KUltimoConteo" DROP NOT NULL;

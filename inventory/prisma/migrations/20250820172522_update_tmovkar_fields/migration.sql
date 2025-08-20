/*
  Warnings:

  - You are about to drop the column `TCodigo` on the `tmovkar` table. All the data in the column will be lost.
  - Added the required column `TClase` to the `tmovkar` table without a default value. This is not possible if the table is not empty.
  - Added the required column `TValor` to the `tmovkar` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "tmovkar" DROP COLUMN "TCodigo",
ADD COLUMN     "TClase" INTEGER NOT NULL,
ADD COLUMN     "TRequiere" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "TValor" INTEGER NOT NULL;

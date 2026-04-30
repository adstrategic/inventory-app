/*
  Warnings:

  - Added the required column `FULoteNroDocumento` to the `facturau` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "facturau" ADD COLUMN     "FULoteNroDocumento" VARCHAR(50) NOT NULL;

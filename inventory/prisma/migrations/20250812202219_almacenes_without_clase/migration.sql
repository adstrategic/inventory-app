/*
  Warnings:

  - You are about to drop the column `ALClaseId` on the `almacenes` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "almacenes" DROP CONSTRAINT "almacenes_ALClaseId_fkey";

-- AlterTable
ALTER TABLE "almacenes" DROP COLUMN "ALClaseId";

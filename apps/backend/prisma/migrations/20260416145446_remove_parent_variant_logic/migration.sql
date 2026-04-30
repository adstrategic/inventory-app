/*
  Warnings:

  - You are about to drop the column `CKProductoPadreId` on the `invcaruni` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "business"."invcaruni" DROP CONSTRAINT "invcaruni_CKProductoPadreId_fkey";

-- AlterTable
ALTER TABLE "business"."invcaruni" DROP COLUMN "CKProductoPadreId";

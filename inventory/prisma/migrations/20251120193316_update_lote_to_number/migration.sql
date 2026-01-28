/*
  Warnings:

  - You are about to drop the column `DOULotesManual` on the `dispatch_order_u` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "dispatch_order_u" DROP COLUMN "DOULotesManual",
ADD COLUMN     "DOULote" INTEGER;

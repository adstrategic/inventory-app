/*
  Warnings:

  - Added the required column `DOUVrUnitario` to the `dispatch_order_u` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "dispatch_order_u" ADD COLUMN     "DOUVrUnitario" INTEGER NOT NULL;

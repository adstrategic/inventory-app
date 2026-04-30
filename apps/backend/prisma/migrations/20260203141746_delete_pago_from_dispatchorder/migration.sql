/*
  Warnings:

  - You are about to drop the column `DOGPago` on the `dispatch_order_g` table. All the data in the column will be lost.

*/
-- DropIndex
DROP INDEX "dispatch_order_g_DOGPago_idx";

-- AlterTable
ALTER TABLE "dispatch_order_g" DROP COLUMN "DOGPago";

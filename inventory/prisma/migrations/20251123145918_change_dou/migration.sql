/*
  Warnings:

  - You are about to drop the column `DOGModoSalida` on the `dispatch_order_g` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "dispatch_order_g" DROP COLUMN "DOGModoSalida";

-- AlterTable
ALTER TABLE "dispatch_order_u" ADD COLUMN     "DOUModoSalida" "ModoSalida" NOT NULL DEFAULT 'AUTOMATICO';

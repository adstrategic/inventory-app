-- CreateEnum
CREATE TYPE "ModoSalida" AS ENUM ('MANUAL', 'AUTOMATICO');

-- AlterTable
ALTER TABLE "dispatch_order_g" ADD COLUMN     "DOGModoSalida" "ModoSalida" NOT NULL DEFAULT 'AUTOMATICO';

-- AlterTable
ALTER TABLE "dispatch_order_u" ADD COLUMN     "DOULotesManual" JSONB;

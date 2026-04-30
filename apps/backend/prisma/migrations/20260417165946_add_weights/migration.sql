-- AlterTable
ALTER TABLE "business"."dispatch_order_g" ADD COLUMN     "DOGPesoTotalKg" DECIMAL(9,2) NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "business"."dispatch_order_u" ADD COLUMN     "DOUPesoTotalKg" DECIMAL(9,2) NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "business"."invcaruni" ADD COLUMN     "CKPesoPromedioKg" DECIMAL(9,2) NOT NULL DEFAULT 0;

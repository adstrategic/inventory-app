-- AlterTable
ALTER TABLE "business"."kardex" ADD COLUMN     "KValorInicial" DECIMAL(13,2) NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "business"."package_list_g" ALTER COLUMN "PLGNro" SET DATA TYPE VARCHAR(50);

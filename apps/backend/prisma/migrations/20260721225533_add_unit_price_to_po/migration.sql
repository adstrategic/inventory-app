/*
  Warnings:

  - You are about to drop the column `POGNroReferencia` on the `purchase_order_g` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "business"."purchase_order_g" DROP COLUMN "POGNroReferencia",
ADD COLUMN     "POGContacto" VARCHAR(100),
ADD COLUMN     "POGFechaEnvio" VARCHAR(150),
ADD COLUMN     "POGTerminoVenta" VARCHAR(50),
ADD COLUMN     "POGTerminosNegociacion" VARCHAR(50),
ADD COLUMN     "POGTerminosPago" VARCHAR(50);

-- AlterTable
ALTER TABLE "business"."purchase_order_u" ADD COLUMN     "POUValorUnitario" DECIMAL(11,2);

/*
  Warnings:

  - Made the column `MCFecha` on table `mov_cxc` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "dispatch_order_g" ALTER COLUMN "DOGFechaCreado" SET DATA TYPE TIMESTAMP(3),
ALTER COLUMN "DOGFechaEmision" SET DATA TYPE TIMESTAMP(3),
ALTER COLUMN "DOGFechaDespacho" SET DATA TYPE TIMESTAMP(3),
ALTER COLUMN "DOGFechaFacturacion" SET DATA TYPE TIMESTAMP(3);

-- AlterTable
ALTER TABLE "facturag" ALTER COLUMN "FGFechaVencimiento" SET DATA TYPE TIMESTAMP(3),
ALTER COLUMN "FGFechaCreado" SET DATA TYPE TIMESTAMP(3),
ALTER COLUMN "FGFechaPago" SET DATA TYPE TIMESTAMP(3);

-- AlterTable
ALTER TABLE "mov_cxc" ALTER COLUMN "MCFecha" SET NOT NULL,
ALTER COLUMN "MCFecha" SET DATA TYPE TIMESTAMP(3);

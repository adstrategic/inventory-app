-- AlterTable
ALTER TABLE "MprovedAcum" ALTER COLUMN "creadoOModificado" SET DATA TYPE TIMESTAMP(3);

-- AlterTable
ALTER TABLE "almacenes" ALTER COLUMN "creadoOModificado" SET DATA TYPE TIMESTAMP(3);

-- AlterTable
ALTER TABLE "cltemae" ALTER COLUMN "creadoOModificado" SET DATA TYPE TIMESTAMP(3);

-- AlterTable
ALTER TABLE "dispatch_order_g" ALTER COLUMN "creadoOModificado" SET DATA TYPE TIMESTAMP(3);

-- AlterTable
ALTER TABLE "dispatch_order_u" ALTER COLUMN "creadoOModificado" SET DATA TYPE TIMESTAMP(3);

-- AlterTable
ALTER TABLE "facturag" ALTER COLUMN "creadoOModificado" SET DATA TYPE TIMESTAMP(3);

-- AlterTable
ALTER TABLE "facturau" ALTER COLUMN "creadoOModificado" SET DATA TYPE TIMESTAMP(3);

-- AlterTable
ALTER TABLE "grupos" ALTER COLUMN "creadoOModificado" SET DATA TYPE TIMESTAMP(3);

-- AlterTable
ALTER TABLE "invcaruni" ALTER COLUMN "creadoOModificado" SET DATA TYPE TIMESTAMP(3);

-- AlterTable
ALTER TABLE "inventory_reservations" ALTER COLUMN "creadoOModificado" SET DATA TYPE TIMESTAMP(3);

-- AlterTable
ALTER TABLE "kardex" ALTER COLUMN "creadoOModificado" SET DATA TYPE TIMESTAMP(3);

-- AlterTable
ALTER TABLE "kardex_det" ALTER COLUMN "creadoOModificado" SET DATA TYPE TIMESTAMP(3);

-- AlterTable
ALTER TABLE "kardex_facturacion" ALTER COLUMN "creadoOModificado" SET DATA TYPE TIMESTAMP(3);

-- AlterTable
ALTER TABLE "kardex_lote" ALTER COLUMN "creadoOModificado" SET DATA TYPE TIMESTAMP(3),
ALTER COLUMN "KLFechaUltimaEntrada" SET DATA TYPE TIMESTAMP(3);

-- AlterTable
ALTER TABLE "karrev" ALTER COLUMN "creadoOModificado" SET DATA TYPE TIMESTAMP(3);

-- AlterTable
ALTER TABLE "mov_cxc" ALTER COLUMN "creadoOModificado" SET DATA TYPE TIMESTAMP(3);

-- AlterTable
ALTER TABLE "movkar" ALTER COLUMN "creadoOModificado" SET DATA TYPE TIMESTAMP(3);

-- AlterTable
ALTER TABLE "mproved" ALTER COLUMN "creadoOModificado" SET DATA TYPE TIMESTAMP(3);

-- AlterTable
ALTER TABLE "paprovee" ALTER COLUMN "creadoOModificado" SET DATA TYPE TIMESTAMP(3);

-- AlterTable
ALTER TABLE "pclteg" ALTER COLUMN "creadoOModificado" SET DATA TYPE TIMESTAMP(3);

-- AlterTable
ALTER TABLE "pclteu" ALTER COLUMN "creadoOModificado" SET DATA TYPE TIMESTAMP(3);

-- AlterTable
ALTER TABLE "proved" ALTER COLUMN "creadoOModificado" SET DATA TYPE TIMESTAMP(3);

-- AlterTable
ALTER TABLE "rclteg" ALTER COLUMN "creadoOModificado" SET DATA TYPE TIMESTAMP(3);

-- AlterTable
ALTER TABLE "rclteu" ALTER COLUMN "creadoOModificado" SET DATA TYPE TIMESTAMP(3);

-- AlterTable
ALTER TABLE "reservation_config" ALTER COLUMN "creadoOModificado" SET DATA TYPE TIMESTAMP(3);

-- AlterTable
ALTER TABLE "rotado" ALTER COLUMN "creadoOModificado" SET DATA TYPE TIMESTAMP(3);

-- AlterTable
ALTER TABLE "tmovkar" ALTER COLUMN "creadoOModificado" SET DATA TYPE TIMESTAMP(3);

-- AlterTable
ALTER TABLE "unidades_medida" ALTER COLUMN "creadoOModificado" SET DATA TYPE TIMESTAMP(3);

/*
  Warnings:

  - The values [CANCELLED] on the enum `EstadoDispatchOrder` will be removed. If these variants are still used in the database, this will fail.
  - Added the required column `MVLoteNroDocumento` to the `movkar` table without a default value. This is not possible if the table is not empty.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "EstadoDispatchOrder_new" AS ENUM ('DRAFT', 'EMITTED', 'INVOICED', 'DISPATCHED', 'ANULATED');
ALTER TABLE "public"."dispatch_order_g" ALTER COLUMN "DOGEstado" DROP DEFAULT;
ALTER TABLE "dispatch_order_g" ALTER COLUMN "DOGEstado" TYPE "EstadoDispatchOrder_new" USING ("DOGEstado"::text::"EstadoDispatchOrder_new");
ALTER TYPE "EstadoDispatchOrder" RENAME TO "EstadoDispatchOrder_old";
ALTER TYPE "EstadoDispatchOrder_new" RENAME TO "EstadoDispatchOrder";
DROP TYPE "public"."EstadoDispatchOrder_old";
ALTER TABLE "dispatch_order_g" ALTER COLUMN "DOGEstado" SET DEFAULT 'DRAFT';
COMMIT;

-- AlterEnum
ALTER TYPE "TipoPropositoMovkar" ADD VALUE 'NOTA_CREDITO_CON_DEVOLUCION';

-- AlterTable
ALTER TABLE "facturau" ADD COLUMN     "FUMovCXCId" INTEGER;

-- AlterTable
ALTER TABLE "movkar" ADD COLUMN     "MVLoteNroDocumento" TEXT NOT NULL;

-- AddForeignKey
ALTER TABLE "facturau" ADD CONSTRAINT "facturau_FUMovCXCId_fkey" FOREIGN KEY ("FUMovCXCId") REFERENCES "mov_cxc"("MCId") ON DELETE SET NULL ON UPDATE CASCADE;

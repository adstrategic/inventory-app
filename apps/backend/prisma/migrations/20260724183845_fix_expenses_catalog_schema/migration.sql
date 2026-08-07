-- AlterTable
ALTER TABLE "business"."purchase_order_u" ADD COLUMN     "POUCatalogoGastosId" INTEGER;

-- AddForeignKey
ALTER TABLE "business"."purchase_order_u" ADD CONSTRAINT "purchase_order_u_POUCatalogoGastosId_fkey" FOREIGN KEY ("POUCatalogoGastosId") REFERENCES "business"."catalogo_gastos"("CGId") ON DELETE SET NULL ON UPDATE CASCADE;

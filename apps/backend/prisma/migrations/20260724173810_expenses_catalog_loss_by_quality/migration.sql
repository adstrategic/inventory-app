-- AlterEnum
ALTER TYPE "business"."TipoPropositoMovkar" ADD VALUE 'PERDIDA_CALIDAD';

-- AlterTable
ALTER TABLE "business"."payable_invoice_u" ADD COLUMN     "catalogoGastosCGId" INTEGER;

-- AlterTable
ALTER TABLE "business"."purchase_order_g" ADD COLUMN     "POGLiquidationNotes" VARCHAR(1000);

-- CreateTable
CREATE TABLE "business"."catalogo_gastos" (
    "CGId" SERIAL NOT NULL,
    "CGOrganizationId" TEXT NOT NULL,
    "CGOrgSecuencia" INTEGER NOT NULL,
    "CGDescripcion" VARCHAR(40) NOT NULL,
    "CGPrecioPublico" DECIMAL(9,2) NOT NULL,
    "creadoOModificado" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "usuario" VARCHAR(50) NOT NULL,

    CONSTRAINT "catalogo_gastos_pkey" PRIMARY KEY ("CGId")
);

-- CreateIndex
CREATE INDEX "catalogo_gastos_CGOrganizationId_CGDescripcion_idx" ON "business"."catalogo_gastos"("CGOrganizationId", "CGDescripcion");

-- CreateIndex
CREATE UNIQUE INDEX "catalogo_gastos_CGOrganizationId_CGOrgSecuencia_key" ON "business"."catalogo_gastos"("CGOrganizationId", "CGOrgSecuencia");

-- AddForeignKey
ALTER TABLE "business"."catalogo_gastos" ADD CONSTRAINT "catalogo_gastos_CGOrganizationId_fkey" FOREIGN KEY ("CGOrganizationId") REFERENCES "auth"."organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "business"."payable_invoice_u" ADD CONSTRAINT "payable_invoice_u_catalogoGastosCGId_fkey" FOREIGN KEY ("catalogoGastosCGId") REFERENCES "business"."catalogo_gastos"("CGId") ON DELETE SET NULL ON UPDATE CASCADE;

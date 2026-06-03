-- AlterTable
ALTER TABLE "business"."cltemae" ADD COLUMN     "CAgenteCorreo" TEXT,
ADD COLUMN     "CAgenteNombre" VARCHAR(50),
ADD COLUMN     "CAgenteTelefono" TEXT,
ADD COLUMN     "CAnosEnNegocio" INTEGER,
ADD COLUMN     "CCuentasPagaNombre" VARCHAR(50),
ADD COLUMN     "CFacturaDireccion" VARCHAR(50),
ADD COLUMN     "CPacaLicencia" VARCHAR(30),
ADD COLUMN     "CVentasEstimadasMes" DECIMAL(12,2);

-- AlterTable
ALTER TABLE "business"."mproved" ADD COLUMN     "MPCodigoPostal" VARCHAR(10),
ADD COLUMN     "MPDunsNumber" VARCHAR(20),
ADD COLUMN     "MPFax" TEXT,
ADD COLUMN     "MPNotas" TEXT;

-- CreateTable
CREATE TABLE "business"."cliente_bank_refs" (
    "CBRId" SERIAL NOT NULL,
    "CBRClienteId" INTEGER NOT NULL,
    "CBROrganizationId" TEXT NOT NULL,
    "CBRBancoNombre" VARCHAR(100) NOT NULL,
    "CBRContactoNombre" VARCHAR(100),
    "CBRTelefono" TEXT,
    "CBRNumeroCuenta" VARCHAR(50),
    "creadoOModificado" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "usuario" VARCHAR(50) NOT NULL,

    CONSTRAINT "cliente_bank_refs_pkey" PRIMARY KEY ("CBRId")
);

-- CreateTable
CREATE TABLE "business"."cliente_trade_refs" (
    "CTRId" SERIAL NOT NULL,
    "CTRClienteId" INTEGER NOT NULL,
    "CTROrganizationId" TEXT NOT NULL,
    "CTROrden" SMALLINT NOT NULL,
    "CTREmpresa" VARCHAR(100) NOT NULL,
    "CTRContacto" VARCHAR(100),
    "CTRTelefono" TEXT,
    "CTRCorreo" TEXT,
    "creadoOModificado" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "usuario" VARCHAR(50) NOT NULL,

    CONSTRAINT "cliente_trade_refs_pkey" PRIMARY KEY ("CTRId")
);

-- CreateIndex
CREATE UNIQUE INDEX "cliente_bank_refs_CBRClienteId_key" ON "business"."cliente_bank_refs"("CBRClienteId");

-- CreateIndex
CREATE UNIQUE INDEX "cliente_trade_refs_CTRClienteId_CTROrden_key" ON "business"."cliente_trade_refs"("CTRClienteId", "CTROrden");

-- AddForeignKey
ALTER TABLE "business"."cliente_bank_refs" ADD CONSTRAINT "cliente_bank_refs_CBRClienteId_fkey" FOREIGN KEY ("CBRClienteId") REFERENCES "business"."cltemae"("CId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "business"."cliente_bank_refs" ADD CONSTRAINT "cliente_bank_refs_CBROrganizationId_fkey" FOREIGN KEY ("CBROrganizationId") REFERENCES "auth"."organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "business"."cliente_trade_refs" ADD CONSTRAINT "cliente_trade_refs_CTRClienteId_fkey" FOREIGN KEY ("CTRClienteId") REFERENCES "business"."cltemae"("CId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "business"."cliente_trade_refs" ADD CONSTRAINT "cliente_trade_refs_CTROrganizationId_fkey" FOREIGN KEY ("CTROrganizationId") REFERENCES "auth"."organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

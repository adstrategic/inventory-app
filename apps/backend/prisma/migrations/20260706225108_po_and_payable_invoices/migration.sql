-- CreateEnum
CREATE TYPE "business"."EstadoPurchaseOrder" AS ENUM ('DRAFT', 'ISSUED');

-- CreateEnum
CREATE TYPE "business"."TipoPurchaseOrder" AS ENUM ('MAIN', 'SECONDARY');

-- CreateEnum
CREATE TYPE "business"."EstadoPayableInvoice" AS ENUM ('ACTIVE', 'PAID', 'VOIDED');

-- CreateEnum
CREATE TYPE "business"."EstadoPackageList" AS ENUM ('PENDING_COST', 'COSTED');

-- AlterEnum
ALTER TYPE "business"."AggregateType" ADD VALUE 'PURCHASE_ORDER';

-- AlterEnum
ALTER TYPE "business"."OutboxEventType" ADD VALUE 'PURCHASE_ORDER_ISSUED';

-- AlterEnum
ALTER TYPE "business"."TipoPropositoMovkar" ADD VALUE 'PURCHASE_ORDER';

-- AlterTable
ALTER TABLE "business"."tmovkar" ADD COLUMN     "TCliente" BOOLEAN NOT NULL DEFAULT false;

-- CreateTable
CREATE TABLE "business"."purchase_order_g" (
    "POGId" SERIAL NOT NULL,
    "POGOrganizationId" TEXT NOT NULL,
    "POGProveedorId" INTEGER NOT NULL,
    "POGCiudadId" INTEGER,
    "POGNro" INTEGER NOT NULL,
    "POGOrgSecuencia" INTEGER NOT NULL,
    "POGNroReferencia" TEXT,
    "POGTipo" "business"."TipoPurchaseOrder" NOT NULL,
    "POGParentPurchaseOrderId" INTEGER,
    "POGEstado" "business"."EstadoPurchaseOrder" NOT NULL DEFAULT 'DRAFT',
    "POGFechaCreado" TIMESTAMP(3) NOT NULL,
    "POGFechaEmision" TIMESTAMP(3),
    "POGTelefono1" TEXT,
    "POGCorreo1" TEXT NOT NULL,
    "POGCorreo2" TEXT,
    "POGObservaciones" VARCHAR(255),
    "creadoOModificado" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "usuario" VARCHAR(50) NOT NULL,

    CONSTRAINT "purchase_order_g_pkey" PRIMARY KEY ("POGId")
);

-- CreateTable
CREATE TABLE "business"."purchase_order_u" (
    "POUId" SERIAL NOT NULL,
    "POUOrganizationId" TEXT NOT NULL,
    "POUPurchaseOrderGId" INTEGER NOT NULL,
    "POUInvcaruniId" INTEGER,
    "POUNro" INTEGER NOT NULL,
    "POUDescripcion" VARCHAR(100) NOT NULL,
    "POUCantidad" DECIMAL(9,2),
    "creadoOModificado" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "usuario" VARCHAR(50) NOT NULL,

    CONSTRAINT "purchase_order_u_pkey" PRIMARY KEY ("POUId")
);

-- CreateTable
CREATE TABLE "business"."payable_invoice_g" (
    "PIGId" SERIAL NOT NULL,
    "PIGOrganizationId" TEXT NOT NULL,
    "PIGPurchaseOrderGId" INTEGER,
    "PIGProveedorId" INTEGER NOT NULL,
    "PIGNro" INTEGER NOT NULL,
    "PIGOrgSecuencia" INTEGER NOT NULL,
    "PIGNroFactura" VARCHAR(50),
    "PIGValorTotalNeto" DECIMAL(9,2) NOT NULL,
    "PIGValorTotalBruto" DECIMAL(9,2) NOT NULL,
    "PIGTotalIVA" DECIMAL(9,2) NOT NULL DEFAULT 0,
    "PIGSaldo" DECIMAL(9,2) NOT NULL,
    "PIGEstado" "business"."EstadoPayableInvoice" NOT NULL DEFAULT 'ACTIVE',
    "PIGFechaCreado" TIMESTAMP(3) NOT NULL,
    "PIGFechaVencimiento" TIMESTAMP(3),
    "creadoOModificado" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "usuario" VARCHAR(50) NOT NULL,

    CONSTRAINT "payable_invoice_g_pkey" PRIMARY KEY ("PIGId")
);

-- CreateTable
CREATE TABLE "business"."payable_invoice_u" (
    "PIUId" SERIAL NOT NULL,
    "PIUOrganizationId" TEXT NOT NULL,
    "PIUPayableInvoiceId" INTEGER NOT NULL,
    "PIUPurchaseOrderUId" INTEGER,
    "PIUInvcaruniId" INTEGER,
    "PIUNro" INTEGER NOT NULL,
    "PIUDescripcion" VARCHAR(100) NOT NULL,
    "PIUCantidadPedida" DECIMAL(9,2),
    "PIUCantidadRecibida" DECIMAL(9,2),
    "PIUVrUnitario" DECIMAL(9,2) NOT NULL,
    "PIUVrNeto" DECIMAL(9,2) NOT NULL,
    "PIUVrBruto" DECIMAL(9,2) NOT NULL,
    "PIUMovkarId" INTEGER,
    "PIUPackageListUId" INTEGER,
    "creadoOModificado" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "usuario" VARCHAR(50) NOT NULL,

    CONSTRAINT "payable_invoice_u_pkey" PRIMARY KEY ("PIUId")
);

-- CreateTable
CREATE TABLE "business"."package_list_g" (
    "PLGId" SERIAL NOT NULL,
    "PLGOrganizationId" TEXT NOT NULL,
    "PLGPurchaseOrderGId" INTEGER NOT NULL,
    "PLGPayableInvoiceId" INTEGER,
    "PLGNro" INTEGER NOT NULL,
    "PLGOrgSecuencia" INTEGER NOT NULL,
    "PLGEstado" "business"."EstadoPackageList" NOT NULL DEFAULT 'PENDING_COST',
    "PLGFechaRecepcion" TIMESTAMP(3) NOT NULL,
    "PLGObservaciones" VARCHAR(255),
    "creadoOModificado" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "usuario" VARCHAR(50) NOT NULL,

    CONSTRAINT "package_list_g_pkey" PRIMARY KEY ("PLGId")
);

-- CreateTable
CREATE TABLE "business"."package_list_u" (
    "PLUId" SERIAL NOT NULL,
    "PLUOrganizationId" TEXT NOT NULL,
    "PLUPackageListGId" INTEGER NOT NULL,
    "PLUPurchaseOrderUId" INTEGER,
    "PLUInvcaruniId" INTEGER NOT NULL,
    "PLUNro" INTEGER NOT NULL,
    "PLUDescripcion" VARCHAR(100) NOT NULL,
    "PLUCantidad" DECIMAL(9,2) NOT NULL,
    "PLUMovkarId" INTEGER,
    "creadoOModificado" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "usuario" VARCHAR(50) NOT NULL,

    CONSTRAINT "package_list_u_pkey" PRIMARY KEY ("PLUId")
);

-- CreateTable
CREATE TABLE "business"."payable_invoice_purchase_order" (
    "PPOId" SERIAL NOT NULL,
    "PPOOrganizationId" TEXT NOT NULL,
    "PPOPayableInvoiceId" INTEGER NOT NULL,
    "PPOPurchaseOrderGId" INTEGER NOT NULL,
    "creadoOModificado" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "usuario" VARCHAR(50) NOT NULL,

    CONSTRAINT "payable_invoice_purchase_order_pkey" PRIMARY KEY ("PPOId")
);

-- CreateIndex
CREATE INDEX "purchase_order_g_POGEstado_idx" ON "business"."purchase_order_g"("POGEstado");

-- CreateIndex
CREATE INDEX "purchase_order_g_POGOrganizationId_POGEstado_idx" ON "business"."purchase_order_g"("POGOrganizationId", "POGEstado");

-- CreateIndex
CREATE INDEX "purchase_order_g_POGOrganizationId_POGTipo_idx" ON "business"."purchase_order_g"("POGOrganizationId", "POGTipo");

-- CreateIndex
CREATE UNIQUE INDEX "purchase_order_g_POGOrganizationId_POGOrgSecuencia_key" ON "business"."purchase_order_g"("POGOrganizationId", "POGOrgSecuencia");

-- CreateIndex
CREATE UNIQUE INDEX "purchase_order_g_POGOrganizationId_POGNro_key" ON "business"."purchase_order_g"("POGOrganizationId", "POGNro");

-- CreateIndex
CREATE INDEX "purchase_order_u_POUOrganizationId_POUPurchaseOrderGId_idx" ON "business"."purchase_order_u"("POUOrganizationId", "POUPurchaseOrderGId");

-- CreateIndex
CREATE INDEX "payable_invoice_g_PIGEstado_idx" ON "business"."payable_invoice_g"("PIGEstado");

-- CreateIndex
CREATE INDEX "payable_invoice_g_PIGPurchaseOrderGId_idx" ON "business"."payable_invoice_g"("PIGPurchaseOrderGId");

-- CreateIndex
CREATE UNIQUE INDEX "payable_invoice_g_PIGOrganizationId_PIGOrgSecuencia_key" ON "business"."payable_invoice_g"("PIGOrganizationId", "PIGOrgSecuencia");

-- CreateIndex
CREATE UNIQUE INDEX "payable_invoice_g_PIGOrganizationId_PIGNro_key" ON "business"."payable_invoice_g"("PIGOrganizationId", "PIGNro");

-- CreateIndex
CREATE INDEX "payable_invoice_u_PIUOrganizationId_PIUPayableInvoiceId_idx" ON "business"."payable_invoice_u"("PIUOrganizationId", "PIUPayableInvoiceId");

-- CreateIndex
CREATE INDEX "package_list_g_PLGOrganizationId_PLGEstado_idx" ON "business"."package_list_g"("PLGOrganizationId", "PLGEstado");

-- CreateIndex
CREATE INDEX "package_list_g_PLGPurchaseOrderGId_PLGEstado_idx" ON "business"."package_list_g"("PLGPurchaseOrderGId", "PLGEstado");

-- CreateIndex
CREATE UNIQUE INDEX "package_list_g_PLGOrganizationId_PLGOrgSecuencia_key" ON "business"."package_list_g"("PLGOrganizationId", "PLGOrgSecuencia");

-- CreateIndex
CREATE UNIQUE INDEX "package_list_g_PLGOrganizationId_PLGNro_key" ON "business"."package_list_g"("PLGOrganizationId", "PLGNro");

-- CreateIndex
CREATE INDEX "package_list_u_PLUOrganizationId_PLUPackageListGId_idx" ON "business"."package_list_u"("PLUOrganizationId", "PLUPackageListGId");

-- CreateIndex
CREATE INDEX "payable_invoice_purchase_order_PPOPurchaseOrderGId_idx" ON "business"."payable_invoice_purchase_order"("PPOPurchaseOrderGId");

-- CreateIndex
CREATE UNIQUE INDEX "payable_invoice_purchase_order_PPOPayableInvoiceId_PPOPurch_key" ON "business"."payable_invoice_purchase_order"("PPOPayableInvoiceId", "PPOPurchaseOrderGId");

-- AddForeignKey
ALTER TABLE "business"."purchase_order_g" ADD CONSTRAINT "purchase_order_g_POGOrganizationId_fkey" FOREIGN KEY ("POGOrganizationId") REFERENCES "auth"."organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "business"."purchase_order_g" ADD CONSTRAINT "purchase_order_g_POGProveedorId_fkey" FOREIGN KEY ("POGProveedorId") REFERENCES "business"."mproved"("MPId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "business"."purchase_order_g" ADD CONSTRAINT "purchase_order_g_POGCiudadId_fkey" FOREIGN KEY ("POGCiudadId") REFERENCES "business"."ciudades"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "business"."purchase_order_g" ADD CONSTRAINT "purchase_order_g_POGParentPurchaseOrderId_fkey" FOREIGN KEY ("POGParentPurchaseOrderId") REFERENCES "business"."purchase_order_g"("POGId") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "business"."purchase_order_u" ADD CONSTRAINT "purchase_order_u_POUOrganizationId_fkey" FOREIGN KEY ("POUOrganizationId") REFERENCES "auth"."organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "business"."purchase_order_u" ADD CONSTRAINT "purchase_order_u_POUPurchaseOrderGId_fkey" FOREIGN KEY ("POUPurchaseOrderGId") REFERENCES "business"."purchase_order_g"("POGId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "business"."purchase_order_u" ADD CONSTRAINT "purchase_order_u_POUInvcaruniId_fkey" FOREIGN KEY ("POUInvcaruniId") REFERENCES "business"."invcaruni"("CKId") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "business"."payable_invoice_g" ADD CONSTRAINT "payable_invoice_g_PIGOrganizationId_fkey" FOREIGN KEY ("PIGOrganizationId") REFERENCES "auth"."organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "business"."payable_invoice_g" ADD CONSTRAINT "payable_invoice_g_PIGPurchaseOrderGId_fkey" FOREIGN KEY ("PIGPurchaseOrderGId") REFERENCES "business"."purchase_order_g"("POGId") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "business"."payable_invoice_g" ADD CONSTRAINT "payable_invoice_g_PIGProveedorId_fkey" FOREIGN KEY ("PIGProveedorId") REFERENCES "business"."mproved"("MPId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "business"."payable_invoice_u" ADD CONSTRAINT "payable_invoice_u_PIUOrganizationId_fkey" FOREIGN KEY ("PIUOrganizationId") REFERENCES "auth"."organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "business"."payable_invoice_u" ADD CONSTRAINT "payable_invoice_u_PIUPayableInvoiceId_fkey" FOREIGN KEY ("PIUPayableInvoiceId") REFERENCES "business"."payable_invoice_g"("PIGId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "business"."payable_invoice_u" ADD CONSTRAINT "payable_invoice_u_PIUPurchaseOrderUId_fkey" FOREIGN KEY ("PIUPurchaseOrderUId") REFERENCES "business"."purchase_order_u"("POUId") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "business"."payable_invoice_u" ADD CONSTRAINT "payable_invoice_u_PIUInvcaruniId_fkey" FOREIGN KEY ("PIUInvcaruniId") REFERENCES "business"."invcaruni"("CKId") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "business"."payable_invoice_u" ADD CONSTRAINT "payable_invoice_u_PIUPackageListUId_fkey" FOREIGN KEY ("PIUPackageListUId") REFERENCES "business"."package_list_u"("PLUId") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "business"."package_list_g" ADD CONSTRAINT "package_list_g_PLGOrganizationId_fkey" FOREIGN KEY ("PLGOrganizationId") REFERENCES "auth"."organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "business"."package_list_g" ADD CONSTRAINT "package_list_g_PLGPurchaseOrderGId_fkey" FOREIGN KEY ("PLGPurchaseOrderGId") REFERENCES "business"."purchase_order_g"("POGId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "business"."package_list_g" ADD CONSTRAINT "package_list_g_PLGPayableInvoiceId_fkey" FOREIGN KEY ("PLGPayableInvoiceId") REFERENCES "business"."payable_invoice_g"("PIGId") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "business"."package_list_u" ADD CONSTRAINT "package_list_u_PLUOrganizationId_fkey" FOREIGN KEY ("PLUOrganizationId") REFERENCES "auth"."organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "business"."package_list_u" ADD CONSTRAINT "package_list_u_PLUPackageListGId_fkey" FOREIGN KEY ("PLUPackageListGId") REFERENCES "business"."package_list_g"("PLGId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "business"."package_list_u" ADD CONSTRAINT "package_list_u_PLUPurchaseOrderUId_fkey" FOREIGN KEY ("PLUPurchaseOrderUId") REFERENCES "business"."purchase_order_u"("POUId") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "business"."package_list_u" ADD CONSTRAINT "package_list_u_PLUInvcaruniId_fkey" FOREIGN KEY ("PLUInvcaruniId") REFERENCES "business"."invcaruni"("CKId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "business"."payable_invoice_purchase_order" ADD CONSTRAINT "payable_invoice_purchase_order_PPOOrganizationId_fkey" FOREIGN KEY ("PPOOrganizationId") REFERENCES "auth"."organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "business"."payable_invoice_purchase_order" ADD CONSTRAINT "payable_invoice_purchase_order_PPOPayableInvoiceId_fkey" FOREIGN KEY ("PPOPayableInvoiceId") REFERENCES "business"."payable_invoice_g"("PIGId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "business"."payable_invoice_purchase_order" ADD CONSTRAINT "payable_invoice_purchase_order_PPOPurchaseOrderGId_fkey" FOREIGN KEY ("PPOPurchaseOrderGId") REFERENCES "business"."purchase_order_g"("POGId") ON DELETE RESTRICT ON UPDATE CASCADE;

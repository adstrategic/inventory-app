-- CreateEnum
CREATE TYPE "EstadoReserva" AS ENUM ('ACTIVE', 'EXPIRED', 'RELEASED', 'CONSUMED');

-- CreateTable
CREATE TABLE "reservation_config" (
    "RCId" SERIAL NOT NULL,
    "RCorganizationId" TEXT NOT NULL,
    "RCDiasExpiracion" INTEGER NOT NULL DEFAULT 3,
    "RCNotificarAntes" INTEGER NOT NULL DEFAULT 1,
    "RCAutoLiberarExpiradas" BOOLEAN NOT NULL DEFAULT true,
    "creadoOModificado" DATE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "usuario" VARCHAR(50) NOT NULL,

    CONSTRAINT "reservation_config_pkey" PRIMARY KEY ("RCId")
);

-- CreateTable
CREATE TABLE "inventory_reservations" (
    "IRId" SERIAL NOT NULL,
    "IRorganizationId" TEXT NOT NULL,
    "IRDispatchOrderUId" INTEGER NOT NULL,
    "IRInvcaruniId" INTEGER NOT NULL,
    "IRKardexLoteId" INTEGER NOT NULL,
    "IRCantidadReservada" INTEGER NOT NULL,
    "IRFechaReserva" DATE NOT NULL,
    "IRFechaExpiracion" DATE NOT NULL,
    "IRFechaLiberacion" DATE,
    "IREstado" "EstadoReserva" NOT NULL DEFAULT 'ACTIVE',
    "IRMotivo" VARCHAR(100),
    "IROrgSecuencia" INTEGER NOT NULL,
    "creadoOModificado" DATE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "usuario" VARCHAR(50) NOT NULL,

    CONSTRAINT "inventory_reservations_pkey" PRIMARY KEY ("IRId")
);

-- CreateIndex
CREATE UNIQUE INDEX "reservation_config_RCorganizationId_key" ON "reservation_config"("RCorganizationId");

-- CreateIndex
CREATE INDEX "inventory_reservations_IREstado_IRFechaExpiracion_idx" ON "inventory_reservations"("IREstado", "IRFechaExpiracion");

-- CreateIndex
CREATE INDEX "inventory_reservations_IRorganizationId_IRInvcaruniId_IREst_idx" ON "inventory_reservations"("IRorganizationId", "IRInvcaruniId", "IREstado");

-- CreateIndex
CREATE INDEX "inventory_reservations_IRKardexLoteId_IREstado_idx" ON "inventory_reservations"("IRKardexLoteId", "IREstado");

-- CreateIndex
CREATE UNIQUE INDEX "inventory_reservations_IRorganizationId_IROrgSecuencia_key" ON "inventory_reservations"("IRorganizationId", "IROrgSecuencia");

-- AddForeignKey
ALTER TABLE "reservation_config" ADD CONSTRAINT "reservation_config_RCorganizationId_fkey" FOREIGN KEY ("RCorganizationId") REFERENCES "organizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inventory_reservations" ADD CONSTRAINT "inventory_reservations_IRorganizationId_fkey" FOREIGN KEY ("IRorganizationId") REFERENCES "organizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inventory_reservations" ADD CONSTRAINT "inventory_reservations_IRDispatchOrderUId_fkey" FOREIGN KEY ("IRDispatchOrderUId") REFERENCES "dispatch_order_u"("DOUId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inventory_reservations" ADD CONSTRAINT "inventory_reservations_IRInvcaruniId_fkey" FOREIGN KEY ("IRInvcaruniId") REFERENCES "invcaruni"("CKId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inventory_reservations" ADD CONSTRAINT "inventory_reservations_IRKardexLoteId_fkey" FOREIGN KEY ("IRKardexLoteId") REFERENCES "kardex_lote"("KLId") ON DELETE RESTRICT ON UPDATE CASCADE;

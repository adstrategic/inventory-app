-- CreateTable
CREATE TABLE "organizaciones" (
    "id" SERIAL NOT NULL,
    "keycloakId" VARCHAR(50) NOT NULL,
    "nombre" VARCHAR(100),
    "activa" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "organizaciones_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "paises" (
    "id" SERIAL NOT NULL,
    "nombre" VARCHAR(50) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "paises_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "estados" (
    "id" SERIAL NOT NULL,
    "paisId" INTEGER NOT NULL,
    "nombre" VARCHAR(50) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "estados_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ciudades" (
    "id" SERIAL NOT NULL,
    "estadoId" INTEGER NOT NULL,
    "nombre" VARCHAR(50) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ciudades_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "acumulados_pais" (
    "id" SERIAL NOT NULL,
    "paisId" INTEGER NOT NULL,
    "mes" SMALLINT NOT NULL,
    "ano" SMALLINT NOT NULL,
    "acumuladoCompras" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "acumulados_pais_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "acumulados_estado" (
    "id" SERIAL NOT NULL,
    "estadoId" INTEGER NOT NULL,
    "mes" SMALLINT NOT NULL,
    "ano" SMALLINT NOT NULL,
    "acumuladoCompras" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "acumulados_estado_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "acumulados_ciudad" (
    "id" SERIAL NOT NULL,
    "ciudadId" INTEGER NOT NULL,
    "mes" SMALLINT NOT NULL,
    "ano" SMALLINT NOT NULL,
    "acumuladoCompras" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "acumulados_ciudad_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UnidadMedida" (
    "id" SERIAL NOT NULL,
    "nombre" VARCHAR(5) NOT NULL DEFAULT 'CAJA',
    "descripcion" VARCHAR(30) NOT NULL,
    "creadoOModificado" DATE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "usuario" VARCHAR(50) NOT NULL,

    CONSTRAINT "UnidadMedida_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "INVCARUNI" (
    "id" SERIAL NOT NULL,
    "grupoId" INTEGER NOT NULL,
    "organizationId" INTEGER NOT NULL,
    "unidadMedidaId" INTEGER NOT NULL,
    "CKCodigo" DECIMAL(5,0) NOT NULL,
    "CKDescripcion" VARCHAR(40) NOT NULL,
    "CKReferencia" VARCHAR(20) NOT NULL,
    "CKPrecioPublico" DECIMAL(7,2) NOT NULL,
    "CKPrecioVenta1" DECIMAL(7,2) NOT NULL,
    "CKPrecioVenta2" DECIMAL(7,2) NOT NULL,
    "CKPorcenMargen" DECIMAL(4,2) NOT NULL,
    "CKPorcenMargenTopeDesc" DECIMAL(4,2) NOT NULL,
    "CKTopeDescuento" DECIMAL(4,2) NOT NULL,
    "CKIva" DECIMAL(2,2) NOT NULL DEFAULT 0,
    "CKExento" BOOLEAN NOT NULL DEFAULT false,
    "creadoOModificado" DATE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "usuario" VARCHAR(50) NOT NULL,

    CONSTRAINT "INVCARUNI_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "grupos" (
    "id" SERIAL NOT NULL,
    "organizationId" INTEGER NOT NULL,
    "nro" DECIMAL(3,0) NOT NULL,
    "descripcion" VARCHAR(30) NOT NULL,
    "creadoOModificado" DATE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "usuario" VARCHAR(50) NOT NULL,

    CONSTRAINT "grupos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "KARDEX" (
    "id" SERIAL NOT NULL,
    "productoId" INTEGER NOT NULL,
    "organizationId" INTEGER NOT NULL,
    "KExistenciaInicial" DECIMAL(9,2) NOT NULL,
    "KEntradas" DECIMAL(7,2) NOT NULL,
    "KValorEntradas" DECIMAL(9,2) NOT NULL,
    "KSalidas" DECIMAL(7,2) NOT NULL,
    "KValorSalidas" DECIMAL(9,2) NOT NULL,
    "KExistenciaFin" DECIMAL(9,2) NOT NULL,
    "KMes" SMALLINT NOT NULL,
    "KAno" SMALLINT NOT NULL,
    "KExistenciaMin" INTEGER NOT NULL,
    "KExistenciaMax" INTEGER NOT NULL,
    "KTiempoReposicion" INTEGER NOT NULL,
    "KCostoUltimo" DECIMAL(9,2) NOT NULL,
    "KCostoPromedio" DECIMAL(9,2) NOT NULL,
    "KUltimoConteo" DECIMAL(9,2) NOT NULL,
    "KNroTarjeta" VARCHAR(6) NOT NULL,
    "KUltimoDetalle" VARCHAR(20) NOT NULL,
    "creadoOModificado" DATE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "usuario" VARCHAR(50) NOT NULL,

    CONSTRAINT "KARDEX_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MOVKAR" (
    "id" SERIAL NOT NULL,
    "kardexId" INTEGER NOT NULL,
    "tipoMovimientoId" INTEGER NOT NULL,
    "organizationId" INTEGER NOT NULL,
    "ciudadId" INTEGER NOT NULL,
    "proveedorId" INTEGER NOT NULL,
    "MVTipoIO" DECIMAL(1,0) NOT NULL,
    "MVClase" DECIMAL(1,0) NOT NULL,
    "MVFecha" DATE NOT NULL,
    "MVPedido" DECIMAL(3,0) NOT NULL,
    "MVNroDocumento" DECIMAL(7,0) NOT NULL,
    "MVCodigoProveedor" DECIMAL(13,0) NOT NULL,
    "MVCantidad" DECIMAL(7,0) NOT NULL,
    "MVCostoPrecio" DECIMAL(9,2) NOT NULL,
    "MVDescuento" DECIMAL(6,2) NOT NULL,
    "MVImpuesto" DECIMAL(6,2) NOT NULL,
    "creadoOModificado" DATE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "usuario" VARCHAR(50) NOT NULL,

    CONSTRAINT "MOVKAR_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TMOVKAR" (
    "id" SERIAL NOT NULL,
    "organizationId" INTEGER NOT NULL,
    "TDescripcion" VARCHAR(30) NOT NULL,
    "TAbreviatura" VARCHAR(4) NOT NULL,
    "TAfecta" BOOLEAN NOT NULL DEFAULT true,
    "TPedido" BOOLEAN NOT NULL DEFAULT false,
    "TFactura" BOOLEAN NOT NULL DEFAULT false,
    "TProv" BOOLEAN NOT NULL DEFAULT false,
    "creadoOModificado" DATE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "usuario" VARCHAR(50) NOT NULL,

    CONSTRAINT "TMOVKAR_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ROTADO" (
    "id" SERIAL NOT NULL,
    "productoId" INTEGER NOT NULL,
    "kardexId" INTEGER NOT NULL,
    "RTipoIO" DECIMAL(1,0) NOT NULL,
    "RClase" DECIMAL(1,0) NOT NULL,
    "RMes" SMALLINT NOT NULL,
    "RAno" SMALLINT NOT NULL,
    "RMesCantidad" DECIMAL(9,2) NOT NULL,
    "RMesPrecio" DECIMAL(9,2) NOT NULL,
    "RMesCosto" DECIMAL(9,2) NOT NULL,
    "RAnoCantidad" DECIMAL(9,2) NOT NULL,
    "RAnoPrecio" DECIMAL(9,2) NOT NULL,
    "RAnoCosto" DECIMAL(9,2) NOT NULL,
    "creadoOModificado" DATE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "usuario" VARCHAR(50) NOT NULL,

    CONSTRAINT "ROTADO_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "KARREV" (
    "id" SERIAL NOT NULL,
    "kardexId" INTEGER NOT NULL,
    "organizationId" INTEGER NOT NULL,
    "RKCantidad" DECIMAL(9,2) NOT NULL,
    "RKCaracter" BOOLEAN NOT NULL,
    "RKFecha" DATE NOT NULL,
    "creadoOModificado" DATE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "usuario" VARCHAR(50) NOT NULL,

    CONSTRAINT "KARREV_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MPROVEDACUM" (
    "id" SERIAL NOT NULL,
    "proveedorId" INTEGER NOT NULL,
    "MPMes" SMALLINT NOT NULL,
    "MPAno" SMALLINT NOT NULL,
    "MPAcumMes" DECIMAL(9,2) NOT NULL DEFAULT 0,
    "MPAcumAno" DECIMAL(9,2) NOT NULL DEFAULT 0,
    "creadoOModificado" DATE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "usuario" VARCHAR(50) NOT NULL,

    CONSTRAINT "MPROVEDACUM_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MPROVED" (
    "id" SERIAL NOT NULL,
    "organizationId" INTEGER NOT NULL,
    "ciudadId" INTEGER NOT NULL,
    "MPNro" DECIMAL(13,0) NOT NULL,
    "MPDescripcion" VARCHAR(40) NOT NULL,
    "MPResponsable" VARCHAR(30) NOT NULL,
    "MPDireccion" VARCHAR(50) NOT NULL,
    "MPTelefono" DECIMAL(11,0) NOT NULL,
    "MPCorreo" TEXT NOT NULL,
    "MPRetencion" VARCHAR(2) NOT NULL,
    "MPFechaCreado" DATE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "creadoOModificado" DATE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "usuario" VARCHAR(50) NOT NULL,

    CONSTRAINT "MPROVED_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PROVED" (
    "id" SERIAL NOT NULL,
    "proveedorId" INTEGER NOT NULL,
    "productoId" INTEGER NOT NULL,
    "ciudadId" INTEGER NOT NULL,
    "PNro" BIGINT NOT NULL,
    "PCostoUltimo" DECIMAL(9,3) NOT NULL,
    "PFecha" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "creadoOModificado" DATE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "usuario" VARCHAR(50) NOT NULL,

    CONSTRAINT "PROVED_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PAPROVEE" (
    "id" SERIAL NOT NULL,
    "proveedorId" INTEGER NOT NULL,
    "kardexId" INTEGER NOT NULL,
    "PPNro" DECIMAL(13,0) NOT NULL,
    "PPTipo" VARCHAR(1) NOT NULL,
    "PPCantidadPedida" DECIMAL(5,2) NOT NULL,
    "PPCantidadEntregada" DECIMAL(5,2) NOT NULL,
    "PPValorUnitario" DECIMAL(11,2) NOT NULL,
    "PPAprueba" VARCHAR(1) NOT NULL,
    "PPFechaPedido" DATE NOT NULL,
    "PPFechaUltimaCompra" DATE NOT NULL,
    "creadoOModificado" DATE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "usuario" VARCHAR(50) NOT NULL,

    CONSTRAINT "PAPROVEE_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PCLTEU" (
    "id" SERIAL NOT NULL,
    "productoId" INTEGER NOT NULL,
    "pedidoG" INTEGER NOT NULL,
    "PUNroPedido" DECIMAL(6,0) NOT NULL,
    "PUSecuencia" DECIMAL(3,0) NOT NULL,
    "PUGrupo" DECIMAL(3,0) NOT NULL,
    "PUCodigo" DECIMAL(5,0) NOT NULL,
    "PUPedido" DECIMAL(1,0) NOT NULL,
    "PURegistro" DECIMAL(7,0) NOT NULL,
    "PUCantidad" DECIMAL(6,2) NOT NULL,
    "PUFacturado" DECIMAL(6,2) NOT NULL,
    "PUEntregada" DECIMAL(6,2) NOT NULL,
    "PUDescuento" DECIMAL(4,0) NOT NULL,
    "PUImpuesto" DECIMAL(4,0) NOT NULL,
    "PUVrUnitario" DECIMAL(6,2) NOT NULL,
    "creadoOModificado" DATE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "usuario" VARCHAR(50) NOT NULL,

    CONSTRAINT "PCLTEU_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PCLTEG" (
    "id" SERIAL NOT NULL,
    "ciudadId" INTEGER NOT NULL,
    "organizationId" INTEGER NOT NULL,
    "clienteId" INTEGER NOT NULL,
    "PGNitCliente" BIGINT NOT NULL,
    "PGNro" DECIMAL(6,0) NOT NULL,
    "PGVendedor" DECIMAL(4,0) NOT NULL,
    "PGPago" DECIMAL(1,0) NOT NULL,
    "PGComprador" VARCHAR(30) NOT NULL,
    "PGNitCedula" DECIMAL(10,0) NOT NULL,
    "PGDireccion" VARCHAR(30) NOT NULL,
    "PGTipo" DECIMAL(1,0) NOT NULL,
    "PGZona" DECIMAL(2,0) NOT NULL,
    "PGAprobado" VARCHAR(5) NOT NULL,
    "PGDespachado" VARCHAR(5) NOT NULL,
    "PGTelefono1" DECIMAL(11,0) NOT NULL,
    "PGTelefono2" DECIMAL(11,0) NOT NULL,
    "PGPedido" DECIMAL(6,3) NOT NULL,
    "PGOrdenCompra" DECIMAL(6,3) NOT NULL,
    "PGFechaEntrega" DATE NOT NULL,
    "PGFechaVencimiento" DATE NOT NULL,
    "PGCondicion1" VARCHAR(40) NOT NULL,
    "PGCondicion2" VARCHAR(40) NOT NULL,
    "PGCondicion3" VARCHAR(40) NOT NULL,
    "PGCodigo" DECIMAL(2,0) NOT NULL,
    "PGVrMercancia" DECIMAL(9,2) NOT NULL,
    "PGMCIA" DECIMAL(9,2) NOT NULL,
    "PGNMeses" DECIMAL(2,0) NOT NULL,
    "PGCuota" DECIMAL(11,0) NOT NULL,
    "PGFecha" DATE NOT NULL,
    "PGDescuento" DECIMAL(11,3) NOT NULL,
    "creadoOModificado" DATE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "usuario" VARCHAR(50) NOT NULL,
    "fACTURAGId" INTEGER NOT NULL,

    CONSTRAINT "PCLTEG_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CLTEMAE" (
    "id" SERIAL NOT NULL,
    "ciudadId" INTEGER NOT NULL,
    "organizationId" INTEGER NOT NULL,
    "nitCedula" BIGINT NOT NULL,
    "CDistrito" DECIMAL(2,0) NOT NULL,
    "CRazonSocial" VARCHAR(30) NOT NULL,
    "CVendedor" DECIMAL(4,0) NOT NULL,
    "CActividad" DECIMAL(2,0) NOT NULL,
    "CNombreCliente" VARCHAR(30) NOT NULL,
    "CDireccion" VARCHAR(30) NOT NULL,
    "CTelefono" DECIMAL(11,0) NOT NULL,
    "CFechaIngreso" DATE NOT NULL,
    "CAsociado" VARCHAR(1) NOT NULL,
    "CCupoAutorizado" DECIMAL(7,2) NOT NULL,
    "CAbonos" DECIMAL(7,2) NOT NULL,
    "creadoOModificado" DATE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "usuario" VARCHAR(50) NOT NULL,

    CONSTRAINT "CLTEMAE_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "kardex_facturacion" (
    "id" SERIAL NOT NULL,
    "productoId" INTEGER NOT NULL,
    "grupo" SMALLINT NOT NULL,
    "codigo" INTEGER NOT NULL,
    "creadoOModificado" DATE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "usuario" VARCHAR(50) NOT NULL,
    "cantidadPedida" DECIMAL(11,0) NOT NULL,
    "cantidadEntregada" DECIMAL(11,0) NOT NULL,

    CONSTRAINT "kardex_facturacion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FACTURAU" (
    "id" SERIAL NOT NULL,
    "productoId" INTEGER NOT NULL,
    "facturaG" INTEGER NOT NULL,
    "FUCantidad" DECIMAL(6,2) NOT NULL,
    "FUDetalle" DECIMAL(6,2) NOT NULL,
    "FUDescuento" DECIMAL(2,0) NOT NULL,
    "FUImpuesto" DECIMAL(2,0) NOT NULL,
    "FUVrUnitario" DECIMAL(6,2) NOT NULL,
    "creadoOModificado" DATE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "usuario" VARCHAR(50) NOT NULL,

    CONSTRAINT "FACTURAU_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FACTURAG" (
    "id" SERIAL NOT NULL,
    "organizationId" INTEGER NOT NULL,
    "pedidoId" INTEGER,
    "FGNro" DECIMAL(6,0) NOT NULL,
    "FGNitCliente" BIGINT NOT NULL,
    "FGNitCedula" BIGINT NOT NULL,
    "FGVendedor" INTEGER NOT NULL,
    "FGPago" SMALLINT NOT NULL,
    "FGComprador" VARCHAR(30) NOT NULL,
    "FGDireccion" VARCHAR(30) NOT NULL,
    "FGTipo" SMALLINT NOT NULL,
    "FGZona" SMALLINT NOT NULL,
    "FGAprobado" VARCHAR(5) NOT NULL,
    "FGDespachado" VARCHAR(5) NOT NULL,
    "FGTelefono1" DECIMAL(7,3) NOT NULL,
    "FGTelefono2" DECIMAL(7,3) NOT NULL,
    "FGCiudad" VARCHAR(12) NOT NULL,
    "FGPedido" DECIMAL(6,3) NOT NULL,
    "FGOrdenCompra" DECIMAL(6,3) NOT NULL,
    "FGFechaEntrega" DATE NOT NULL,
    "FGFechaVencimiento" DATE NOT NULL,
    "FGCondicion1" VARCHAR(40) NOT NULL,
    "FGCondicion2" VARCHAR(40) NOT NULL,
    "FGCondicion3" VARCHAR(40) NOT NULL,
    "creadoOModificado" DATE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "usuario" VARCHAR(50) NOT NULL,

    CONSTRAINT "FACTURAG_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RCLTEG" (
    "id" SERIAL NOT NULL,
    "RGNro" DECIMAL(6,0) NOT NULL,
    "RGNitCliente" BIGINT NOT NULL,
    "RGVendedor" INTEGER NOT NULL,
    "RGPago" SMALLINT NOT NULL,
    "RGComprador" VARCHAR(30) NOT NULL,
    "RGNitCedula" DECIMAL(10,3) NOT NULL,
    "RGDireccion" VARCHAR(30) NOT NULL,
    "RGTipo" SMALLINT NOT NULL,
    "RGZona" SMALLINT NOT NULL,
    "RGAprobado" VARCHAR(5) NOT NULL,
    "RGDespachado" VARCHAR(5) NOT NULL,
    "RGTelefono1" DECIMAL(7,3) NOT NULL,
    "RGTelefono2" DECIMAL(7,3) NOT NULL,
    "RGCiudad" VARCHAR(12) NOT NULL,
    "RGPedido" DECIMAL(6,3) NOT NULL,
    "RGOrdenCompra" DECIMAL(6,3) NOT NULL,
    "RGFechaEntrega" DATE NOT NULL,
    "RGFechaVencimiento" DATE NOT NULL,
    "RGCondicion1" VARCHAR(40) NOT NULL,
    "RGCondicion2" VARCHAR(40) NOT NULL,
    "RGCondicion3" VARCHAR(40) NOT NULL,
    "creadoOModificado" DATE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "usuario" VARCHAR(50) NOT NULL,

    CONSTRAINT "RCLTEG_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RCLTEU" (
    "id" SERIAL NOT NULL,
    "remisionId" INTEGER NOT NULL,
    "nroRemision" DECIMAL(6,0) NOT NULL,
    "secuencia" SMALLINT NOT NULL,
    "grupo" SMALLINT NOT NULL,
    "codigo" INTEGER NOT NULL,
    "cantidad" DECIMAL(8,3) NOT NULL,
    "vrUnitario" DECIMAL(8,3) NOT NULL,
    "creadoOModificado" DATE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "usuario" VARCHAR(50) NOT NULL,

    CONSTRAINT "RCLTEU_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "organizaciones_keycloakId_key" ON "organizaciones"("keycloakId");

-- CreateIndex
CREATE INDEX "organizaciones_keycloakId_idx" ON "organizaciones"("keycloakId");

-- CreateIndex
CREATE UNIQUE INDEX "acumulados_pais_paisId_mes_ano_key" ON "acumulados_pais"("paisId", "mes", "ano");

-- CreateIndex
CREATE UNIQUE INDEX "acumulados_estado_estadoId_mes_ano_key" ON "acumulados_estado"("estadoId", "mes", "ano");

-- CreateIndex
CREATE UNIQUE INDEX "acumulados_ciudad_ciudadId_mes_ano_key" ON "acumulados_ciudad"("ciudadId", "mes", "ano");

-- CreateIndex
CREATE INDEX "INVCARUNI_organizationId_CKDescripcion_idx" ON "INVCARUNI"("organizationId", "CKDescripcion");

-- CreateIndex
CREATE INDEX "INVCARUNI_organizationId_CKReferencia_idx" ON "INVCARUNI"("organizationId", "CKReferencia");

-- CreateIndex
CREATE UNIQUE INDEX "INVCARUNI_organizationId_grupoId_CKCodigo_key" ON "INVCARUNI"("organizationId", "grupoId", "CKCodigo");

-- CreateIndex
CREATE UNIQUE INDEX "grupos_nro_key" ON "grupos"("nro");

-- CreateIndex
CREATE UNIQUE INDEX "KARDEX_productoId_key" ON "KARDEX"("productoId");

-- CreateIndex
CREATE INDEX "KARDEX_organizationId_KExistenciaFin_idx" ON "KARDEX"("organizationId", "KExistenciaFin");

-- CreateIndex
CREATE INDEX "MOVKAR_tipoMovimientoId_MVFecha_idx" ON "MOVKAR"("tipoMovimientoId", "MVFecha");

-- CreateIndex
CREATE INDEX "MOVKAR_tipoMovimientoId_MVNroDocumento_idx" ON "MOVKAR"("tipoMovimientoId", "MVNroDocumento");

-- CreateIndex
CREATE UNIQUE INDEX "MPROVED_MPNro_key" ON "MPROVED"("MPNro");

-- CreateIndex
CREATE UNIQUE INDEX "MPROVED_MPCorreo_key" ON "MPROVED"("MPCorreo");

-- CreateIndex
CREATE INDEX "PROVED_productoId_PFecha_idx" ON "PROVED"("productoId", "PFecha");

-- CreateIndex
CREATE UNIQUE INDEX "PCLTEU_pedidoG_PUSecuencia_key" ON "PCLTEU"("pedidoG", "PUSecuencia");

-- CreateIndex
CREATE UNIQUE INDEX "PCLTEG_PGNro_key" ON "PCLTEG"("PGNro");

-- CreateIndex
CREATE INDEX "PCLTEG_PGNitCliente_idx" ON "PCLTEG"("PGNitCliente");

-- CreateIndex
CREATE INDEX "PCLTEG_PGVendedor_idx" ON "PCLTEG"("PGVendedor");

-- CreateIndex
CREATE INDEX "PCLTEG_PGPago_idx" ON "PCLTEG"("PGPago");

-- CreateIndex
CREATE INDEX "PCLTEG_PGFechaEntrega_idx" ON "PCLTEG"("PGFechaEntrega");

-- CreateIndex
CREATE UNIQUE INDEX "CLTEMAE_nitCedula_key" ON "CLTEMAE"("nitCedula");

-- CreateIndex
CREATE INDEX "CLTEMAE_CDistrito_CRazonSocial_idx" ON "CLTEMAE"("CDistrito", "CRazonSocial");

-- CreateIndex
CREATE INDEX "CLTEMAE_CRazonSocial_idx" ON "CLTEMAE"("CRazonSocial");

-- CreateIndex
CREATE INDEX "CLTEMAE_CVendedor_CRazonSocial_idx" ON "CLTEMAE"("CVendedor", "CRazonSocial");

-- CreateIndex
CREATE INDEX "CLTEMAE_CActividad_idx" ON "CLTEMAE"("CActividad");

-- CreateIndex
CREATE UNIQUE INDEX "kardex_facturacion_grupo_codigo_key" ON "kardex_facturacion"("grupo", "codigo");

-- CreateIndex
CREATE INDEX "FACTURAG_FGNitCliente_idx" ON "FACTURAG"("FGNitCliente");

-- CreateIndex
CREATE INDEX "FACTURAG_FGVendedor_idx" ON "FACTURAG"("FGVendedor");

-- CreateIndex
CREATE INDEX "FACTURAG_FGPago_idx" ON "FACTURAG"("FGPago");

-- CreateIndex
CREATE INDEX "RCLTEG_RGNitCliente_idx" ON "RCLTEG"("RGNitCliente");

-- CreateIndex
CREATE INDEX "RCLTEG_RGVendedor_idx" ON "RCLTEG"("RGVendedor");

-- CreateIndex
CREATE INDEX "RCLTEG_RGPago_idx" ON "RCLTEG"("RGPago");

-- CreateIndex
CREATE INDEX "RCLTEG_RGFechaEntrega_idx" ON "RCLTEG"("RGFechaEntrega");

-- CreateIndex
CREATE INDEX "RCLTEU_grupo_codigo_nroRemision_idx" ON "RCLTEU"("grupo", "codigo", "nroRemision");

-- CreateIndex
CREATE UNIQUE INDEX "RCLTEU_nroRemision_secuencia_key" ON "RCLTEU"("nroRemision", "secuencia");

-- AddForeignKey
ALTER TABLE "estados" ADD CONSTRAINT "estados_paisId_fkey" FOREIGN KEY ("paisId") REFERENCES "paises"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ciudades" ADD CONSTRAINT "ciudades_estadoId_fkey" FOREIGN KEY ("estadoId") REFERENCES "estados"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "acumulados_pais" ADD CONSTRAINT "acumulados_pais_paisId_fkey" FOREIGN KEY ("paisId") REFERENCES "paises"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "acumulados_estado" ADD CONSTRAINT "acumulados_estado_estadoId_fkey" FOREIGN KEY ("estadoId") REFERENCES "estados"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "acumulados_ciudad" ADD CONSTRAINT "acumulados_ciudad_ciudadId_fkey" FOREIGN KEY ("ciudadId") REFERENCES "ciudades"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "INVCARUNI" ADD CONSTRAINT "INVCARUNI_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "INVCARUNI" ADD CONSTRAINT "INVCARUNI_grupoId_fkey" FOREIGN KEY ("grupoId") REFERENCES "grupos"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "INVCARUNI" ADD CONSTRAINT "INVCARUNI_unidadMedidaId_fkey" FOREIGN KEY ("unidadMedidaId") REFERENCES "UnidadMedida"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "grupos" ADD CONSTRAINT "grupos_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "KARDEX" ADD CONSTRAINT "KARDEX_productoId_fkey" FOREIGN KEY ("productoId") REFERENCES "INVCARUNI"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "KARDEX" ADD CONSTRAINT "KARDEX_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MOVKAR" ADD CONSTRAINT "MOVKAR_kardexId_fkey" FOREIGN KEY ("kardexId") REFERENCES "KARDEX"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MOVKAR" ADD CONSTRAINT "MOVKAR_tipoMovimientoId_fkey" FOREIGN KEY ("tipoMovimientoId") REFERENCES "TMOVKAR"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MOVKAR" ADD CONSTRAINT "MOVKAR_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MOVKAR" ADD CONSTRAINT "MOVKAR_proveedorId_fkey" FOREIGN KEY ("proveedorId") REFERENCES "MPROVED"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MOVKAR" ADD CONSTRAINT "MOVKAR_ciudadId_fkey" FOREIGN KEY ("ciudadId") REFERENCES "ciudades"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TMOVKAR" ADD CONSTRAINT "TMOVKAR_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ROTADO" ADD CONSTRAINT "ROTADO_kardexId_fkey" FOREIGN KEY ("kardexId") REFERENCES "KARDEX"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "KARREV" ADD CONSTRAINT "KARREV_kardexId_fkey" FOREIGN KEY ("kardexId") REFERENCES "KARDEX"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "KARREV" ADD CONSTRAINT "KARREV_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MPROVEDACUM" ADD CONSTRAINT "MPROVEDACUM_proveedorId_fkey" FOREIGN KEY ("proveedorId") REFERENCES "MPROVED"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MPROVED" ADD CONSTRAINT "MPROVED_ciudadId_fkey" FOREIGN KEY ("ciudadId") REFERENCES "ciudades"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MPROVED" ADD CONSTRAINT "MPROVED_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PROVED" ADD CONSTRAINT "PROVED_ciudadId_fkey" FOREIGN KEY ("ciudadId") REFERENCES "ciudades"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PROVED" ADD CONSTRAINT "PROVED_productoId_fkey" FOREIGN KEY ("productoId") REFERENCES "INVCARUNI"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PROVED" ADD CONSTRAINT "PROVED_proveedorId_fkey" FOREIGN KEY ("proveedorId") REFERENCES "MPROVED"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PAPROVEE" ADD CONSTRAINT "PAPROVEE_kardexId_fkey" FOREIGN KEY ("kardexId") REFERENCES "KARDEX"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PAPROVEE" ADD CONSTRAINT "PAPROVEE_proveedorId_fkey" FOREIGN KEY ("proveedorId") REFERENCES "MPROVED"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PCLTEU" ADD CONSTRAINT "PCLTEU_pedidoG_fkey" FOREIGN KEY ("pedidoG") REFERENCES "PCLTEG"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PCLTEU" ADD CONSTRAINT "PCLTEU_productoId_fkey" FOREIGN KEY ("productoId") REFERENCES "INVCARUNI"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PCLTEG" ADD CONSTRAINT "PCLTEG_ciudadId_fkey" FOREIGN KEY ("ciudadId") REFERENCES "ciudades"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PCLTEG" ADD CONSTRAINT "PCLTEG_clienteId_fkey" FOREIGN KEY ("clienteId") REFERENCES "CLTEMAE"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PCLTEG" ADD CONSTRAINT "PCLTEG_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CLTEMAE" ADD CONSTRAINT "CLTEMAE_ciudadId_fkey" FOREIGN KEY ("ciudadId") REFERENCES "ciudades"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CLTEMAE" ADD CONSTRAINT "CLTEMAE_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FACTURAU" ADD CONSTRAINT "FACTURAU_facturaG_fkey" FOREIGN KEY ("facturaG") REFERENCES "FACTURAG"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FACTURAU" ADD CONSTRAINT "FACTURAU_productoId_fkey" FOREIGN KEY ("productoId") REFERENCES "INVCARUNI"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FACTURAG" ADD CONSTRAINT "FACTURAG_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FACTURAG" ADD CONSTRAINT "FACTURAG_FGNitCedula_fkey" FOREIGN KEY ("FGNitCedula") REFERENCES "CLTEMAE"("nitCedula") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FACTURAG" ADD CONSTRAINT "FACTURAG_pedidoId_fkey" FOREIGN KEY ("pedidoId") REFERENCES "PCLTEG"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RCLTEG" ADD CONSTRAINT "RCLTEG_RGNitCliente_fkey" FOREIGN KEY ("RGNitCliente") REFERENCES "CLTEMAE"("nitCedula") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RCLTEU" ADD CONSTRAINT "RCLTEU_remisionId_fkey" FOREIGN KEY ("remisionId") REFERENCES "RCLTEG"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

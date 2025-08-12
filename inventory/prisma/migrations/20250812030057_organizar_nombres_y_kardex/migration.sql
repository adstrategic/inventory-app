/*
  Warnings:

  - The primary key for the `almacenes` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `ciudadId` on the `almacenes` table. All the data in the column will be lost.
  - You are about to drop the column `cuentaContable` on the `almacenes` table. All the data in the column will be lost.
  - You are about to drop the column `direccion` on the `almacenes` table. All the data in the column will be lost.
  - You are about to drop the column `id` on the `almacenes` table. All the data in the column will be lost.
  - You are about to drop the column `nombre` on the `almacenes` table. All the data in the column will be lost.
  - You are about to drop the column `orgSecuencia` on the `almacenes` table. All the data in the column will be lost.
  - You are about to drop the column `organizacionId` on the `almacenes` table. All the data in the column will be lost.
  - You are about to drop the column `responsable` on the `almacenes` table. All the data in the column will be lost.
  - You are about to drop the column `telefono` on the `almacenes` table. All the data in the column will be lost.
  - The primary key for the `grupos` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `descripcion` on the `grupos` table. All the data in the column will be lost.
  - You are about to drop the column `id` on the `grupos` table. All the data in the column will be lost.
  - You are about to drop the column `nro` on the `grupos` table. All the data in the column will be lost.
  - You are about to drop the column `orgSecuencia` on the `grupos` table. All the data in the column will be lost.
  - You are about to drop the column `organizacionId` on the `grupos` table. All the data in the column will be lost.
  - You are about to drop the column `productoId` on the `kardex_facturacion` table. All the data in the column will be lost.
  - The primary key for the `pedidos_sucursal` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `almacenId` on the `pedidos_sucursal` table. All the data in the column will be lost.
  - You are about to drop the column `aprobado` on the `pedidos_sucursal` table. All the data in the column will be lost.
  - You are about to drop the column `cantidadEntregada` on the `pedidos_sucursal` table. All the data in the column will be lost.
  - You are about to drop the column `cantidadPedida` on the `pedidos_sucursal` table. All the data in the column will be lost.
  - You are about to drop the column `fechaPedido` on the `pedidos_sucursal` table. All the data in the column will be lost.
  - You are about to drop the column `fechaUltimaEntrega` on the `pedidos_sucursal` table. All the data in the column will be lost.
  - You are about to drop the column `id` on the `pedidos_sucursal` table. All the data in the column will be lost.
  - You are about to drop the column `orgSecuencia` on the `pedidos_sucursal` table. All the data in the column will be lost.
  - You are about to drop the column `organizacionId` on the `pedidos_sucursal` table. All the data in the column will be lost.
  - You are about to drop the column `pedido` on the `pedidos_sucursal` table. All the data in the column will be lost.
  - You are about to drop the column `productoId` on the `pedidos_sucursal` table. All the data in the column will be lost.
  - You are about to drop the column `valorUnitario` on the `pedidos_sucursal` table. All the data in the column will be lost.
  - You are about to drop the column `orgSecuencia` on the `vendedores` table. All the data in the column will be lost.
  - You are about to drop the `CLTEMAE` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `FACTURAG` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `FACTURAU` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `INVCARUNI` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `KARDEX` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `KARREV` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `MOVKAR` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `MPROVED` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `MPROVEDACUM` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `PAPROVEE` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `PCLTEG` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `PCLTEU` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `PROVED` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `RCLTEG` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `RCLTEU` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `ROTADO` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `TMOVKAR` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `UnidadMedida` table. If the table is not empty, all the data it contains will be lost.
  - A unique constraint covering the columns `[ALOrganizacionId,ALOrgSecuencia]` on the table `almacenes` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[GNro,GOrganizacionId]` on the table `grupos` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[GOrganizacionId,GOrgSecuencia]` on the table `grupos` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[PSOrganizacionId,PSOrgSecuencia]` on the table `pedidos_sucursal` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[VOrganizacionId,VOrgSecuencia]` on the table `vendedores` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `ALCiudadId` to the `almacenes` table without a default value. This is not possible if the table is not empty.
  - Added the required column `ALClaseId` to the `almacenes` table without a default value. This is not possible if the table is not empty.
  - Added the required column `ALCuentaContable` to the `almacenes` table without a default value. This is not possible if the table is not empty.
  - Added the required column `ALDireccion` to the `almacenes` table without a default value. This is not possible if the table is not empty.
  - Added the required column `ALNombre` to the `almacenes` table without a default value. This is not possible if the table is not empty.
  - Added the required column `ALOrgSecuencia` to the `almacenes` table without a default value. This is not possible if the table is not empty.
  - Added the required column `ALOrganizacionId` to the `almacenes` table without a default value. This is not possible if the table is not empty.
  - Added the required column `ALResponsable` to the `almacenes` table without a default value. This is not possible if the table is not empty.
  - Added the required column `ALTelefono` to the `almacenes` table without a default value. This is not possible if the table is not empty.
  - Added the required column `usuario` to the `almacenes` table without a default value. This is not possible if the table is not empty.
  - Added the required column `GDescripcion` to the `grupos` table without a default value. This is not possible if the table is not empty.
  - Added the required column `GNro` to the `grupos` table without a default value. This is not possible if the table is not empty.
  - Added the required column `GOrgSecuencia` to the `grupos` table without a default value. This is not possible if the table is not empty.
  - Added the required column `GOrganizacionId` to the `grupos` table without a default value. This is not possible if the table is not empty.
  - Added the required column `invcaruniId` to the `kardex_facturacion` table without a default value. This is not possible if the table is not empty.
  - Added the required column `PSAProbado` to the `pedidos_sucursal` table without a default value. This is not possible if the table is not empty.
  - Added the required column `PSAlmacenId` to the `pedidos_sucursal` table without a default value. This is not possible if the table is not empty.
  - Added the required column `PSCantidadEntregada` to the `pedidos_sucursal` table without a default value. This is not possible if the table is not empty.
  - Added the required column `PSCantidadPedida` to the `pedidos_sucursal` table without a default value. This is not possible if the table is not empty.
  - Added the required column `PSFechaPedido` to the `pedidos_sucursal` table without a default value. This is not possible if the table is not empty.
  - Added the required column `PSFechaUltimaEntrega` to the `pedidos_sucursal` table without a default value. This is not possible if the table is not empty.
  - Added the required column `PSInvcaruniId` to the `pedidos_sucursal` table without a default value. This is not possible if the table is not empty.
  - Added the required column `PSOrgSecuencia` to the `pedidos_sucursal` table without a default value. This is not possible if the table is not empty.
  - Added the required column `PSOrganizacionId` to the `pedidos_sucursal` table without a default value. This is not possible if the table is not empty.
  - Added the required column `PSPedido` to the `pedidos_sucursal` table without a default value. This is not possible if the table is not empty.
  - Added the required column `PSValorUnitario` to the `pedidos_sucursal` table without a default value. This is not possible if the table is not empty.
  - Added the required column `VOrgSecuencia` to the `vendedores` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "CLTEMAE" DROP CONSTRAINT "CLTEMAE_CVendedorVId_fkey";

-- DropForeignKey
ALTER TABLE "CLTEMAE" DROP CONSTRAINT "CLTEMAE_ciudadId_fkey";

-- DropForeignKey
ALTER TABLE "CLTEMAE" DROP CONSTRAINT "CLTEMAE_organizacionId_fkey";

-- DropForeignKey
ALTER TABLE "FACTURAG" DROP CONSTRAINT "FACTURAG_FGClienteId_fkey";

-- DropForeignKey
ALTER TABLE "FACTURAG" DROP CONSTRAINT "FACTURAG_FGVendedorId_fkey";

-- DropForeignKey
ALTER TABLE "FACTURAG" DROP CONSTRAINT "FACTURAG_organizacionId_fkey";

-- DropForeignKey
ALTER TABLE "FACTURAU" DROP CONSTRAINT "FACTURAU_FUNro_organizacionId_fkey";

-- DropForeignKey
ALTER TABLE "FACTURAU" DROP CONSTRAINT "FACTURAU_organizacionId_fkey";

-- DropForeignKey
ALTER TABLE "FACTURAU" DROP CONSTRAINT "FACTURAU_productoId_fkey";

-- DropForeignKey
ALTER TABLE "INVCARUNI" DROP CONSTRAINT "INVCARUNI_grupoId_fkey";

-- DropForeignKey
ALTER TABLE "INVCARUNI" DROP CONSTRAINT "INVCARUNI_organizacionId_fkey";

-- DropForeignKey
ALTER TABLE "INVCARUNI" DROP CONSTRAINT "INVCARUNI_unidadMedidaId_fkey";

-- DropForeignKey
ALTER TABLE "KARDEX" DROP CONSTRAINT "KARDEX_almacenId_fkey";

-- DropForeignKey
ALTER TABLE "KARDEX" DROP CONSTRAINT "KARDEX_organizacionId_fkey";

-- DropForeignKey
ALTER TABLE "KARDEX" DROP CONSTRAINT "KARDEX_productoId_fkey";

-- DropForeignKey
ALTER TABLE "KARREV" DROP CONSTRAINT "KARREV_kardexId_fkey";

-- DropForeignKey
ALTER TABLE "KARREV" DROP CONSTRAINT "KARREV_organizacionId_fkey";

-- DropForeignKey
ALTER TABLE "MOVKAR" DROP CONSTRAINT "MOVKAR_almacenId_fkey";

-- DropForeignKey
ALTER TABLE "MOVKAR" DROP CONSTRAINT "MOVKAR_ciudadId_fkey";

-- DropForeignKey
ALTER TABLE "MOVKAR" DROP CONSTRAINT "MOVKAR_kardexId_fkey";

-- DropForeignKey
ALTER TABLE "MOVKAR" DROP CONSTRAINT "MOVKAR_organizacionId_fkey";

-- DropForeignKey
ALTER TABLE "MOVKAR" DROP CONSTRAINT "MOVKAR_proveedorId_fkey";

-- DropForeignKey
ALTER TABLE "MOVKAR" DROP CONSTRAINT "MOVKAR_tipoMovimientoId_fkey";

-- DropForeignKey
ALTER TABLE "MPROVED" DROP CONSTRAINT "MPROVED_ciudadId_fkey";

-- DropForeignKey
ALTER TABLE "MPROVED" DROP CONSTRAINT "MPROVED_organizacionId_fkey";

-- DropForeignKey
ALTER TABLE "MPROVEDACUM" DROP CONSTRAINT "MPROVEDACUM_organizacionId_fkey";

-- DropForeignKey
ALTER TABLE "MPROVEDACUM" DROP CONSTRAINT "MPROVEDACUM_proveedorId_fkey";

-- DropForeignKey
ALTER TABLE "PAPROVEE" DROP CONSTRAINT "PAPROVEE_kardexId_fkey";

-- DropForeignKey
ALTER TABLE "PAPROVEE" DROP CONSTRAINT "PAPROVEE_organizacionId_fkey";

-- DropForeignKey
ALTER TABLE "PAPROVEE" DROP CONSTRAINT "PAPROVEE_proveedorId_fkey";

-- DropForeignKey
ALTER TABLE "PCLTEG" DROP CONSTRAINT "PCLTEG_PGVendedorId_fkey";

-- DropForeignKey
ALTER TABLE "PCLTEG" DROP CONSTRAINT "PCLTEG_ciudadId_fkey";

-- DropForeignKey
ALTER TABLE "PCLTEG" DROP CONSTRAINT "PCLTEG_clienteId_fkey";

-- DropForeignKey
ALTER TABLE "PCLTEG" DROP CONSTRAINT "PCLTEG_organizacionId_fkey";

-- DropForeignKey
ALTER TABLE "PCLTEU" DROP CONSTRAINT "PCLTEU_PUNroPedido_organizacionId_fkey";

-- DropForeignKey
ALTER TABLE "PCLTEU" DROP CONSTRAINT "PCLTEU_organizacionId_fkey";

-- DropForeignKey
ALTER TABLE "PCLTEU" DROP CONSTRAINT "PCLTEU_productoId_fkey";

-- DropForeignKey
ALTER TABLE "PROVED" DROP CONSTRAINT "PROVED_ciudadId_fkey";

-- DropForeignKey
ALTER TABLE "PROVED" DROP CONSTRAINT "PROVED_organizacionId_fkey";

-- DropForeignKey
ALTER TABLE "PROVED" DROP CONSTRAINT "PROVED_productoId_fkey";

-- DropForeignKey
ALTER TABLE "PROVED" DROP CONSTRAINT "PROVED_proveedorId_fkey";

-- DropForeignKey
ALTER TABLE "RCLTEG" DROP CONSTRAINT "RCLTEG_RGClienteId_fkey";

-- DropForeignKey
ALTER TABLE "RCLTEG" DROP CONSTRAINT "RCLTEG_RGVendedorId_fkey";

-- DropForeignKey
ALTER TABLE "RCLTEG" DROP CONSTRAINT "RCLTEG_organizacionId_fkey";

-- DropForeignKey
ALTER TABLE "RCLTEU" DROP CONSTRAINT "RCLTEU_organizacionId_fkey";

-- DropForeignKey
ALTER TABLE "RCLTEU" DROP CONSTRAINT "RCLTEU_remisionId_fkey";

-- DropForeignKey
ALTER TABLE "ROTADO" DROP CONSTRAINT "ROTADO_kardexId_fkey";

-- DropForeignKey
ALTER TABLE "ROTADO" DROP CONSTRAINT "ROTADO_organizacionId_fkey";

-- DropForeignKey
ALTER TABLE "TMOVKAR" DROP CONSTRAINT "TMOVKAR_organizacionId_fkey";

-- DropForeignKey
ALTER TABLE "UnidadMedida" DROP CONSTRAINT "UnidadMedida_organizacionId_fkey";

-- DropForeignKey
ALTER TABLE "almacenes" DROP CONSTRAINT "almacenes_ciudadId_fkey";

-- DropForeignKey
ALTER TABLE "almacenes" DROP CONSTRAINT "almacenes_organizacionId_fkey";

-- DropForeignKey
ALTER TABLE "grupos" DROP CONSTRAINT "grupos_organizacionId_fkey";

-- DropForeignKey
ALTER TABLE "pedidos_sucursal" DROP CONSTRAINT "pedidos_sucursal_almacenId_fkey";

-- DropForeignKey
ALTER TABLE "pedidos_sucursal" DROP CONSTRAINT "pedidos_sucursal_organizacionId_fkey";

-- DropForeignKey
ALTER TABLE "pedidos_sucursal" DROP CONSTRAINT "pedidos_sucursal_productoId_fkey";

-- DropIndex
DROP INDEX "almacenes_organizacionId_orgSecuencia_key";

-- DropIndex
DROP INDEX "grupos_nro_organizacionId_key";

-- DropIndex
DROP INDEX "grupos_organizacionId_orgSecuencia_key";

-- DropIndex
DROP INDEX "pedidos_sucursal_organizacionId_orgSecuencia_key";

-- DropIndex
DROP INDEX "vendedores_VOrganizacionId_orgSecuencia_key";

-- AlterTable
ALTER TABLE "almacenes" DROP CONSTRAINT "almacenes_pkey",
DROP COLUMN "ciudadId",
DROP COLUMN "cuentaContable",
DROP COLUMN "direccion",
DROP COLUMN "id",
DROP COLUMN "nombre",
DROP COLUMN "orgSecuencia",
DROP COLUMN "organizacionId",
DROP COLUMN "responsable",
DROP COLUMN "telefono",
ADD COLUMN     "ALCiudadId" INTEGER NOT NULL,
ADD COLUMN     "ALClaseId" INTEGER NOT NULL,
ADD COLUMN     "ALCuentaContable" TEXT NOT NULL,
ADD COLUMN     "ALDireccion" TEXT NOT NULL,
ADD COLUMN     "ALId" SERIAL NOT NULL,
ADD COLUMN     "ALNombre" TEXT NOT NULL,
ADD COLUMN     "ALOrgSecuencia" INTEGER NOT NULL,
ADD COLUMN     "ALOrganizacionId" TEXT NOT NULL,
ADD COLUMN     "ALResponsable" TEXT NOT NULL,
ADD COLUMN     "ALTelefono" TEXT NOT NULL,
ADD COLUMN     "creadoOModificado" DATE NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "usuario" TEXT NOT NULL,
ADD CONSTRAINT "almacenes_pkey" PRIMARY KEY ("ALId");

-- AlterTable
ALTER TABLE "grupos" DROP CONSTRAINT "grupos_pkey",
DROP COLUMN "descripcion",
DROP COLUMN "id",
DROP COLUMN "nro",
DROP COLUMN "orgSecuencia",
DROP COLUMN "organizacionId",
ADD COLUMN     "GDescripcion" VARCHAR(30) NOT NULL,
ADD COLUMN     "GId" SERIAL NOT NULL,
ADD COLUMN     "GNro" INTEGER NOT NULL,
ADD COLUMN     "GOrgSecuencia" INTEGER NOT NULL,
ADD COLUMN     "GOrganizacionId" TEXT NOT NULL,
ADD CONSTRAINT "grupos_pkey" PRIMARY KEY ("GId");

-- AlterTable
ALTER TABLE "kardex_facturacion" DROP COLUMN "productoId",
ADD COLUMN     "invcaruniId" INTEGER NOT NULL;

-- AlterTable
ALTER TABLE "pedidos_sucursal" DROP CONSTRAINT "pedidos_sucursal_pkey",
DROP COLUMN "almacenId",
DROP COLUMN "aprobado",
DROP COLUMN "cantidadEntregada",
DROP COLUMN "cantidadPedida",
DROP COLUMN "fechaPedido",
DROP COLUMN "fechaUltimaEntrega",
DROP COLUMN "id",
DROP COLUMN "orgSecuencia",
DROP COLUMN "organizacionId",
DROP COLUMN "pedido",
DROP COLUMN "productoId",
DROP COLUMN "valorUnitario",
ADD COLUMN     "PSAProbado" BOOLEAN NOT NULL,
ADD COLUMN     "PSAlmacenId" INTEGER NOT NULL,
ADD COLUMN     "PSCantidadEntregada" DECIMAL(65,30) NOT NULL,
ADD COLUMN     "PSCantidadPedida" DECIMAL(65,30) NOT NULL,
ADD COLUMN     "PSFechaPedido" DATE NOT NULL,
ADD COLUMN     "PSFechaUltimaEntrega" DATE NOT NULL,
ADD COLUMN     "PSId" SERIAL NOT NULL,
ADD COLUMN     "PSInvcaruniId" INTEGER NOT NULL,
ADD COLUMN     "PSOrgSecuencia" INTEGER NOT NULL,
ADD COLUMN     "PSOrganizacionId" TEXT NOT NULL,
ADD COLUMN     "PSPedido" VARCHAR(5) NOT NULL,
ADD COLUMN     "PSValorUnitario" DECIMAL(11,3) NOT NULL,
ADD CONSTRAINT "pedidos_sucursal_pkey" PRIMARY KEY ("PSId");

-- AlterTable
ALTER TABLE "vendedores" DROP COLUMN "orgSecuencia",
ADD COLUMN     "VOrgSecuencia" INTEGER NOT NULL;

-- DropTable
DROP TABLE "CLTEMAE";

-- DropTable
DROP TABLE "FACTURAG";

-- DropTable
DROP TABLE "FACTURAU";

-- DropTable
DROP TABLE "INVCARUNI";

-- DropTable
DROP TABLE "KARDEX";

-- DropTable
DROP TABLE "KARREV";

-- DropTable
DROP TABLE "MOVKAR";

-- DropTable
DROP TABLE "MPROVED";

-- DropTable
DROP TABLE "MPROVEDACUM";

-- DropTable
DROP TABLE "PAPROVEE";

-- DropTable
DROP TABLE "PCLTEG";

-- DropTable
DROP TABLE "PCLTEU";

-- DropTable
DROP TABLE "PROVED";

-- DropTable
DROP TABLE "RCLTEG";

-- DropTable
DROP TABLE "RCLTEU";

-- DropTable
DROP TABLE "ROTADO";

-- DropTable
DROP TABLE "TMOVKAR";

-- DropTable
DROP TABLE "UnidadMedida";

-- CreateTable
CREATE TABLE "lotes" (
    "id" SERIAL NOT NULL,
    "organizacionId" TEXT NOT NULL,
    "invcaruniId" INTEGER NOT NULL,
    "ciudadId" INTEGER NOT NULL,
    "codigo" VARCHAR(30),

    CONSTRAINT "lotes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "unidades_medida" (
    "UMId" SERIAL NOT NULL,
    "UMOrganizacionId" TEXT NOT NULL,
    "UMNombre" TEXT NOT NULL,
    "UMDescripcion" VARCHAR(30) NOT NULL,
    "UMOrgSecuencia" INTEGER NOT NULL,
    "creadoOModificado" DATE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "usuario" VARCHAR(50) NOT NULL,

    CONSTRAINT "unidades_medida_pkey" PRIMARY KEY ("UMId")
);

-- CreateTable
CREATE TABLE "clases_almacen" (
    "CAId" SERIAL NOT NULL,
    "CAOrganizacionId" TEXT NOT NULL,
    "CACodigo" VARCHAR(1) NOT NULL,
    "CADescripcion" VARCHAR(20) NOT NULL,

    CONSTRAINT "clases_almacen_pkey" PRIMARY KEY ("CAId")
);

-- CreateTable
CREATE TABLE "invcaruni" (
    "CKId" SERIAL NOT NULL,
    "CKGrupoId" INTEGER NOT NULL,
    "CKOrganizacionId" TEXT NOT NULL,
    "CKUnidadMedidaId" INTEGER NOT NULL,
    "CKCodigo" INTEGER NOT NULL,
    "CKDescripcion" VARCHAR(40) NOT NULL,
    "CKReferencia" VARCHAR(20) NOT NULL,
    "CKPrecioPublico" DECIMAL(7,2) NOT NULL,
    "CKPrecioVenta1" DECIMAL(7,2) NOT NULL,
    "CKPrecioVenta2" DECIMAL(7,2) NOT NULL,
    "CKPorcenMargen" DECIMAL(4,2) NOT NULL,
    "CKPorcenMargenTopeDesc" DECIMAL(4,2) NOT NULL,
    "CKTopeDescuento" DECIMAL(4,2) NOT NULL,
    "CKIva" DECIMAL(4,2) NOT NULL DEFAULT 0,
    "CKExento" BOOLEAN NOT NULL DEFAULT false,
    "CKOrgSecuencia" INTEGER NOT NULL,
    "creadoOModificado" DATE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "usuario" VARCHAR(50) NOT NULL,

    CONSTRAINT "invcaruni_pkey" PRIMARY KEY ("CKId")
);

-- CreateTable
CREATE TABLE "kardex" (
    "KId" SERIAL NOT NULL,
    "KInvcaruniId" INTEGER NOT NULL,
    "KOrganizacionId" TEXT NOT NULL,
    "KAlmacenId" INTEGER NOT NULL,
    "KExistenciaInicial" DECIMAL(9,2) NOT NULL DEFAULT 0,
    "KEntradas" DECIMAL(7,2) NOT NULL DEFAULT 0,
    "KValorEntradas" DECIMAL(9,2) NOT NULL DEFAULT 0,
    "KSalidas" DECIMAL(7,2) NOT NULL DEFAULT 0,
    "KValorSalidas" DECIMAL(9,2) NOT NULL DEFAULT 0,
    "KExistenciaFin" DECIMAL(9,2) NOT NULL DEFAULT 0,
    "KCostoUltimo" DECIMAL(9,2) NOT NULL DEFAULT 0,
    "KCostoPromedio" DECIMAL(9,2) NOT NULL DEFAULT 0,
    "KUltimoConteo" DECIMAL(9,2) NOT NULL DEFAULT 0,
    "KExistenciaMin" INTEGER NOT NULL DEFAULT 0,
    "KExistenciaMax" INTEGER NOT NULL DEFAULT 0,
    "KTiempoReposicion" INTEGER NOT NULL DEFAULT 0,
    "KNroTarjeta" VARCHAR(6) NOT NULL,
    "KUltimoDetalle" VARCHAR(20) NOT NULL,
    "KOrgSecuencia" INTEGER NOT NULL,
    "creadoOModificado" DATE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "usuario" VARCHAR(50) NOT NULL,

    CONSTRAINT "kardex_pkey" PRIMARY KEY ("KId")
);

-- CreateTable
CREATE TABLE "kardex_lote" (
    "KLId" SERIAL NOT NULL,
    "KLInvcaruniId" INTEGER NOT NULL,
    "KLOrganizacionId" TEXT NOT NULL,
    "KLAlmacenId" INTEGER NOT NULL,
    "KLLoteId" INTEGER NOT NULL,
    "KLKardexId" INTEGER NOT NULL,
    "KLExistenciaInicial" DECIMAL(9,2) NOT NULL DEFAULT 0,
    "KLEntradas" DECIMAL(7,2) NOT NULL DEFAULT 0,
    "KLValorEntradas" DECIMAL(9,2) NOT NULL DEFAULT 0,
    "KLSalidas" DECIMAL(7,2) NOT NULL DEFAULT 0,
    "KLValorSalidas" DECIMAL(9,2) NOT NULL DEFAULT 0,
    "KLExistenciaFin" DECIMAL(9,2) NOT NULL DEFAULT 0,
    "KLCostoUltimo" DECIMAL(9,2) NOT NULL DEFAULT 0,
    "KLCostoPromedio" DECIMAL(9,2) NOT NULL DEFAULT 0,
    "KLUltimoConteo" DECIMAL(9,2) NOT NULL DEFAULT 0,
    "creadoOModificado" DATE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "usuario" VARCHAR(50) NOT NULL,

    CONSTRAINT "kardex_lote_pkey" PRIMARY KEY ("KLId")
);

-- CreateTable
CREATE TABLE "kardex_det" (
    "KDId" SERIAL NOT NULL,
    "KDOrganizacionId" TEXT NOT NULL,
    "KDInvcaruniId" INTEGER NOT NULL,
    "KDAlmacenId" INTEGER NOT NULL,
    "KDKardexLoteId" INTEGER NOT NULL,
    "KDFecha" DATE NOT NULL,
    "KDExistenciaInicial" DECIMAL(9,2) NOT NULL DEFAULT 0,
    "KDEntradas" DECIMAL(7,2) NOT NULL DEFAULT 0,
    "KDValorEntradas" DECIMAL(9,2) NOT NULL DEFAULT 0,
    "KDSalidas" DECIMAL(7,2) NOT NULL DEFAULT 0,
    "KDValorSalidas" DECIMAL(9,2) NOT NULL DEFAULT 0,
    "KDExistenciaFin" DECIMAL(9,2) NOT NULL DEFAULT 0,
    "KDCostoUltimo" DECIMAL(9,2) NOT NULL DEFAULT 0,
    "KDCostoPromedio" DECIMAL(9,2) NOT NULL DEFAULT 0,
    "creadoOModificado" DATE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "usuario" VARCHAR(50) NOT NULL,

    CONSTRAINT "kardex_det_pkey" PRIMARY KEY ("KDId")
);

-- CreateTable
CREATE TABLE "movkar" (
    "MVId" SERIAL NOT NULL,
    "MVKardexDetId" INTEGER NOT NULL,
    "MVTipoMovimientoId" INTEGER NOT NULL,
    "MVOrganizacionId" TEXT NOT NULL,
    "MVLoteId" INTEGER NOT NULL,
    "MVProveedorId" INTEGER,
    "MVClienteId" INTEGER,
    "MVAlmacenId" INTEGER NOT NULL,
    "MVInvcaruniId" INTEGER NOT NULL,
    "MVFecha" DATE NOT NULL,
    "MVPedido" DECIMAL(3,0) NOT NULL,
    "MVNroDocumento" DECIMAL(7,0) NOT NULL,
    "MVCantidad" DECIMAL(7,0) NOT NULL,
    "MVCostoPrecio" DECIMAL(9,2) NOT NULL,
    "MVDescuento" DECIMAL(6,2) NOT NULL,
    "MVImpuesto" DECIMAL(6,2) NOT NULL,
    "MVOrgSecuencia" INTEGER NOT NULL,
    "creadoOModificado" DATE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "usuario" VARCHAR(50) NOT NULL,

    CONSTRAINT "movkar_pkey" PRIMARY KEY ("MVId")
);

-- CreateTable
CREATE TABLE "tmovkar" (
    "TMId" SERIAL NOT NULL,
    "TMOrganizacionId" TEXT NOT NULL,
    "TDescripcion" VARCHAR(30) NOT NULL,
    "TAbreviatura" VARCHAR(4) NOT NULL,
    "TAfecta" BOOLEAN NOT NULL DEFAULT true,
    "TPedido" BOOLEAN NOT NULL DEFAULT false,
    "TFactura" BOOLEAN NOT NULL DEFAULT false,
    "TProv" BOOLEAN NOT NULL DEFAULT false,
    "TPOrgSecuencia" INTEGER NOT NULL,
    "creadoOModificado" DATE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "usuario" VARCHAR(50) NOT NULL,

    CONSTRAINT "tmovkar_pkey" PRIMARY KEY ("TMId")
);

-- CreateTable
CREATE TABLE "rotado" (
    "RId" SERIAL NOT NULL,
    "ROrganizacionId" TEXT NOT NULL,
    "RInvcaruniId" INTEGER NOT NULL,
    "RKardexId" INTEGER NOT NULL,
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
    "ROrgSecuencia" INTEGER NOT NULL,
    "creadoOModificado" DATE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "usuario" VARCHAR(50) NOT NULL,

    CONSTRAINT "rotado_pkey" PRIMARY KEY ("RId")
);

-- CreateTable
CREATE TABLE "karrev" (
    "RKId" SERIAL NOT NULL,
    "RKKardexId" INTEGER NOT NULL,
    "RKOrganizacionId" TEXT NOT NULL,
    "RKCantidad" DECIMAL(9,2) NOT NULL,
    "RKCaracter" BOOLEAN NOT NULL,
    "RKFecha" DATE NOT NULL,
    "RKOrgSecuencia" INTEGER NOT NULL,
    "creadoOModificado" DATE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "usuario" VARCHAR(50) NOT NULL,

    CONSTRAINT "karrev_pkey" PRIMARY KEY ("RKId")
);

-- CreateTable
CREATE TABLE "MprovedAcum" (
    "MPAId" SERIAL NOT NULL,
    "MPAOrganizacionId" TEXT NOT NULL,
    "MPAProveedorId" INTEGER NOT NULL,
    "MPAMes" SMALLINT NOT NULL,
    "MPAAno" SMALLINT NOT NULL,
    "MPAAcumMes" DECIMAL(9,2) NOT NULL DEFAULT 0,
    "MPAAcumAno" DECIMAL(9,2) NOT NULL DEFAULT 0,
    "MPAOrgSecuencia" INTEGER NOT NULL,
    "creadoOModificado" DATE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "usuario" VARCHAR(50) NOT NULL,

    CONSTRAINT "MprovedAcum_pkey" PRIMARY KEY ("MPAId")
);

-- CreateTable
CREATE TABLE "mproved" (
    "MPId" SERIAL NOT NULL,
    "MPOrganizacionId" TEXT NOT NULL,
    "MPCiudadId" INTEGER NOT NULL,
    "MPNro" VARCHAR(13) NOT NULL,
    "MPDescripcion" VARCHAR(40) NOT NULL,
    "MPResponsable" VARCHAR(30) NOT NULL,
    "MPDireccion" VARCHAR(50) NOT NULL,
    "MPTelefono" TEXT NOT NULL,
    "MPCorreo" TEXT NOT NULL,
    "MPRetencion" VARCHAR(2) NOT NULL,
    "MPFechaCreado" DATE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "MPOrgSecuencia" INTEGER NOT NULL,
    "creadoOModificado" DATE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "usuario" VARCHAR(50) NOT NULL,

    CONSTRAINT "mproved_pkey" PRIMARY KEY ("MPId")
);

-- CreateTable
CREATE TABLE "proved" (
    "PId" SERIAL NOT NULL,
    "POrganizacionId" TEXT NOT NULL,
    "PProveedorId" INTEGER NOT NULL,
    "PInvcaruniId" INTEGER NOT NULL,
    "PCiudadId" INTEGER NOT NULL,
    "PNro" BIGINT NOT NULL,
    "PCostoUltimo" DECIMAL(9,3) NOT NULL,
    "PFecha" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "POrgSecuencia" INTEGER NOT NULL,
    "creadoOModificado" DATE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "usuario" VARCHAR(50) NOT NULL,

    CONSTRAINT "proved_pkey" PRIMARY KEY ("PId")
);

-- CreateTable
CREATE TABLE "paprovee" (
    "PPId" SERIAL NOT NULL,
    "PPOrganizacionId" TEXT NOT NULL,
    "PPProveedorId" INTEGER NOT NULL,
    "PPKardexId" INTEGER NOT NULL,
    "PPNro" INTEGER NOT NULL,
    "PPTipo" VARCHAR(1) NOT NULL,
    "PPCantidadPedida" DECIMAL(5,2) NOT NULL,
    "PPCantidadEntregada" DECIMAL(5,2) NOT NULL,
    "PPValorUnitario" DECIMAL(11,2) NOT NULL,
    "PPAprueba" VARCHAR(1) NOT NULL,
    "PPFechaPedido" DATE NOT NULL,
    "PPFechaUltimaCompra" DATE NOT NULL,
    "PPOrgSecuencia" INTEGER NOT NULL,
    "creadoOModificado" DATE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "usuario" VARCHAR(50) NOT NULL,

    CONSTRAINT "paprovee_pkey" PRIMARY KEY ("PPId")
);

-- CreateTable
CREATE TABLE "pclteu" (
    "PUId" SERIAL NOT NULL,
    "PUOrganizacionId" TEXT NOT NULL,
    "PUInvcaruniId" INTEGER NOT NULL,
    "PUPedidoId" INTEGER NOT NULL,
    "PUNroPedido" INTEGER NOT NULL,
    "PUSecuencia" INTEGER NOT NULL,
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
    "PUOrgSecuencia" INTEGER NOT NULL,
    "creadoOModificado" DATE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "usuario" VARCHAR(50) NOT NULL,

    CONSTRAINT "pclteu_pkey" PRIMARY KEY ("PUId")
);

-- CreateTable
CREATE TABLE "pclteg" (
    "PGCiudadId" INTEGER NOT NULL,
    "PGOrganizacionId" TEXT NOT NULL,
    "PGClienteId" INTEGER NOT NULL,
    "PGVendedorId" INTEGER,
    "PGNro" INTEGER NOT NULL,
    "PGNitCliente" BIGINT NOT NULL,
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
    "PGOrgSecuencia" INTEGER NOT NULL,
    "creadoOModificado" DATE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "usuario" VARCHAR(50) NOT NULL,

    CONSTRAINT "pclteg_pkey" PRIMARY KEY ("PGNro","PGOrganizacionId")
);

-- CreateTable
CREATE TABLE "cltemae" (
    "CId" SERIAL NOT NULL,
    "CCiudadId" INTEGER NOT NULL,
    "COrganizacionId" TEXT NOT NULL,
    "CVendedorVId" INTEGER,
    "CNitCedula" BIGINT NOT NULL,
    "CRazonSocial" VARCHAR(30) NOT NULL,
    "CNombreCliente" TEXT NOT NULL,
    "CDireccion" VARCHAR(30) NOT NULL,
    "CTelefono" DECIMAL(11,0) NOT NULL,
    "CCorreo1" TEXT NOT NULL,
    "CCorreo2" TEXT NOT NULL,
    "CDiasParaVencerFactura" DECIMAL(2,0) NOT NULL,
    "CRecordatorioPostVencido" DECIMAL(2,0) NOT NULL,
    "CFechaIngreso" DATE NOT NULL,
    "CCupoAutorizado" INTEGER NOT NULL DEFAULT 0,
    "CAbonos" INTEGER NOT NULL DEFAULT 0,
    "COrgSecuencia" INTEGER NOT NULL,
    "creadoOModificado" DATE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "usuario" VARCHAR(50) NOT NULL,

    CONSTRAINT "cltemae_pkey" PRIMARY KEY ("CId")
);

-- CreateTable
CREATE TABLE "facturau" (
    "FUId" SERIAL NOT NULL,
    "FUOrganizacionId" TEXT NOT NULL,
    "FUInvcaruniId" INTEGER NOT NULL,
    "FUFacturaId" INTEGER NOT NULL,
    "FUNro" INTEGER NOT NULL,
    "FUCantidad" DECIMAL(6,2) NOT NULL,
    "FUDetalle" DECIMAL(6,2) NOT NULL,
    "FUDescuento" DECIMAL(2,0) NOT NULL,
    "FUImpuesto" DECIMAL(2,0) NOT NULL,
    "FUVrUnitario" DECIMAL(6,2) NOT NULL,
    "creadoOModificado" DATE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "usuario" VARCHAR(50) NOT NULL,

    CONSTRAINT "facturau_pkey" PRIMARY KEY ("FUId")
);

-- CreateTable
CREATE TABLE "facturag" (
    "FGOrganizacionId" TEXT NOT NULL,
    "FGPedidoId" INTEGER,
    "FGVendedorId" INTEGER,
    "FGClienteId" INTEGER NOT NULL,
    "FGNro" INTEGER NOT NULL,
    "FGNitCliente" BIGINT NOT NULL,
    "FGNitCedula" BIGINT NOT NULL,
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
    "FGOrgSecuencia" INTEGER NOT NULL,
    "creadoOModificado" DATE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "usuario" VARCHAR(50) NOT NULL,

    CONSTRAINT "facturag_pkey" PRIMARY KEY ("FGNro","FGOrganizacionId")
);

-- CreateTable
CREATE TABLE "rclteg" (
    "RGId" SERIAL NOT NULL,
    "RGOrganizacionId" TEXT NOT NULL,
    "RGClienteId" INTEGER NOT NULL,
    "RGVendedorId" INTEGER,
    "RGNro" DECIMAL(6,0) NOT NULL,
    "RGNitCliente" BIGINT NOT NULL,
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
    "RGOrgSecuencia" INTEGER NOT NULL,
    "creadoOModificado" DATE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "usuario" VARCHAR(50) NOT NULL,

    CONSTRAINT "rclteg_pkey" PRIMARY KEY ("RGId")
);

-- CreateTable
CREATE TABLE "rclteu" (
    "RUId" SERIAL NOT NULL,
    "RUOrganizacionId" TEXT NOT NULL,
    "RURemisionId" INTEGER NOT NULL,
    "RUNroRemision" DECIMAL(6,0) NOT NULL,
    "RUSecuencia" SMALLINT NOT NULL,
    "RUGrupo" SMALLINT NOT NULL,
    "RUCodigo" INTEGER NOT NULL,
    "RUCantidad" DECIMAL(8,3) NOT NULL,
    "RUVrUnitario" DECIMAL(8,3) NOT NULL,
    "creadoOModificado" DATE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "usuario" VARCHAR(50) NOT NULL,

    CONSTRAINT "rclteu_pkey" PRIMARY KEY ("RUId")
);

-- CreateIndex
CREATE UNIQUE INDEX "lotes_organizacionId_invcaruniId_ciudadId_key" ON "lotes"("organizacionId", "invcaruniId", "ciudadId");

-- CreateIndex
CREATE UNIQUE INDEX "unidades_medida_UMOrganizacionId_UMOrgSecuencia_key" ON "unidades_medida"("UMOrganizacionId", "UMOrgSecuencia");

-- CreateIndex
CREATE UNIQUE INDEX "clases_almacen_CAOrganizacionId_CACodigo_key" ON "clases_almacen"("CAOrganizacionId", "CACodigo");

-- CreateIndex
CREATE INDEX "invcaruni_CKOrganizacionId_CKDescripcion_idx" ON "invcaruni"("CKOrganizacionId", "CKDescripcion");

-- CreateIndex
CREATE INDEX "invcaruni_CKOrganizacionId_CKReferencia_idx" ON "invcaruni"("CKOrganizacionId", "CKReferencia");

-- CreateIndex
CREATE UNIQUE INDEX "invcaruni_CKOrganizacionId_CKGrupoId_CKCodigo_key" ON "invcaruni"("CKOrganizacionId", "CKGrupoId", "CKCodigo");

-- CreateIndex
CREATE UNIQUE INDEX "invcaruni_CKOrganizacionId_CKOrgSecuencia_key" ON "invcaruni"("CKOrganizacionId", "CKOrgSecuencia");

-- CreateIndex
CREATE INDEX "kardex_KOrganizacionId_KExistenciaFin_idx" ON "kardex"("KOrganizacionId", "KExistenciaFin");

-- CreateIndex
CREATE UNIQUE INDEX "kardex_KOrganizacionId_KOrgSecuencia_key" ON "kardex"("KOrganizacionId", "KOrgSecuencia");

-- CreateIndex
CREATE UNIQUE INDEX "kardex_KOrganizacionId_KInvcaruniId_KAlmacenId_key" ON "kardex"("KOrganizacionId", "KInvcaruniId", "KAlmacenId");

-- CreateIndex
CREATE INDEX "kardex_lote_KLOrganizacionId_KLExistenciaFin_idx" ON "kardex_lote"("KLOrganizacionId", "KLExistenciaFin");

-- CreateIndex
CREATE UNIQUE INDEX "kardex_lote_KLOrganizacionId_KLInvcaruniId_KLAlmacenId_KLLo_key" ON "kardex_lote"("KLOrganizacionId", "KLInvcaruniId", "KLAlmacenId", "KLLoteId");

-- CreateIndex
CREATE INDEX "kardex_det_KDOrganizacionId_KDFecha_idx" ON "kardex_det"("KDOrganizacionId", "KDFecha");

-- CreateIndex
CREATE UNIQUE INDEX "kardex_det_KDKardexLoteId_KDFecha_key" ON "kardex_det"("KDKardexLoteId", "KDFecha");

-- CreateIndex
CREATE INDEX "movkar_MVTipoMovimientoId_MVFecha_idx" ON "movkar"("MVTipoMovimientoId", "MVFecha");

-- CreateIndex
CREATE INDEX "movkar_MVTipoMovimientoId_MVNroDocumento_idx" ON "movkar"("MVTipoMovimientoId", "MVNroDocumento");

-- CreateIndex
CREATE UNIQUE INDEX "movkar_MVOrganizacionId_MVOrgSecuencia_key" ON "movkar"("MVOrganizacionId", "MVOrgSecuencia");

-- CreateIndex
CREATE UNIQUE INDEX "tmovkar_TMOrganizacionId_TPOrgSecuencia_key" ON "tmovkar"("TMOrganizacionId", "TPOrgSecuencia");

-- CreateIndex
CREATE UNIQUE INDEX "rotado_ROrganizacionId_ROrgSecuencia_key" ON "rotado"("ROrganizacionId", "ROrgSecuencia");

-- CreateIndex
CREATE UNIQUE INDEX "karrev_RKOrganizacionId_RKOrgSecuencia_key" ON "karrev"("RKOrganizacionId", "RKOrgSecuencia");

-- CreateIndex
CREATE UNIQUE INDEX "MprovedAcum_MPAOrganizacionId_MPAOrgSecuencia_key" ON "MprovedAcum"("MPAOrganizacionId", "MPAOrgSecuencia");

-- CreateIndex
CREATE UNIQUE INDEX "mproved_MPNro_MPOrganizacionId_key" ON "mproved"("MPNro", "MPOrganizacionId");

-- CreateIndex
CREATE UNIQUE INDEX "mproved_MPOrganizacionId_MPOrgSecuencia_key" ON "mproved"("MPOrganizacionId", "MPOrgSecuencia");

-- CreateIndex
CREATE INDEX "proved_PInvcaruniId_PFecha_idx" ON "proved"("PInvcaruniId", "PFecha");

-- CreateIndex
CREATE UNIQUE INDEX "proved_POrganizacionId_POrgSecuencia_key" ON "proved"("POrganizacionId", "POrgSecuencia");

-- CreateIndex
CREATE UNIQUE INDEX "paprovee_PPNro_PPOrganizacionId_key" ON "paprovee"("PPNro", "PPOrganizacionId");

-- CreateIndex
CREATE UNIQUE INDEX "paprovee_PPOrganizacionId_PPOrgSecuencia_key" ON "paprovee"("PPOrganizacionId", "PPOrgSecuencia");

-- CreateIndex
CREATE UNIQUE INDEX "pclteu_PUOrganizacionId_PUOrgSecuencia_key" ON "pclteu"("PUOrganizacionId", "PUOrgSecuencia");

-- CreateIndex
CREATE INDEX "pclteg_PGNitCliente_idx" ON "pclteg"("PGNitCliente");

-- CreateIndex
CREATE INDEX "pclteg_PGPago_idx" ON "pclteg"("PGPago");

-- CreateIndex
CREATE INDEX "pclteg_PGFechaEntrega_idx" ON "pclteg"("PGFechaEntrega");

-- CreateIndex
CREATE UNIQUE INDEX "pclteg_PGOrganizacionId_PGOrgSecuencia_key" ON "pclteg"("PGOrganizacionId", "PGOrgSecuencia");

-- CreateIndex
CREATE INDEX "cltemae_CRazonSocial_idx" ON "cltemae"("CRazonSocial");

-- CreateIndex
CREATE UNIQUE INDEX "cltemae_CNitCedula_COrganizacionId_key" ON "cltemae"("CNitCedula", "COrganizacionId");

-- CreateIndex
CREATE UNIQUE INDEX "cltemae_COrganizacionId_COrgSecuencia_key" ON "cltemae"("COrganizacionId", "COrgSecuencia");

-- CreateIndex
CREATE INDEX "facturag_FGNitCliente_idx" ON "facturag"("FGNitCliente");

-- CreateIndex
CREATE INDEX "facturag_FGPago_idx" ON "facturag"("FGPago");

-- CreateIndex
CREATE UNIQUE INDEX "facturag_FGOrganizacionId_FGOrgSecuencia_key" ON "facturag"("FGOrganizacionId", "FGOrgSecuencia");

-- CreateIndex
CREATE INDEX "rclteg_RGNitCliente_idx" ON "rclteg"("RGNitCliente");

-- CreateIndex
CREATE INDEX "rclteg_RGPago_idx" ON "rclteg"("RGPago");

-- CreateIndex
CREATE INDEX "rclteg_RGFechaEntrega_idx" ON "rclteg"("RGFechaEntrega");

-- CreateIndex
CREATE UNIQUE INDEX "rclteg_RGOrganizacionId_RGOrgSecuencia_key" ON "rclteg"("RGOrganizacionId", "RGOrgSecuencia");

-- CreateIndex
CREATE INDEX "rclteu_RUGrupo_RUCodigo_RUNroRemision_idx" ON "rclteu"("RUGrupo", "RUCodigo", "RUNroRemision");

-- CreateIndex
CREATE UNIQUE INDEX "rclteu_RUNroRemision_RUSecuencia_key" ON "rclteu"("RUNroRemision", "RUSecuencia");

-- CreateIndex
CREATE UNIQUE INDEX "almacenes_ALOrganizacionId_ALOrgSecuencia_key" ON "almacenes"("ALOrganizacionId", "ALOrgSecuencia");

-- CreateIndex
CREATE UNIQUE INDEX "grupos_GNro_GOrganizacionId_key" ON "grupos"("GNro", "GOrganizacionId");

-- CreateIndex
CREATE UNIQUE INDEX "grupos_GOrganizacionId_GOrgSecuencia_key" ON "grupos"("GOrganizacionId", "GOrgSecuencia");

-- CreateIndex
CREATE UNIQUE INDEX "pedidos_sucursal_PSOrganizacionId_PSOrgSecuencia_key" ON "pedidos_sucursal"("PSOrganizacionId", "PSOrgSecuencia");

-- CreateIndex
CREATE UNIQUE INDEX "vendedores_VOrganizacionId_VOrgSecuencia_key" ON "vendedores"("VOrganizacionId", "VOrgSecuencia");

-- AddForeignKey
ALTER TABLE "lotes" ADD CONSTRAINT "lotes_organizacionId_fkey" FOREIGN KEY ("organizacionId") REFERENCES "organizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lotes" ADD CONSTRAINT "lotes_invcaruniId_fkey" FOREIGN KEY ("invcaruniId") REFERENCES "invcaruni"("CKId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lotes" ADD CONSTRAINT "lotes_ciudadId_fkey" FOREIGN KEY ("ciudadId") REFERENCES "ciudades"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "unidades_medida" ADD CONSTRAINT "unidades_medida_UMOrganizacionId_fkey" FOREIGN KEY ("UMOrganizacionId") REFERENCES "organizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "clases_almacen" ADD CONSTRAINT "clases_almacen_CAOrganizacionId_fkey" FOREIGN KEY ("CAOrganizacionId") REFERENCES "organizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "almacenes" ADD CONSTRAINT "almacenes_ALOrganizacionId_fkey" FOREIGN KEY ("ALOrganizacionId") REFERENCES "organizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "almacenes" ADD CONSTRAINT "almacenes_ALCiudadId_fkey" FOREIGN KEY ("ALCiudadId") REFERENCES "ciudades"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "almacenes" ADD CONSTRAINT "almacenes_ALClaseId_fkey" FOREIGN KEY ("ALClaseId") REFERENCES "clases_almacen"("CAId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pedidos_sucursal" ADD CONSTRAINT "pedidos_sucursal_PSAlmacenId_fkey" FOREIGN KEY ("PSAlmacenId") REFERENCES "almacenes"("ALId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pedidos_sucursal" ADD CONSTRAINT "pedidos_sucursal_PSInvcaruniId_fkey" FOREIGN KEY ("PSInvcaruniId") REFERENCES "invcaruni"("CKId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pedidos_sucursal" ADD CONSTRAINT "pedidos_sucursal_PSOrganizacionId_fkey" FOREIGN KEY ("PSOrganizacionId") REFERENCES "organizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "invcaruni" ADD CONSTRAINT "invcaruni_CKOrganizacionId_fkey" FOREIGN KEY ("CKOrganizacionId") REFERENCES "organizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "invcaruni" ADD CONSTRAINT "invcaruni_CKGrupoId_fkey" FOREIGN KEY ("CKGrupoId") REFERENCES "grupos"("GId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "invcaruni" ADD CONSTRAINT "invcaruni_CKUnidadMedidaId_fkey" FOREIGN KEY ("CKUnidadMedidaId") REFERENCES "unidades_medida"("UMId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "grupos" ADD CONSTRAINT "grupos_GOrganizacionId_fkey" FOREIGN KEY ("GOrganizacionId") REFERENCES "organizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "kardex" ADD CONSTRAINT "kardex_KInvcaruniId_fkey" FOREIGN KEY ("KInvcaruniId") REFERENCES "invcaruni"("CKId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "kardex" ADD CONSTRAINT "kardex_KOrganizacionId_fkey" FOREIGN KEY ("KOrganizacionId") REFERENCES "organizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "kardex" ADD CONSTRAINT "kardex_KAlmacenId_fkey" FOREIGN KEY ("KAlmacenId") REFERENCES "almacenes"("ALId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "kardex_lote" ADD CONSTRAINT "kardex_lote_KLInvcaruniId_fkey" FOREIGN KEY ("KLInvcaruniId") REFERENCES "invcaruni"("CKId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "kardex_lote" ADD CONSTRAINT "kardex_lote_KLOrganizacionId_fkey" FOREIGN KEY ("KLOrganizacionId") REFERENCES "organizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "kardex_lote" ADD CONSTRAINT "kardex_lote_KLAlmacenId_fkey" FOREIGN KEY ("KLAlmacenId") REFERENCES "almacenes"("ALId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "kardex_lote" ADD CONSTRAINT "kardex_lote_KLLoteId_fkey" FOREIGN KEY ("KLLoteId") REFERENCES "lotes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "kardex_lote" ADD CONSTRAINT "kardex_lote_KLKardexId_fkey" FOREIGN KEY ("KLKardexId") REFERENCES "kardex"("KId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "kardex_det" ADD CONSTRAINT "kardex_det_KDOrganizacionId_fkey" FOREIGN KEY ("KDOrganizacionId") REFERENCES "organizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "kardex_det" ADD CONSTRAINT "kardex_det_KDInvcaruniId_fkey" FOREIGN KEY ("KDInvcaruniId") REFERENCES "invcaruni"("CKId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "kardex_det" ADD CONSTRAINT "kardex_det_KDAlmacenId_fkey" FOREIGN KEY ("KDAlmacenId") REFERENCES "almacenes"("ALId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "kardex_det" ADD CONSTRAINT "kardex_det_KDKardexLoteId_fkey" FOREIGN KEY ("KDKardexLoteId") REFERENCES "kardex_lote"("KLId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "movkar" ADD CONSTRAINT "movkar_MVKardexDetId_fkey" FOREIGN KEY ("MVKardexDetId") REFERENCES "kardex_det"("KDId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "movkar" ADD CONSTRAINT "movkar_MVTipoMovimientoId_fkey" FOREIGN KEY ("MVTipoMovimientoId") REFERENCES "tmovkar"("TMId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "movkar" ADD CONSTRAINT "movkar_MVOrganizacionId_fkey" FOREIGN KEY ("MVOrganizacionId") REFERENCES "organizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "movkar" ADD CONSTRAINT "movkar_MVProveedorId_fkey" FOREIGN KEY ("MVProveedorId") REFERENCES "mproved"("MPId") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "movkar" ADD CONSTRAINT "movkar_MVClienteId_fkey" FOREIGN KEY ("MVClienteId") REFERENCES "cltemae"("CId") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "movkar" ADD CONSTRAINT "movkar_MVLoteId_fkey" FOREIGN KEY ("MVLoteId") REFERENCES "lotes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "movkar" ADD CONSTRAINT "movkar_MVAlmacenId_fkey" FOREIGN KEY ("MVAlmacenId") REFERENCES "almacenes"("ALId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "movkar" ADD CONSTRAINT "movkar_MVInvcaruniId_fkey" FOREIGN KEY ("MVInvcaruniId") REFERENCES "invcaruni"("CKId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tmovkar" ADD CONSTRAINT "tmovkar_TMOrganizacionId_fkey" FOREIGN KEY ("TMOrganizacionId") REFERENCES "organizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "rotado" ADD CONSTRAINT "rotado_ROrganizacionId_fkey" FOREIGN KEY ("ROrganizacionId") REFERENCES "organizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "rotado" ADD CONSTRAINT "rotado_RKardexId_fkey" FOREIGN KEY ("RKardexId") REFERENCES "kardex"("KId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "karrev" ADD CONSTRAINT "karrev_RKKardexId_fkey" FOREIGN KEY ("RKKardexId") REFERENCES "kardex"("KId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "karrev" ADD CONSTRAINT "karrev_RKOrganizacionId_fkey" FOREIGN KEY ("RKOrganizacionId") REFERENCES "organizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MprovedAcum" ADD CONSTRAINT "MprovedAcum_MPAOrganizacionId_fkey" FOREIGN KEY ("MPAOrganizacionId") REFERENCES "organizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MprovedAcum" ADD CONSTRAINT "MprovedAcum_MPAProveedorId_fkey" FOREIGN KEY ("MPAProveedorId") REFERENCES "mproved"("MPId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "mproved" ADD CONSTRAINT "mproved_MPCiudadId_fkey" FOREIGN KEY ("MPCiudadId") REFERENCES "ciudades"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "mproved" ADD CONSTRAINT "mproved_MPOrganizacionId_fkey" FOREIGN KEY ("MPOrganizacionId") REFERENCES "organizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "proved" ADD CONSTRAINT "proved_POrganizacionId_fkey" FOREIGN KEY ("POrganizacionId") REFERENCES "organizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "proved" ADD CONSTRAINT "proved_PCiudadId_fkey" FOREIGN KEY ("PCiudadId") REFERENCES "ciudades"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "proved" ADD CONSTRAINT "proved_PInvcaruniId_fkey" FOREIGN KEY ("PInvcaruniId") REFERENCES "invcaruni"("CKId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "proved" ADD CONSTRAINT "proved_PProveedorId_fkey" FOREIGN KEY ("PProveedorId") REFERENCES "mproved"("MPId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "paprovee" ADD CONSTRAINT "paprovee_PPOrganizacionId_fkey" FOREIGN KEY ("PPOrganizacionId") REFERENCES "organizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "paprovee" ADD CONSTRAINT "paprovee_PPKardexId_fkey" FOREIGN KEY ("PPKardexId") REFERENCES "kardex"("KId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "paprovee" ADD CONSTRAINT "paprovee_PPProveedorId_fkey" FOREIGN KEY ("PPProveedorId") REFERENCES "mproved"("MPId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pclteu" ADD CONSTRAINT "pclteu_PUOrganizacionId_fkey" FOREIGN KEY ("PUOrganizacionId") REFERENCES "organizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pclteu" ADD CONSTRAINT "pclteu_PUNroPedido_PUOrganizacionId_fkey" FOREIGN KEY ("PUNroPedido", "PUOrganizacionId") REFERENCES "pclteg"("PGNro", "PGOrganizacionId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pclteu" ADD CONSTRAINT "pclteu_PUInvcaruniId_fkey" FOREIGN KEY ("PUInvcaruniId") REFERENCES "invcaruni"("CKId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pclteg" ADD CONSTRAINT "pclteg_PGCiudadId_fkey" FOREIGN KEY ("PGCiudadId") REFERENCES "ciudades"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pclteg" ADD CONSTRAINT "pclteg_PGClienteId_fkey" FOREIGN KEY ("PGClienteId") REFERENCES "cltemae"("CId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pclteg" ADD CONSTRAINT "pclteg_PGOrganizacionId_fkey" FOREIGN KEY ("PGOrganizacionId") REFERENCES "organizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pclteg" ADD CONSTRAINT "pclteg_PGVendedorId_fkey" FOREIGN KEY ("PGVendedorId") REFERENCES "vendedores"("VId") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cltemae" ADD CONSTRAINT "cltemae_CCiudadId_fkey" FOREIGN KEY ("CCiudadId") REFERENCES "ciudades"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cltemae" ADD CONSTRAINT "cltemae_COrganizacionId_fkey" FOREIGN KEY ("COrganizacionId") REFERENCES "organizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cltemae" ADD CONSTRAINT "cltemae_CVendedorVId_fkey" FOREIGN KEY ("CVendedorVId") REFERENCES "vendedores"("VId") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "facturau" ADD CONSTRAINT "facturau_FUOrganizacionId_fkey" FOREIGN KEY ("FUOrganizacionId") REFERENCES "organizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "facturau" ADD CONSTRAINT "facturau_FUNro_FUOrganizacionId_fkey" FOREIGN KEY ("FUNro", "FUOrganizacionId") REFERENCES "facturag"("FGNro", "FGOrganizacionId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "facturau" ADD CONSTRAINT "facturau_FUInvcaruniId_fkey" FOREIGN KEY ("FUInvcaruniId") REFERENCES "invcaruni"("CKId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "facturag" ADD CONSTRAINT "facturag_FGOrganizacionId_fkey" FOREIGN KEY ("FGOrganizacionId") REFERENCES "organizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "facturag" ADD CONSTRAINT "facturag_FGClienteId_fkey" FOREIGN KEY ("FGClienteId") REFERENCES "cltemae"("CId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "facturag" ADD CONSTRAINT "facturag_FGVendedorId_fkey" FOREIGN KEY ("FGVendedorId") REFERENCES "vendedores"("VId") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "rclteg" ADD CONSTRAINT "rclteg_RGOrganizacionId_fkey" FOREIGN KEY ("RGOrganizacionId") REFERENCES "organizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "rclteg" ADD CONSTRAINT "rclteg_RGClienteId_fkey" FOREIGN KEY ("RGClienteId") REFERENCES "cltemae"("CId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "rclteg" ADD CONSTRAINT "rclteg_RGVendedorId_fkey" FOREIGN KEY ("RGVendedorId") REFERENCES "vendedores"("VId") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "rclteu" ADD CONSTRAINT "rclteu_RUOrganizacionId_fkey" FOREIGN KEY ("RUOrganizacionId") REFERENCES "organizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "rclteu" ADD CONSTRAINT "rclteu_RURemisionId_fkey" FOREIGN KEY ("RURemisionId") REFERENCES "rclteg"("RGId") ON DELETE RESTRICT ON UPDATE CASCADE;

/**
 * Restore kardex, kardex_lote, kardex_det, movkar, dispatch_order_g and
 * dispatch_order_u tables from the prod_backup.dump snapshot taken on 2026-06-01.
 *
 * Usage:
 *   pnpm exec tsx src/scripts/restore-kardex-from-backup.ts [--dry-run]
 *
 * Env:
 *   DATABASE_URL — required
 *
 * What it does:
 *   1. Deletes all rows in child-first order
 *      (movkar → kardex_det → kardex_lote → kardex, dispatch_order_u → dispatch_order_g)
 *   2. Re-inserts every row with the exact IDs from the backup
 *   3. Resets the six sequences to their backup values
 *   All inside a single transaction — rolls back entirely on any error.
 */
import "dotenv/config";
import { prisma } from "../core/db.js";
import { Decimal } from "@prisma/client/runtime/client";
import { EstadoDispatchOrder, ModoSalida } from "../generated/prisma/client.js";

const DRY_RUN = process.argv.includes("--dry-run");

// ---------------------------------------------------------------------------
// Backup data
// ---------------------------------------------------------------------------

const KARDEX = [
  {
    KId: 6, KInvcaruniId: 14, KOrganizationId: "1212", KAlmacenId: 7,
    KExistenciaInicial: new Decimal("0.00"), KEntradas: new Decimal("2800.00"), KValorEntradas: new Decimal("84700.00"),
    KSalidas: new Decimal("0.00"), KValorSalidas: new Decimal("0.00"), KExistenciaFin: new Decimal("2800.00"),
    KCostoUltimo: new Decimal("31.50"), KCostoPromedio: new Decimal("30.25"),
    KLValorCostoUltimo: new Decimal("88200.00"), KLValorCostoPromedio: new Decimal("84700.00"),
    KFechaUltimoConteo: new Date("2026-05-19"), KUltimoConteo: new Decimal("0.00"),
    KMes: 5, KAno: 26, KExistenciaMin: 0, KExistenciaMax: 0, KTiempoReposicion: 0,
    KNroTarjeta: "000001", KUltimoDetalle: "INICIAL", KOrgSecuencia: 1,
    creadoOModificado: new Date("2026-05-19T21:51:35.595Z"), usuario: "nikofoque@gmail.com",
  },
  {
    KId: 7, KInvcaruniId: 15, KOrganizationId: "1212", KAlmacenId: 7,
    KExistenciaInicial: new Decimal("0.00"), KEntradas: new Decimal("1134.00"), KValorEntradas: new Decimal("23490.00"),
    KSalidas: new Decimal("54.00"), KValorSalidas: new Decimal("1118.34"), KExistenciaFin: new Decimal("1080.00"),
    KCostoUltimo: new Decimal("17.00"), KCostoPromedio: new Decimal("20.71"),
    KLValorCostoUltimo: new Decimal("18360.00"), KLValorCostoPromedio: new Decimal("22366.80"),
    KFechaUltimoConteo: new Date("2026-05-19"), KUltimoConteo: new Decimal("0.00"),
    KMes: 5, KAno: 26, KExistenciaMin: 0, KExistenciaMax: 0, KTiempoReposicion: 0,
    KNroTarjeta: "000001", KUltimoDetalle: "INICIAL", KOrgSecuencia: 2,
    creadoOModificado: new Date("2026-05-19T21:55:41.907Z"), usuario: "nikofoque@gmail.com",
  },
  {
    KId: 8, KInvcaruniId: 16, KOrganizationId: "1212", KAlmacenId: 7,
    KExistenciaInicial: new Decimal("0.00"), KEntradas: new Decimal("200.00"), KValorEntradas: new Decimal("6200.00"),
    KSalidas: new Decimal("0.00"), KValorSalidas: new Decimal("0.00"), KExistenciaFin: new Decimal("200.00"),
    KCostoUltimo: new Decimal("31.00"), KCostoPromedio: new Decimal("31.00"),
    KLValorCostoUltimo: new Decimal("6200.00"), KLValorCostoPromedio: new Decimal("6200.00"),
    KFechaUltimoConteo: new Date("2026-05-19"), KUltimoConteo: new Decimal("0.00"),
    KMes: 5, KAno: 26, KExistenciaMin: 0, KExistenciaMax: 0, KTiempoReposicion: 0,
    KNroTarjeta: "000001", KUltimoDetalle: "INICIAL", KOrgSecuencia: 3,
    creadoOModificado: new Date("2026-05-19T22:00:21.935Z"), usuario: "nikofoque@gmail.com",
  },
  {
    KId: 9, KInvcaruniId: 17, KOrganizationId: "1212", KAlmacenId: 7,
    KExistenciaInicial: new Decimal("0.00"), KEntradas: new Decimal("880.00"), KValorEntradas: new Decimal("20680.00"),
    KSalidas: new Decimal("140.00"), KValorSalidas: new Decimal("3290.00"), KExistenciaFin: new Decimal("740.00"),
    KCostoUltimo: new Decimal("23.50"), KCostoPromedio: new Decimal("23.50"),
    KLValorCostoUltimo: new Decimal("17390.00"), KLValorCostoPromedio: new Decimal("17390.00"),
    KFechaUltimoConteo: new Date("2026-05-20"), KUltimoConteo: new Decimal("0.00"),
    KMes: 5, KAno: 26, KExistenciaMin: 0, KExistenciaMax: 0, KTiempoReposicion: 0,
    KNroTarjeta: "000001", KUltimoDetalle: "INICIAL", KOrgSecuencia: 4,
    creadoOModificado: new Date("2026-05-20T17:27:45.776Z"), usuario: "nikofoque@gmail.com",
  },
  {
    KId: 10, KInvcaruniId: 18, KOrganizationId: "1212", KAlmacenId: 7,
    KExistenciaInicial: new Decimal("0.00"), KEntradas: new Decimal("800.00"), KValorEntradas: new Decimal("20800.00"),
    KSalidas: new Decimal("80.00"), KValorSalidas: new Decimal("2080.00"), KExistenciaFin: new Decimal("720.00"),
    KCostoUltimo: new Decimal("26.00"), KCostoPromedio: new Decimal("26.00"),
    KLValorCostoUltimo: new Decimal("18720.00"), KLValorCostoPromedio: new Decimal("18720.00"),
    KFechaUltimoConteo: new Date("2026-05-20"), KUltimoConteo: new Decimal("0.00"),
    KMes: 5, KAno: 26, KExistenciaMin: 0, KExistenciaMax: 0, KTiempoReposicion: 0,
    KNroTarjeta: "000001", KUltimoDetalle: "INICIAL", KOrgSecuencia: 5,
    creadoOModificado: new Date("2026-05-20T17:27:45.875Z"), usuario: "nikofoque@gmail.com",
  },
  {
    KId: 11, KInvcaruniId: 19, KOrganizationId: "1212", KAlmacenId: 7,
    KExistenciaInicial: new Decimal("0.00"), KEntradas: new Decimal("400.00"), KValorEntradas: new Decimal("10400.00"),
    KSalidas: new Decimal("320.00"), KValorSalidas: new Decimal("8320.00"), KExistenciaFin: new Decimal("80.00"),
    KCostoUltimo: new Decimal("26.00"), KCostoPromedio: new Decimal("26.00"),
    KLValorCostoUltimo: new Decimal("2080.00"), KLValorCostoPromedio: new Decimal("2080.00"),
    KFechaUltimoConteo: new Date("2026-05-20"), KUltimoConteo: new Decimal("0.00"),
    KMes: 5, KAno: 26, KExistenciaMin: 0, KExistenciaMax: 0, KTiempoReposicion: 0,
    KNroTarjeta: "000001", KUltimoDetalle: "INICIAL", KOrgSecuencia: 6,
    creadoOModificado: new Date("2026-05-20T17:27:45.935Z"), usuario: "nikofoque@gmail.com",
  },
];

const KARDEX_LOTE = [
  {
    KLId: 12, KLKardexId: 6, KLCiudadId: 133648, KLOrganizationId: "1212", KLInvcaruniId: 14, KAlmacenId: 7,
    KLLote: "1227", KLNroDocumento: "287",
    KLExistenciaInicial: new Decimal("0.00"), KLEntradas: new Decimal("1400.00"), KLValorEntradas: new Decimal("40600.00"),
    KLSalidas: new Decimal("0.00"), KLValorSalidas: new Decimal("0.00"), KLExistenciaFin: new Decimal("1400.00"),
    KLCostoUltimo: new Decimal("29.00"), KLCostoPromedio: new Decimal("29.00"),
    KLValorCostoUltimo: new Decimal("40600.00"), KLValorCostoPromedio: new Decimal("40600.00"),
    KLFechaUltimaEntrada: new Date("2026-05-01T05:00:00Z"), KLFechaUltimoConteo: null, KLUltimoConteo: new Decimal("0.00"),
    KLMes: 5, KLAno: 26, creadoOModificado: new Date("2026-05-19T21:51:35.608Z"), usuario: "nikofoque@gmail.com",
  },
  {
    KLId: 13, KLKardexId: 6, KLCiudadId: 133648, KLOrganizationId: "1212", KLInvcaruniId: 14, KAlmacenId: 7,
    KLLote: "1237", KLNroDocumento: "288",
    KLExistenciaInicial: new Decimal("0.00"), KLEntradas: new Decimal("1400.00"), KLValorEntradas: new Decimal("44100.00"),
    KLSalidas: new Decimal("0.00"), KLValorSalidas: new Decimal("0.00"), KLExistenciaFin: new Decimal("1400.00"),
    KLCostoUltimo: new Decimal("31.50"), KLCostoPromedio: new Decimal("30.25"),
    KLValorCostoUltimo: new Decimal("44100.00"), KLValorCostoPromedio: new Decimal("42350.00"),
    KLFechaUltimaEntrada: new Date("2026-05-08T05:00:00Z"), KLFechaUltimoConteo: null, KLUltimoConteo: new Decimal("0.00"),
    KLMes: 5, KLAno: 26, creadoOModificado: new Date("2026-05-19T21:53:30.976Z"), usuario: "nikofoque@gmail.com",
  },
  {
    KLId: 14, KLKardexId: 7, KLCiudadId: 133648, KLOrganizationId: "1212", KLInvcaruniId: 15, KAlmacenId: 7,
    KLLote: "1235", KLNroDocumento: "5195",
    KLExistenciaInicial: new Decimal("0.00"), KLEntradas: new Decimal("864.00"), KLValorEntradas: new Decimal("18144.00"),
    KLSalidas: new Decimal("0.00"), KLValorSalidas: new Decimal("0.00"), KLExistenciaFin: new Decimal("864.00"),
    KLCostoUltimo: new Decimal("21.00"), KLCostoPromedio: new Decimal("21.00"),
    KLValorCostoUltimo: new Decimal("18144.00"), KLValorCostoPromedio: new Decimal("18144.00"),
    KLFechaUltimaEntrada: new Date("2026-05-08T05:00:00Z"), KLFechaUltimoConteo: null, KLUltimoConteo: new Decimal("0.00"),
    KLMes: 5, KLAno: 26, creadoOModificado: new Date("2026-05-19T21:55:41.922Z"), usuario: "nikofoque@gmail.com",
  },
  {
    KLId: 15, KLKardexId: 7, KLCiudadId: 133648, KLOrganizationId: "1212", KLInvcaruniId: 15, KAlmacenId: 7,
    KLLote: "1232", KLNroDocumento: "5186",
    KLExistenciaInicial: new Decimal("0.00"), KLEntradas: new Decimal("54.00"), KLValorEntradas: new Decimal("1134.00"),
    KLSalidas: new Decimal("0.00"), KLValorSalidas: new Decimal("0.00"), KLExistenciaFin: new Decimal("54.00"),
    KLCostoUltimo: new Decimal("21.00"), KLCostoPromedio: new Decimal("21.00"),
    KLValorCostoUltimo: new Decimal("1134.00"), KLValorCostoPromedio: new Decimal("1134.00"),
    KLFechaUltimaEntrada: new Date("2026-05-06T05:00:00Z"), KLFechaUltimoConteo: null, KLUltimoConteo: new Decimal("0.00"),
    KLMes: 5, KLAno: 26, creadoOModificado: new Date("2026-05-19T21:56:30.294Z"), usuario: "nikofoque@gmail.com",
  },
  {
    KLId: 16, KLKardexId: 7, KLCiudadId: 133648, KLOrganizationId: "1212", KLInvcaruniId: 15, KAlmacenId: 7,
    KLLote: "1240", KLNroDocumento: "5227",
    KLExistenciaInicial: new Decimal("0.00"), KLEntradas: new Decimal("54.00"), KLValorEntradas: new Decimal("1134.00"),
    KLSalidas: new Decimal("0.00"), KLValorSalidas: new Decimal("0.00"), KLExistenciaFin: new Decimal("54.00"),
    KLCostoUltimo: new Decimal("21.00"), KLCostoPromedio: new Decimal("21.00"),
    KLValorCostoUltimo: new Decimal("1134.00"), KLValorCostoPromedio: new Decimal("1134.00"),
    KLFechaUltimaEntrada: new Date("2026-05-13T05:00:00Z"), KLFechaUltimoConteo: null, KLUltimoConteo: new Decimal("0.00"),
    KLMes: 5, KLAno: 26, creadoOModificado: new Date("2026-05-19T21:57:54.308Z"), usuario: "nikofoque@gmail.com",
  },
  {
    KLId: 17, KLKardexId: 8, KLCiudadId: 133648, KLOrganizationId: "1212", KLInvcaruniId: 16, KAlmacenId: 7,
    KLLote: "1231", KLNroDocumento: "55911",
    KLExistenciaInicial: new Decimal("0.00"), KLEntradas: new Decimal("100.00"), KLValorEntradas: new Decimal("3100.00"),
    KLSalidas: new Decimal("0.00"), KLValorSalidas: new Decimal("0.00"), KLExistenciaFin: new Decimal("100.00"),
    KLCostoUltimo: new Decimal("31.00"), KLCostoPromedio: new Decimal("31.00"),
    KLValorCostoUltimo: new Decimal("3100.00"), KLValorCostoPromedio: new Decimal("3100.00"),
    KLFechaUltimaEntrada: new Date("2026-05-13T05:00:00Z"), KLFechaUltimoConteo: null, KLUltimoConteo: new Decimal("0.00"),
    KLMes: 5, KLAno: 26, creadoOModificado: new Date("2026-05-19T22:00:21.980Z"), usuario: "nikofoque@gmail.com",
  },
  {
    KLId: 18, KLKardexId: 8, KLCiudadId: 133648, KLOrganizationId: "1212", KLInvcaruniId: 16, KAlmacenId: 7,
    KLLote: "1233", KLNroDocumento: "55933",
    KLExistenciaInicial: new Decimal("0.00"), KLEntradas: new Decimal("100.00"), KLValorEntradas: new Decimal("3100.00"),
    KLSalidas: new Decimal("0.00"), KLValorSalidas: new Decimal("0.00"), KLExistenciaFin: new Decimal("100.00"),
    KLCostoUltimo: new Decimal("31.00"), KLCostoPromedio: new Decimal("31.00"),
    KLValorCostoUltimo: new Decimal("3100.00"), KLValorCostoPromedio: new Decimal("3100.00"),
    KLFechaUltimaEntrada: new Date("2026-05-06T05:00:00Z"), KLFechaUltimoConteo: null, KLUltimoConteo: new Decimal("0.00"),
    KLMes: 5, KLAno: 26, creadoOModificado: new Date("2026-05-19T22:01:16.031Z"), usuario: "nikofoque@gmail.com",
  },
  {
    KLId: 19, KLKardexId: 7, KLCiudadId: 133648, KLOrganizationId: "1212", KLInvcaruniId: 15, KAlmacenId: 7,
    KLLote: "1229", KLNroDocumento: "377095",
    KLExistenciaInicial: new Decimal("0.00"), KLEntradas: new Decimal("162.00"), KLValorEntradas: new Decimal("3078.00"),
    KLSalidas: new Decimal("54.00"), KLValorSalidas: new Decimal("1118.34"), KLExistenciaFin: new Decimal("108.00"),
    KLCostoUltimo: new Decimal("17.00"), KLCostoPromedio: new Decimal("20.71"),
    KLValorCostoUltimo: new Decimal("1836.00"), KLValorCostoPromedio: new Decimal("2236.68"),
    KLFechaUltimaEntrada: new Date("2026-05-04T05:00:00Z"), KLFechaUltimoConteo: null, KLUltimoConteo: new Decimal("0.00"),
    KLMes: 5, KLAno: 26, creadoOModificado: new Date("2026-05-19T22:06:09.989Z"), usuario: "nikofoque@gmail.com",
  },
  {
    KLId: 20, KLKardexId: 9, KLCiudadId: 133648, KLOrganizationId: "1212", KLInvcaruniId: 17, KAlmacenId: 7,
    KLLote: "1228", KLNroDocumento: "2751",
    KLExistenciaInicial: new Decimal("0.00"), KLEntradas: new Decimal("880.00"), KLValorEntradas: new Decimal("20680.00"),
    KLSalidas: new Decimal("140.00"), KLValorSalidas: new Decimal("3290.00"), KLExistenciaFin: new Decimal("740.00"),
    KLCostoUltimo: new Decimal("23.50"), KLCostoPromedio: new Decimal("23.50"),
    KLValorCostoUltimo: new Decimal("17390.00"), KLValorCostoPromedio: new Decimal("17390.00"),
    KLFechaUltimaEntrada: new Date("2026-05-01T05:00:00Z"), KLFechaUltimoConteo: null, KLUltimoConteo: new Decimal("0.00"),
    KLMes: 5, KLAno: 26, creadoOModificado: new Date("2026-05-20T17:27:45.790Z"), usuario: "nikofoque@gmail.com",
  },
  {
    KLId: 21, KLKardexId: 10, KLCiudadId: 133648, KLOrganizationId: "1212", KLInvcaruniId: 18, KAlmacenId: 7,
    KLLote: "1228", KLNroDocumento: "2751",
    KLExistenciaInicial: new Decimal("0.00"), KLEntradas: new Decimal("800.00"), KLValorEntradas: new Decimal("20800.00"),
    KLSalidas: new Decimal("80.00"), KLValorSalidas: new Decimal("2080.00"), KLExistenciaFin: new Decimal("720.00"),
    KLCostoUltimo: new Decimal("26.00"), KLCostoPromedio: new Decimal("26.00"),
    KLValorCostoUltimo: new Decimal("18720.00"), KLValorCostoPromedio: new Decimal("18720.00"),
    KLFechaUltimaEntrada: new Date("2026-05-01T05:00:00Z"), KLFechaUltimoConteo: null, KLUltimoConteo: new Decimal("0.00"),
    KLMes: 5, KLAno: 26, creadoOModificado: new Date("2026-05-20T17:27:45.884Z"), usuario: "nikofoque@gmail.com",
  },
  {
    KLId: 22, KLKardexId: 11, KLCiudadId: 133648, KLOrganizationId: "1212", KLInvcaruniId: 19, KAlmacenId: 7,
    KLLote: "1228", KLNroDocumento: "2751",
    KLExistenciaInicial: new Decimal("0.00"), KLEntradas: new Decimal("400.00"), KLValorEntradas: new Decimal("10400.00"),
    KLSalidas: new Decimal("320.00"), KLValorSalidas: new Decimal("8320.00"), KLExistenciaFin: new Decimal("80.00"),
    KLCostoUltimo: new Decimal("26.00"), KLCostoPromedio: new Decimal("26.00"),
    KLValorCostoUltimo: new Decimal("2080.00"), KLValorCostoPromedio: new Decimal("2080.00"),
    KLFechaUltimaEntrada: new Date("2026-05-01T05:00:00Z"), KLFechaUltimoConteo: null, KLUltimoConteo: new Decimal("0.00"),
    KLMes: 5, KLAno: 26, creadoOModificado: new Date("2026-05-20T17:27:45.945Z"), usuario: "nikofoque@gmail.com",
  },
];

const KARDEX_DET = [
  {
    KDId: 12, KDKardexLoteId: 12, KDOrganizationId: "1212", KDAlmacenId: 7, KDInvcaruniId: 14, KDCiudadId: 133648, KDLote: "1227",
    KDFecha: new Date("2026-05-01"),
    KDExistenciaInicial: new Decimal("0.00"), KDEntradas: new Decimal("1400.00"), KDValorEntradas: new Decimal("40600.00"),
    KDSalidas: new Decimal("0.00"), KDValorSalidas: new Decimal("0.00"), KDExistenciaFin: new Decimal("1400.00"),
    KDCostoUltimo: new Decimal("29.00"), KDCostoPromedio: new Decimal("29.00"),
    KDMes: 5, KDAno: 26, creadoOModificado: new Date("2026-05-19T21:51:35.619Z"), usuario: "nikofoque@gmail.com",
  },
  {
    KDId: 13, KDKardexLoteId: 13, KDOrganizationId: "1212", KDAlmacenId: 7, KDInvcaruniId: 14, KDCiudadId: 133648, KDLote: "1237",
    KDFecha: new Date("2026-05-08"),
    KDExistenciaInicial: new Decimal("0.00"), KDEntradas: new Decimal("1400.00"), KDValorEntradas: new Decimal("44100.00"),
    KDSalidas: new Decimal("0.00"), KDValorSalidas: new Decimal("0.00"), KDExistenciaFin: new Decimal("1400.00"),
    KDCostoUltimo: new Decimal("31.50"), KDCostoPromedio: new Decimal("31.50"),
    KDMes: 5, KDAno: 26, creadoOModificado: new Date("2026-05-19T21:53:30.988Z"), usuario: "nikofoque@gmail.com",
  },
  {
    KDId: 14, KDKardexLoteId: 14, KDOrganizationId: "1212", KDAlmacenId: 7, KDInvcaruniId: 15, KDCiudadId: 133648, KDLote: "1235",
    KDFecha: new Date("2026-05-08"),
    KDExistenciaInicial: new Decimal("0.00"), KDEntradas: new Decimal("864.00"), KDValorEntradas: new Decimal("18144.00"),
    KDSalidas: new Decimal("0.00"), KDValorSalidas: new Decimal("0.00"), KDExistenciaFin: new Decimal("864.00"),
    KDCostoUltimo: new Decimal("21.00"), KDCostoPromedio: new Decimal("21.00"),
    KDMes: 5, KDAno: 26, creadoOModificado: new Date("2026-05-19T21:55:41.930Z"), usuario: "nikofoque@gmail.com",
  },
  {
    KDId: 15, KDKardexLoteId: 15, KDOrganizationId: "1212", KDAlmacenId: 7, KDInvcaruniId: 15, KDCiudadId: 133648, KDLote: "1232",
    KDFecha: new Date("2026-05-06"),
    KDExistenciaInicial: new Decimal("0.00"), KDEntradas: new Decimal("54.00"), KDValorEntradas: new Decimal("1134.00"),
    KDSalidas: new Decimal("0.00"), KDValorSalidas: new Decimal("0.00"), KDExistenciaFin: new Decimal("54.00"),
    KDCostoUltimo: new Decimal("21.00"), KDCostoPromedio: new Decimal("21.00"),
    KDMes: 5, KDAno: 26, creadoOModificado: new Date("2026-05-19T21:56:30.304Z"), usuario: "nikofoque@gmail.com",
  },
  {
    KDId: 16, KDKardexLoteId: 16, KDOrganizationId: "1212", KDAlmacenId: 7, KDInvcaruniId: 15, KDCiudadId: 133648, KDLote: "1240",
    KDFecha: new Date("2026-05-13"),
    KDExistenciaInicial: new Decimal("0.00"), KDEntradas: new Decimal("54.00"), KDValorEntradas: new Decimal("1134.00"),
    KDSalidas: new Decimal("0.00"), KDValorSalidas: new Decimal("0.00"), KDExistenciaFin: new Decimal("54.00"),
    KDCostoUltimo: new Decimal("21.00"), KDCostoPromedio: new Decimal("21.00"),
    KDMes: 5, KDAno: 26, creadoOModificado: new Date("2026-05-19T21:57:54.316Z"), usuario: "nikofoque@gmail.com",
  },
  {
    KDId: 17, KDKardexLoteId: 17, KDOrganizationId: "1212", KDAlmacenId: 7, KDInvcaruniId: 16, KDCiudadId: 133648, KDLote: "1231",
    KDFecha: new Date("2026-05-13"),
    KDExistenciaInicial: new Decimal("0.00"), KDEntradas: new Decimal("100.00"), KDValorEntradas: new Decimal("3100.00"),
    KDSalidas: new Decimal("0.00"), KDValorSalidas: new Decimal("0.00"), KDExistenciaFin: new Decimal("100.00"),
    KDCostoUltimo: new Decimal("31.00"), KDCostoPromedio: new Decimal("31.00"),
    KDMes: 5, KDAno: 26, creadoOModificado: new Date("2026-05-19T22:00:22.022Z"), usuario: "nikofoque@gmail.com",
  },
  {
    KDId: 18, KDKardexLoteId: 18, KDOrganizationId: "1212", KDAlmacenId: 7, KDInvcaruniId: 16, KDCiudadId: 133648, KDLote: "1233",
    KDFecha: new Date("2026-05-06"),
    KDExistenciaInicial: new Decimal("0.00"), KDEntradas: new Decimal("100.00"), KDValorEntradas: new Decimal("3100.00"),
    KDSalidas: new Decimal("0.00"), KDValorSalidas: new Decimal("0.00"), KDExistenciaFin: new Decimal("100.00"),
    KDCostoUltimo: new Decimal("31.00"), KDCostoPromedio: new Decimal("31.00"),
    KDMes: 5, KDAno: 26, creadoOModificado: new Date("2026-05-19T22:01:16.041Z"), usuario: "nikofoque@gmail.com",
  },
  {
    KDId: 19, KDKardexLoteId: 19, KDOrganizationId: "1212", KDAlmacenId: 7, KDInvcaruniId: 15, KDCiudadId: 133648, KDLote: "1229",
    KDFecha: new Date("2026-05-04"),
    KDExistenciaInicial: new Decimal("0.00"), KDEntradas: new Decimal("162.00"), KDValorEntradas: new Decimal("3078.00"),
    KDSalidas: new Decimal("0.00"), KDValorSalidas: new Decimal("0.00"), KDExistenciaFin: new Decimal("162.00"),
    KDCostoUltimo: new Decimal("17.00"), KDCostoPromedio: new Decimal("17.00"),
    KDMes: 5, KDAno: 26, creadoOModificado: new Date("2026-05-19T22:06:10.003Z"), usuario: "nikofoque@gmail.com",
  },
  {
    KDId: 20, KDKardexLoteId: 20, KDOrganizationId: "1212", KDAlmacenId: 7, KDInvcaruniId: 17, KDCiudadId: 133648, KDLote: "1228",
    KDFecha: new Date("2026-05-01"),
    KDExistenciaInicial: new Decimal("0.00"), KDEntradas: new Decimal("880.00"), KDValorEntradas: new Decimal("20680.00"),
    KDSalidas: new Decimal("0.00"), KDValorSalidas: new Decimal("0.00"), KDExistenciaFin: new Decimal("880.00"),
    KDCostoUltimo: new Decimal("23.50"), KDCostoPromedio: new Decimal("23.50"),
    KDMes: 5, KDAno: 26, creadoOModificado: new Date("2026-05-20T17:27:45.808Z"), usuario: "nikofoque@gmail.com",
  },
  {
    KDId: 21, KDKardexLoteId: 21, KDOrganizationId: "1212", KDAlmacenId: 7, KDInvcaruniId: 18, KDCiudadId: 133648, KDLote: "1228",
    KDFecha: new Date("2026-05-01"),
    KDExistenciaInicial: new Decimal("0.00"), KDEntradas: new Decimal("800.00"), KDValorEntradas: new Decimal("20800.00"),
    KDSalidas: new Decimal("0.00"), KDValorSalidas: new Decimal("0.00"), KDExistenciaFin: new Decimal("800.00"),
    KDCostoUltimo: new Decimal("26.00"), KDCostoPromedio: new Decimal("26.00"),
    KDMes: 5, KDAno: 26, creadoOModificado: new Date("2026-05-20T17:27:45.890Z"), usuario: "nikofoque@gmail.com",
  },
  {
    KDId: 22, KDKardexLoteId: 22, KDOrganizationId: "1212", KDAlmacenId: 7, KDInvcaruniId: 19, KDCiudadId: 133648, KDLote: "1228",
    KDFecha: new Date("2026-05-01"),
    KDExistenciaInicial: new Decimal("0.00"), KDEntradas: new Decimal("400.00"), KDValorEntradas: new Decimal("10400.00"),
    KDSalidas: new Decimal("0.00"), KDValorSalidas: new Decimal("0.00"), KDExistenciaFin: new Decimal("400.00"),
    KDCostoUltimo: new Decimal("26.00"), KDCostoPromedio: new Decimal("26.00"),
    KDMes: 5, KDAno: 26, creadoOModificado: new Date("2026-05-20T17:27:45.952Z"), usuario: "nikofoque@gmail.com",
  },
  {
    KDId: 23, KDKardexLoteId: 20, KDOrganizationId: "1212", KDAlmacenId: 7, KDInvcaruniId: 17, KDCiudadId: 133648, KDLote: "1228",
    KDFecha: new Date("2026-05-21"),
    KDExistenciaInicial: new Decimal("0.00"), KDEntradas: new Decimal("0.00"), KDValorEntradas: new Decimal("0.00"),
    KDSalidas: new Decimal("140.00"), KDValorSalidas: new Decimal("0.00"), KDExistenciaFin: new Decimal("-140.00"),
    KDCostoUltimo: new Decimal("0.00"), KDCostoPromedio: new Decimal("0.00"),
    KDMes: 5, KDAno: 26, creadoOModificado: new Date("2026-05-21T19:38:27.040Z"), usuario: "nikofoque@gmail.com",
  },
  {
    KDId: 24, KDKardexLoteId: 22, KDOrganizationId: "1212", KDAlmacenId: 7, KDInvcaruniId: 19, KDCiudadId: 133648, KDLote: "1228",
    KDFecha: new Date("2026-05-22"),
    KDExistenciaInicial: new Decimal("0.00"), KDEntradas: new Decimal("0.00"), KDValorEntradas: new Decimal("0.00"),
    KDSalidas: new Decimal("320.00"), KDValorSalidas: new Decimal("0.00"), KDExistenciaFin: new Decimal("-320.00"),
    KDCostoUltimo: new Decimal("0.00"), KDCostoPromedio: new Decimal("0.00"),
    KDMes: 5, KDAno: 26, creadoOModificado: new Date("2026-05-22T01:39:54.690Z"), usuario: "nikofoque@gmail.com",
  },
  {
    KDId: 25, KDKardexLoteId: 21, KDOrganizationId: "1212", KDAlmacenId: 7, KDInvcaruniId: 18, KDCiudadId: 133648, KDLote: "1228",
    KDFecha: new Date("2026-05-22"),
    KDExistenciaInicial: new Decimal("0.00"), KDEntradas: new Decimal("0.00"), KDValorEntradas: new Decimal("0.00"),
    KDSalidas: new Decimal("80.00"), KDValorSalidas: new Decimal("0.00"), KDExistenciaFin: new Decimal("-80.00"),
    KDCostoUltimo: new Decimal("0.00"), KDCostoPromedio: new Decimal("0.00"),
    KDMes: 5, KDAno: 26, creadoOModificado: new Date("2026-05-22T01:39:54.761Z"), usuario: "nikofoque@gmail.com",
  },
  {
    KDId: 26, KDKardexLoteId: 19, KDOrganizationId: "1212", KDAlmacenId: 7, KDInvcaruniId: 15, KDCiudadId: 133910, KDLote: "1229",
    KDFecha: new Date("2026-05-22"),
    KDExistenciaInicial: new Decimal("0.00"), KDEntradas: new Decimal("0.00"), KDValorEntradas: new Decimal("0.00"),
    KDSalidas: new Decimal("54.00"), KDValorSalidas: new Decimal("0.00"), KDExistenciaFin: new Decimal("-54.00"),
    KDCostoUltimo: new Decimal("0.00"), KDCostoPromedio: new Decimal("0.00"),
    KDMes: 5, KDAno: 26, creadoOModificado: new Date("2026-05-22T02:14:38.538Z"), usuario: "nikofoque@gmail.com",
  },
];

const MOVKAR = [
  {
    MVId: 15, MVKardexDetId: 12, MVTipoMovimientoId: 6, MVLote: "1227", MVLoteNroDocumento: "287",
    MVProveedorId: 6, MVClienteId: null, MVAlmacenId: 7, MVInvcaruniId: 14, MVOrganizationId: "1212", MVCiudadId: 133648,
    MVSecuencial: 1, MVFecha: new Date("2026-05-01T05:00:00Z"), MVNroDocumento: "287", MVCantidad: new Decimal("1400"),
    MVCostoSalida: new Decimal("29.00"), MVCostoUltimo: new Decimal("29.00"), MVCostoPrecio: new Decimal("0.00"),
    MVDescuento: new Decimal("0.00"), MVImpuesto: new Decimal("0.00"), MVEsCostoTemporalCero: false, MVOrgSecuencia: 1,
    creadoOModificado: new Date("2026-05-19T21:51:35.636Z"), usuario: "nikofoque@gmail.com",
  },
  {
    MVId: 16, MVKardexDetId: 13, MVTipoMovimientoId: 6, MVLote: "1237", MVLoteNroDocumento: "288",
    MVProveedorId: 6, MVClienteId: null, MVAlmacenId: 7, MVInvcaruniId: 14, MVOrganizationId: "1212", MVCiudadId: 133648,
    MVSecuencial: 2, MVFecha: new Date("2026-05-08T05:00:00Z"), MVNroDocumento: "288", MVCantidad: new Decimal("1400"),
    MVCostoSalida: new Decimal("30.25"), MVCostoUltimo: new Decimal("31.50"), MVCostoPrecio: new Decimal("0.00"),
    MVDescuento: new Decimal("0.00"), MVImpuesto: new Decimal("0.00"), MVEsCostoTemporalCero: false, MVOrgSecuencia: 2,
    creadoOModificado: new Date("2026-05-19T21:53:31.004Z"), usuario: "nikofoque@gmail.com",
  },
  {
    MVId: 17, MVKardexDetId: 14, MVTipoMovimientoId: 16, MVLote: "1235", MVLoteNroDocumento: "5195",
    MVProveedorId: 13, MVClienteId: null, MVAlmacenId: 7, MVInvcaruniId: 15, MVOrganizationId: "1212", MVCiudadId: 133648,
    MVSecuencial: 3, MVFecha: new Date("2026-05-08T05:00:00Z"), MVNroDocumento: "5195", MVCantidad: new Decimal("864"),
    MVCostoSalida: new Decimal("21.00"), MVCostoUltimo: new Decimal("21.00"), MVCostoPrecio: new Decimal("0.00"),
    MVDescuento: new Decimal("0.00"), MVImpuesto: new Decimal("0.00"), MVEsCostoTemporalCero: false, MVOrgSecuencia: 3,
    creadoOModificado: new Date("2026-05-19T21:55:41.951Z"), usuario: "nikofoque@gmail.com",
  },
  {
    MVId: 18, MVKardexDetId: 15, MVTipoMovimientoId: 16, MVLote: "1232", MVLoteNroDocumento: "5186",
    MVProveedorId: 13, MVClienteId: null, MVAlmacenId: 7, MVInvcaruniId: 15, MVOrganizationId: "1212", MVCiudadId: 133648,
    MVSecuencial: 4, MVFecha: new Date("2026-05-06T05:00:00Z"), MVNroDocumento: "5186", MVCantidad: new Decimal("54"),
    MVCostoSalida: new Decimal("21.00"), MVCostoUltimo: new Decimal("21.00"), MVCostoPrecio: new Decimal("0.00"),
    MVDescuento: new Decimal("0.00"), MVImpuesto: new Decimal("0.00"), MVEsCostoTemporalCero: false, MVOrgSecuencia: 4,
    creadoOModificado: new Date("2026-05-19T21:56:30.320Z"), usuario: "nikofoque@gmail.com",
  },
  {
    MVId: 19, MVKardexDetId: 16, MVTipoMovimientoId: 16, MVLote: "1240", MVLoteNroDocumento: "5227",
    MVProveedorId: 13, MVClienteId: null, MVAlmacenId: 7, MVInvcaruniId: 15, MVOrganizationId: "1212", MVCiudadId: 133648,
    MVSecuencial: 5, MVFecha: new Date("2026-05-13T05:00:00Z"), MVNroDocumento: "5227", MVCantidad: new Decimal("54"),
    MVCostoSalida: new Decimal("21.00"), MVCostoUltimo: new Decimal("21.00"), MVCostoPrecio: new Decimal("0.00"),
    MVDescuento: new Decimal("0.00"), MVImpuesto: new Decimal("0.00"), MVEsCostoTemporalCero: false, MVOrgSecuencia: 5,
    creadoOModificado: new Date("2026-05-19T21:57:54.331Z"), usuario: "nikofoque@gmail.com",
  },
  {
    MVId: 20, MVKardexDetId: 17, MVTipoMovimientoId: 16, MVLote: "1231", MVLoteNroDocumento: "55911",
    MVProveedorId: 12, MVClienteId: null, MVAlmacenId: 7, MVInvcaruniId: 16, MVOrganizationId: "1212", MVCiudadId: 133648,
    MVSecuencial: 6, MVFecha: new Date("2026-05-13T05:00:00Z"), MVNroDocumento: "55911", MVCantidad: new Decimal("100"),
    MVCostoSalida: new Decimal("31.00"), MVCostoUltimo: new Decimal("31.00"), MVCostoPrecio: new Decimal("0.00"),
    MVDescuento: new Decimal("0.00"), MVImpuesto: new Decimal("0.00"), MVEsCostoTemporalCero: false, MVOrgSecuencia: 6,
    creadoOModificado: new Date("2026-05-19T22:00:22.088Z"), usuario: "nikofoque@gmail.com",
  },
  {
    MVId: 21, MVKardexDetId: 18, MVTipoMovimientoId: 6, MVLote: "1233", MVLoteNroDocumento: "55933",
    MVProveedorId: 12, MVClienteId: null, MVAlmacenId: 7, MVInvcaruniId: 16, MVOrganizationId: "1212", MVCiudadId: 133648,
    MVSecuencial: 7, MVFecha: new Date("2026-05-06T05:00:00Z"), MVNroDocumento: "55933", MVCantidad: new Decimal("100"),
    MVCostoSalida: new Decimal("31.00"), MVCostoUltimo: new Decimal("31.00"), MVCostoPrecio: new Decimal("0.00"),
    MVDescuento: new Decimal("0.00"), MVImpuesto: new Decimal("0.00"), MVEsCostoTemporalCero: false, MVOrgSecuencia: 7,
    creadoOModificado: new Date("2026-05-19T22:01:16.058Z"), usuario: "nikofoque@gmail.com",
  },
  {
    MVId: 22, MVKardexDetId: 19, MVTipoMovimientoId: 16, MVLote: "1229", MVLoteNroDocumento: "377095",
    MVProveedorId: 7, MVClienteId: null, MVAlmacenId: 7, MVInvcaruniId: 15, MVOrganizationId: "1212", MVCiudadId: 133648,
    MVSecuencial: 8, MVFecha: new Date("2026-05-04T05:00:00Z"), MVNroDocumento: "377095", MVCantidad: new Decimal("108"),
    MVCostoSalida: new Decimal("20.90"), MVCostoUltimo: new Decimal("20.00"), MVCostoPrecio: new Decimal("0.00"),
    MVDescuento: new Decimal("0.00"), MVImpuesto: new Decimal("0.00"), MVEsCostoTemporalCero: false, MVOrgSecuencia: 8,
    creadoOModificado: new Date("2026-05-19T22:06:10.023Z"), usuario: "nikofoque@gmail.com",
  },
  {
    MVId: 23, MVKardexDetId: 19, MVTipoMovimientoId: 16, MVLote: "1229", MVLoteNroDocumento: "377095",
    MVProveedorId: 7, MVClienteId: null, MVAlmacenId: 7, MVInvcaruniId: 15, MVOrganizationId: "1212", MVCiudadId: 133648,
    MVSecuencial: 9, MVFecha: new Date("2026-05-04T05:00:00Z"), MVNroDocumento: "377095", MVCantidad: new Decimal("54"),
    MVCostoSalida: new Decimal("20.71"), MVCostoUltimo: new Decimal("17.00"), MVCostoPrecio: new Decimal("0.00"),
    MVDescuento: new Decimal("0.00"), MVImpuesto: new Decimal("0.00"), MVEsCostoTemporalCero: false, MVOrgSecuencia: 9,
    creadoOModificado: new Date("2026-05-19T22:06:10.086Z"), usuario: "nikofoque@gmail.com",
  },
  {
    MVId: 24, MVKardexDetId: 20, MVTipoMovimientoId: 6, MVLote: "1228", MVLoteNroDocumento: "2751",
    MVProveedorId: 41, MVClienteId: null, MVAlmacenId: 7, MVInvcaruniId: 17, MVOrganizationId: "1212", MVCiudadId: 133648,
    MVSecuencial: 10, MVFecha: new Date("2026-05-01T05:00:00Z"), MVNroDocumento: "2751", MVCantidad: new Decimal("880"),
    MVCostoSalida: new Decimal("23.50"), MVCostoUltimo: new Decimal("23.50"), MVCostoPrecio: new Decimal("0.00"),
    MVDescuento: new Decimal("0.00"), MVImpuesto: new Decimal("0.00"), MVEsCostoTemporalCero: false, MVOrgSecuencia: 10,
    creadoOModificado: new Date("2026-05-20T17:27:45.827Z"), usuario: "nikofoque@gmail.com",
  },
  {
    MVId: 25, MVKardexDetId: 21, MVTipoMovimientoId: 6, MVLote: "1228", MVLoteNroDocumento: "2751",
    MVProveedorId: 41, MVClienteId: null, MVAlmacenId: 7, MVInvcaruniId: 18, MVOrganizationId: "1212", MVCiudadId: 133648,
    MVSecuencial: 11, MVFecha: new Date("2026-05-01T05:00:00Z"), MVNroDocumento: "2751", MVCantidad: new Decimal("800"),
    MVCostoSalida: new Decimal("26.00"), MVCostoUltimo: new Decimal("26.00"), MVCostoPrecio: new Decimal("0.00"),
    MVDescuento: new Decimal("0.00"), MVImpuesto: new Decimal("0.00"), MVEsCostoTemporalCero: false, MVOrgSecuencia: 11,
    creadoOModificado: new Date("2026-05-20T17:27:45.903Z"), usuario: "nikofoque@gmail.com",
  },
  {
    MVId: 26, MVKardexDetId: 22, MVTipoMovimientoId: 6, MVLote: "1228", MVLoteNroDocumento: "2751",
    MVProveedorId: 41, MVClienteId: null, MVAlmacenId: 7, MVInvcaruniId: 19, MVOrganizationId: "1212", MVCiudadId: 133648,
    MVSecuencial: 12, MVFecha: new Date("2026-05-01T05:00:00Z"), MVNroDocumento: "2751", MVCantidad: new Decimal("400"),
    MVCostoSalida: new Decimal("26.00"), MVCostoUltimo: new Decimal("26.00"), MVCostoPrecio: new Decimal("0.00"),
    MVDescuento: new Decimal("0.00"), MVImpuesto: new Decimal("0.00"), MVEsCostoTemporalCero: false, MVOrgSecuencia: 12,
    creadoOModificado: new Date("2026-05-20T17:27:45.969Z"), usuario: "nikofoque@gmail.com",
  },
  {
    MVId: 27, MVKardexDetId: 23, MVTipoMovimientoId: 8, MVLote: "1228", MVLoteNroDocumento: "2751",
    MVProveedorId: null, MVClienteId: 51, MVAlmacenId: 7, MVInvcaruniId: 17, MVOrganizationId: "1212", MVCiudadId: 133648,
    MVSecuencial: 13, MVFecha: new Date("2026-05-21T19:38:26.952Z"), MVNroDocumento: "1111", MVCantidad: new Decimal("140"),
    MVCostoSalida: new Decimal("23.50"), MVCostoUltimo: new Decimal("23.50"), MVCostoPrecio: new Decimal("35.00"),
    MVDescuento: new Decimal("0.00"), MVImpuesto: new Decimal("0.00"), MVEsCostoTemporalCero: false, MVOrgSecuencia: 13,
    creadoOModificado: new Date("2026-05-21T19:38:27.055Z"), usuario: "nikofoque@gmail.com",
  },
  {
    MVId: 28, MVKardexDetId: 24, MVTipoMovimientoId: 8, MVLote: "1228", MVLoteNroDocumento: "2751",
    MVProveedorId: null, MVClienteId: 78, MVAlmacenId: 7, MVInvcaruniId: 19, MVOrganizationId: "1212", MVCiudadId: 133648,
    MVSecuencial: 14, MVFecha: new Date("2026-05-22T01:39:54.601Z"), MVNroDocumento: "1112", MVCantidad: new Decimal("160"),
    MVCostoSalida: new Decimal("26.00"), MVCostoUltimo: new Decimal("26.00"), MVCostoPrecio: new Decimal("29.00"),
    MVDescuento: new Decimal("0.00"), MVImpuesto: new Decimal("0.00"), MVEsCostoTemporalCero: false, MVOrgSecuencia: 14,
    creadoOModificado: new Date("2026-05-22T01:39:54.700Z"), usuario: "nikofoque@gmail.com",
  },
  {
    MVId: 29, MVKardexDetId: 25, MVTipoMovimientoId: 8, MVLote: "1228", MVLoteNroDocumento: "2751",
    MVProveedorId: null, MVClienteId: 78, MVAlmacenId: 7, MVInvcaruniId: 18, MVOrganizationId: "1212", MVCiudadId: 133648,
    MVSecuencial: 15, MVFecha: new Date("2026-05-22T01:39:54.601Z"), MVNroDocumento: "1112", MVCantidad: new Decimal("80"),
    MVCostoSalida: new Decimal("26.00"), MVCostoUltimo: new Decimal("26.00"), MVCostoPrecio: new Decimal("28.00"),
    MVDescuento: new Decimal("0.00"), MVImpuesto: new Decimal("0.00"), MVEsCostoTemporalCero: false, MVOrgSecuencia: 15,
    creadoOModificado: new Date("2026-05-22T01:39:54.769Z"), usuario: "nikofoque@gmail.com",
  },
  {
    MVId: 30, MVKardexDetId: 24, MVTipoMovimientoId: 8, MVLote: "1228", MVLoteNroDocumento: "2751",
    MVProveedorId: null, MVClienteId: 47, MVAlmacenId: 7, MVInvcaruniId: 19, MVOrganizationId: "1212", MVCiudadId: 133648,
    MVSecuencial: 16, MVFecha: new Date("2026-05-22T01:53:32.613Z"), MVNroDocumento: "1113", MVCantidad: new Decimal("160"),
    MVCostoSalida: new Decimal("26.00"), MVCostoUltimo: new Decimal("26.00"), MVCostoPrecio: new Decimal("30.00"),
    MVDescuento: new Decimal("0.00"), MVImpuesto: new Decimal("0.00"), MVEsCostoTemporalCero: false, MVOrgSecuencia: 16,
    creadoOModificado: new Date("2026-05-22T01:53:32.733Z"), usuario: "nikofoque@gmail.com",
  },
  {
    MVId: 31, MVKardexDetId: 26, MVTipoMovimientoId: 8, MVLote: "1229", MVLoteNroDocumento: "377095",
    MVProveedorId: null, MVClienteId: 63, MVAlmacenId: 7, MVInvcaruniId: 15, MVOrganizationId: "1212", MVCiudadId: 133910,
    MVSecuencial: 17, MVFecha: new Date("2026-05-22T02:14:38.496Z"), MVNroDocumento: "1115", MVCantidad: new Decimal("54"),
    MVCostoSalida: new Decimal("20.71"), MVCostoUltimo: new Decimal("17.00"), MVCostoPrecio: new Decimal("26.00"),
    MVDescuento: new Decimal("0.00"), MVImpuesto: new Decimal("0.00"), MVEsCostoTemporalCero: false, MVOrgSecuencia: 17,
    creadoOModificado: new Date("2026-05-22T02:14:38.545Z"), usuario: "nikofoque@gmail.com",
  },
];

const DISPATCH_ORDER_G = [
  {
    DOGId: 3, DOGOrganizationId: "1212", DOGPurchaseOrderId: null, DOGVendedorId: 1, DOGClienteId: 51, DOGCiudadId: 133648,
    DOGNro: 1111, DOGOrgSecuencia: 1, DOGPurchaseOrder: "1247", DOGTipo: 1, DOGZona: 0,
    DOGValorTotalNeto: new Decimal("4900.00"), DOGValorTotalBruto: new Decimal("4900.00"),
    DOGTotalDescuento: new Decimal("0.00"), DOGTotalIVA: new Decimal("0.00"), DOGPesoTotalKg: new Decimal("2520.000"),
    DOGEstado: EstadoDispatchOrder.EMITTED, DOGAprobado: "", DOGDespachado: "", DOGEmittedPdfNeedsWarehouseRefresh: false,
    DOGFechaCreado: new Date("2026-05-05T05:00:00Z"), DOGFechaEmision: new Date("2026-05-21T19:38:26.952Z"),
    DOGFechaDespacho: null, DOGFechaFacturacion: null,
    DOGTelefono1: "+19723754946", DOGTelefono2: null, DOGCorreo1: "adstrategicbusiness@gmail.com", DOGCorreo2: null,
    DOGDireccionEntrega: "20601 SW 194th Ave", DOGCondicion1: null, DOGCondicion2: null, DOGCondicion3: null,
    creadoOModificado: new Date("2026-05-21T19:30:42.061Z"), usuario: "nikofoque@gmail.com",
  },
  {
    DOGId: 4, DOGOrganizationId: "1212", DOGPurchaseOrderId: null, DOGVendedorId: 1, DOGClienteId: 78, DOGCiudadId: 133648,
    DOGNro: 1112, DOGOrgSecuencia: 2, DOGPurchaseOrder: "1248", DOGTipo: 1, DOGZona: 0,
    DOGValorTotalNeto: new Decimal("6880.00"), DOGValorTotalBruto: new Decimal("6880.00"),
    DOGTotalDescuento: new Decimal("0.00"), DOGTotalIVA: new Decimal("0.00"), DOGPesoTotalKg: new Decimal("4320.000"),
    DOGEstado: EstadoDispatchOrder.EMITTED, DOGAprobado: "", DOGDespachado: "", DOGEmittedPdfNeedsWarehouseRefresh: false,
    DOGFechaCreado: new Date("2026-05-05T05:00:00Z"), DOGFechaEmision: new Date("2026-05-22T01:39:54.601Z"),
    DOGFechaDespacho: null, DOGFechaFacturacion: null,
    DOGTelefono1: "+17863335074", DOGTelefono2: null, DOGCorreo1: "adstrategicbusiness@gmail.com", DOGCorreo2: null,
    DOGDireccionEntrega: "1344 NW 23rd St", DOGCondicion1: null, DOGCondicion2: null, DOGCondicion3: null,
    creadoOModificado: new Date("2026-05-22T01:28:19.400Z"), usuario: "nikofoque@gmail.com",
  },
  {
    DOGId: 5, DOGOrganizationId: "1212", DOGPurchaseOrderId: null, DOGVendedorId: 1, DOGClienteId: 47, DOGCiudadId: 133648,
    DOGNro: 1113, DOGOrgSecuencia: 3, DOGPurchaseOrder: "1249", DOGTipo: 1, DOGZona: 0,
    DOGValorTotalNeto: new Decimal("4800.00"), DOGValorTotalBruto: new Decimal("4800.00"),
    DOGTotalDescuento: new Decimal("0.00"), DOGTotalIVA: new Decimal("0.00"), DOGPesoTotalKg: new Decimal("2880.000"),
    DOGEstado: EstadoDispatchOrder.EMITTED, DOGAprobado: "", DOGDespachado: "", DOGEmittedPdfNeedsWarehouseRefresh: false,
    DOGFechaCreado: new Date("2026-05-05T05:00:00Z"), DOGFechaEmision: new Date("2026-05-22T01:53:32.613Z"),
    DOGFechaDespacho: null, DOGFechaFacturacion: null,
    DOGTelefono1: "+13059289996", DOGTelefono2: null, DOGCorreo1: "adstrategicbusiness@gmail.com", DOGCorreo2: null,
    DOGDireccionEntrega: "2151 NW 13th Ave", DOGCondicion1: null, DOGCondicion2: null, DOGCondicion3: null,
    creadoOModificado: new Date("2026-05-22T01:41:26.395Z"), usuario: "nikofoque@gmail.com",
  },
  {
    DOGId: 7, DOGOrganizationId: "1212", DOGPurchaseOrderId: null, DOGVendedorId: 1, DOGClienteId: 63, DOGCiudadId: 133910,
    DOGNro: 1115, DOGOrgSecuencia: 5, DOGPurchaseOrder: "1252", DOGTipo: 1, DOGZona: 0,
    DOGValorTotalNeto: new Decimal("1404.00"), DOGValorTotalBruto: new Decimal("1404.00"),
    DOGTotalDescuento: new Decimal("0.00"), DOGTotalIVA: new Decimal("0.00"), DOGPesoTotalKg: new Decimal("972.000"),
    DOGEstado: EstadoDispatchOrder.EMITTED, DOGAprobado: "", DOGDespachado: "", DOGEmittedPdfNeedsWarehouseRefresh: false,
    DOGFechaCreado: new Date("2026-05-06T05:00:00Z"), DOGFechaEmision: new Date("2026-05-22T02:14:38.496Z"),
    DOGFechaDespacho: null, DOGFechaFacturacion: null,
    DOGTelefono1: "+19413623546", DOGTelefono2: null, DOGCorreo1: "adstrategicbusiness@gmail.com", DOGCorreo2: null,
    DOGDireccionEntrega: "7537 W Water Ave", DOGCondicion1: null, DOGCondicion2: null, DOGCondicion3: null,
    creadoOModificado: new Date("2026-05-22T02:09:39.839Z"), usuario: "nikofoque@gmail.com",
  },
  {
    DOGId: 8, DOGOrganizationId: "1212", DOGPurchaseOrderId: null, DOGVendedorId: 1, DOGClienteId: 75, DOGCiudadId: 133648,
    DOGNro: 1116, DOGOrgSecuencia: 6, DOGPurchaseOrder: "1250", DOGTipo: 1, DOGZona: 0,
    DOGValorTotalNeto: new Decimal("3350.00"), DOGValorTotalBruto: new Decimal("3350.00"),
    DOGTotalDescuento: new Decimal("0.00"), DOGTotalIVA: new Decimal("0.00"), DOGPesoTotalKg: new Decimal("1800.000"),
    DOGEstado: EstadoDispatchOrder.DRAFT, DOGAprobado: "", DOGDespachado: "", DOGEmittedPdfNeedsWarehouseRefresh: false,
    DOGFechaCreado: new Date("2026-05-05T05:00:00Z"), DOGFechaEmision: null, DOGFechaDespacho: null, DOGFechaFacturacion: null,
    DOGTelefono1: "+19546513921", DOGTelefono2: null, DOGCorreo1: "adstrategicbusiness@gmail.com", DOGCorreo2: null,
    DOGDireccionEntrega: "11874 SW 136th Ter", DOGCondicion1: null, DOGCondicion2: null, DOGCondicion3: null,
    creadoOModificado: new Date("2026-05-22T02:20:52.257Z"), usuario: "nikofoque@gmail.com",
  },
  {
    DOGId: 9, DOGOrganizationId: "1212", DOGPurchaseOrderId: null, DOGVendedorId: 1, DOGClienteId: 68, DOGCiudadId: 133363,
    DOGNro: 1118, DOGOrgSecuencia: 8, DOGPurchaseOrder: "1049345", DOGTipo: 1, DOGZona: 0,
    DOGValorTotalNeto: new Decimal("2555.00"), DOGValorTotalBruto: new Decimal("2555.00"),
    DOGTotalDescuento: new Decimal("0.00"), DOGTotalIVA: new Decimal("0.00"), DOGPesoTotalKg: new Decimal("1260.000"),
    DOGEstado: EstadoDispatchOrder.DRAFT, DOGAprobado: "", DOGDespachado: "", DOGEmittedPdfNeedsWarehouseRefresh: false,
    DOGFechaCreado: new Date("2026-05-06T05:00:00Z"), DOGFechaEmision: null, DOGFechaDespacho: null, DOGFechaFacturacion: null,
    DOGTelefono1: "+15044930846", DOGTelefono2: null, DOGCorreo1: "adstrategicbusiness@gmail.com", DOGCorreo2: "adstrategicbusiness@gmail.com",
    DOGDireccionEntrega: "1436 NW 82nd Ave", DOGCondicion1: null, DOGCondicion2: null, DOGCondicion3: null,
    creadoOModificado: new Date("2026-05-22T02:32:18.139Z"), usuario: "nikofoque@gmail.com",
  },
  {
    DOGId: 10, DOGOrganizationId: "1212", DOGPurchaseOrderId: null, DOGVendedorId: 1, DOGClienteId: 60, DOGCiudadId: 133648,
    DOGNro: 9, DOGOrgSecuencia: 9, DOGPurchaseOrder: "75131", DOGTipo: 1, DOGZona: 0,
    DOGValorTotalNeto: new Decimal("0.00"), DOGValorTotalBruto: new Decimal("0.00"),
    DOGTotalDescuento: new Decimal("0.00"), DOGTotalIVA: new Decimal("0.00"), DOGPesoTotalKg: new Decimal("36.000"),
    DOGEstado: EstadoDispatchOrder.DRAFT, DOGAprobado: "", DOGDespachado: "", DOGEmittedPdfNeedsWarehouseRefresh: false,
    DOGFechaCreado: new Date("2026-05-06T05:00:00Z"), DOGFechaEmision: null, DOGFechaDespacho: null, DOGFechaFacturacion: null,
    DOGTelefono1: "+19546810500", DOGTelefono2: null, DOGCorreo1: "adstrategicbusiness@gmail.com", DOGCorreo2: "adstrategicbusiness@gmail.com",
    DOGDireccionEntrega: "4341 SW 160th Ave", DOGCondicion1: null, DOGCondicion2: null, DOGCondicion3: null,
    creadoOModificado: new Date("2026-05-22T02:37:29.598Z"), usuario: "nikofoque@gmail.com",
  },
];

const DISPATCH_ORDER_U = [
  {
    DOUId: 4, DOUOrganizationId: "1212", DOUDispatchOrderGId: 3, DOUOriginalItemId: null,
    DOUInvcaruniId: 17, DOUTipoMovimientoId: 8, DOUModoSalida: ModoSalida.AUTOMATICO,
    DOUNro: 1111, DOUCantidad: new Decimal("140.00"), DOUDescuento: new Decimal("0.00"),
    DOUVrNeto: new Decimal("4900.00"), DOUVrBruto: new Decimal("4900.00"), DOUVrUnitario: new Decimal("35.00"),
    DOUDetalle: "", DOUTieneImpuesto: false, DOUReservado: false, DOUCostoPromedio: new Decimal("23.50"),
    DOUPesoTotalKg: new Decimal("2520.000"), DOULote: "1228", DOUNroDocumento: "2751",
    creadoOModificado: new Date("2026-05-21T19:31:31.912Z"), usuario: "nikofoque@gmail.com",
  },
  {
    DOUId: 5, DOUOrganizationId: "1212", DOUDispatchOrderGId: 4, DOUOriginalItemId: null,
    DOUInvcaruniId: 19, DOUTipoMovimientoId: 8, DOUModoSalida: ModoSalida.AUTOMATICO,
    DOUNro: 1112, DOUCantidad: new Decimal("160.00"), DOUDescuento: new Decimal("0.00"),
    DOUVrNeto: new Decimal("4640.00"), DOUVrBruto: new Decimal("4640.00"), DOUVrUnitario: new Decimal("29.00"),
    DOUDetalle: "", DOUTieneImpuesto: false, DOUReservado: false, DOUCostoPromedio: new Decimal("26.00"),
    DOUPesoTotalKg: new Decimal("2880.000"), DOULote: "1228", DOUNroDocumento: "2751",
    creadoOModificado: new Date("2026-05-22T01:28:34.643Z"), usuario: "nikofoque@gmail.com",
  },
  {
    DOUId: 6, DOUOrganizationId: "1212", DOUDispatchOrderGId: 4, DOUOriginalItemId: null,
    DOUInvcaruniId: 18, DOUTipoMovimientoId: 8, DOUModoSalida: ModoSalida.AUTOMATICO,
    DOUNro: 1112, DOUCantidad: new Decimal("80.00"), DOUDescuento: new Decimal("0.00"),
    DOUVrNeto: new Decimal("2240.00"), DOUVrBruto: new Decimal("2240.00"), DOUVrUnitario: new Decimal("28.00"),
    DOUDetalle: "", DOUTieneImpuesto: false, DOUReservado: false, DOUCostoPromedio: new Decimal("26.00"),
    DOUPesoTotalKg: new Decimal("1440.000"), DOULote: "1228", DOUNroDocumento: "2751",
    creadoOModificado: new Date("2026-05-22T01:29:30.313Z"), usuario: "nikofoque@gmail.com",
  },
  {
    DOUId: 7, DOUOrganizationId: "1212", DOUDispatchOrderGId: 5, DOUOriginalItemId: null,
    DOUInvcaruniId: 19, DOUTipoMovimientoId: 8, DOUModoSalida: ModoSalida.AUTOMATICO,
    DOUNro: 1113, DOUCantidad: new Decimal("160.00"), DOUDescuento: new Decimal("0.00"),
    DOUVrNeto: new Decimal("4800.00"), DOUVrBruto: new Decimal("4800.00"), DOUVrUnitario: new Decimal("30.00"),
    DOUDetalle: "", DOUTieneImpuesto: false, DOUReservado: false, DOUCostoPromedio: new Decimal("26.00"),
    DOUPesoTotalKg: new Decimal("2880.000"), DOULote: "1228", DOUNroDocumento: "2751",
    creadoOModificado: new Date("2026-05-22T01:42:42.899Z"), usuario: "nikofoque@gmail.com",
  },
  {
    DOUId: 9, DOUOrganizationId: "1212", DOUDispatchOrderGId: 7, DOUOriginalItemId: null,
    DOUInvcaruniId: 15, DOUTipoMovimientoId: 8, DOUModoSalida: ModoSalida.AUTOMATICO,
    DOUNro: 1115, DOUCantidad: new Decimal("54.00"), DOUDescuento: new Decimal("0.00"),
    DOUVrNeto: new Decimal("1404.00"), DOUVrBruto: new Decimal("1404.00"), DOUVrUnitario: new Decimal("26.00"),
    DOUDetalle: "", DOUTieneImpuesto: false, DOUReservado: false, DOUCostoPromedio: new Decimal("20.71"),
    DOUPesoTotalKg: new Decimal("972.000"), DOULote: "1229", DOUNroDocumento: "377095",
    creadoOModificado: new Date("2026-05-22T02:10:49.806Z"), usuario: "nikofoque@gmail.com",
  },
  {
    DOUId: 10, DOUOrganizationId: "1212", DOUDispatchOrderGId: 8, DOUOriginalItemId: null,
    DOUInvcaruniId: 16, DOUTipoMovimientoId: 8, DOUModoSalida: ModoSalida.AUTOMATICO,
    DOUNro: 1116, DOUCantidad: new Decimal("100.00"), DOUDescuento: new Decimal("0.00"),
    DOUVrNeto: new Decimal("3350.00"), DOUVrBruto: new Decimal("3350.00"), DOUVrUnitario: new Decimal("33.50"),
    DOUDetalle: "", DOUTieneImpuesto: false, DOUReservado: false, DOUCostoPromedio: new Decimal("31.00"),
    DOUPesoTotalKg: new Decimal("1800.000"), DOULote: "1233", DOUNroDocumento: "55933",
    creadoOModificado: new Date("2026-05-22T02:21:27.761Z"), usuario: "nikofoque@gmail.com",
  },
  {
    DOUId: 11, DOUOrganizationId: "1212", DOUDispatchOrderGId: 9, DOUOriginalItemId: null,
    DOUInvcaruniId: 18, DOUTipoMovimientoId: 8, DOUModoSalida: ModoSalida.AUTOMATICO,
    DOUNro: 1118, DOUCantidad: new Decimal("70.00"), DOUDescuento: new Decimal("0.00"),
    DOUVrNeto: new Decimal("2555.00"), DOUVrBruto: new Decimal("2555.00"), DOUVrUnitario: new Decimal("36.50"),
    DOUDetalle: "", DOUTieneImpuesto: false, DOUReservado: false, DOUCostoPromedio: new Decimal("26.00"),
    DOUPesoTotalKg: new Decimal("1260.000"), DOULote: "1228", DOUNroDocumento: "2751",
    creadoOModificado: new Date("2026-05-22T02:32:23.306Z"), usuario: "nikofoque@gmail.com",
  },
  {
    DOUId: 12, DOUOrganizationId: "1212", DOUDispatchOrderGId: 10, DOUOriginalItemId: null,
    DOUInvcaruniId: 19, DOUTipoMovimientoId: 8, DOUModoSalida: ModoSalida.AUTOMATICO,
    DOUNro: 9, DOUCantidad: new Decimal("1.00"), DOUDescuento: new Decimal("0.00"),
    DOUVrNeto: new Decimal("0.00"), DOUVrBruto: new Decimal("0.00"), DOUVrUnitario: new Decimal("0.00"),
    DOUDetalle: "", DOUTieneImpuesto: false, DOUReservado: false, DOUCostoPromedio: new Decimal("26.00"),
    DOUPesoTotalKg: new Decimal("18.000"), DOULote: "1228", DOUNroDocumento: "2751",
    creadoOModificado: new Date("2026-05-22T02:37:42.248Z"), usuario: "nikofoque@gmail.com",
  },
  {
    DOUId: 13, DOUOrganizationId: "1212", DOUDispatchOrderGId: 10, DOUOriginalItemId: null,
    DOUInvcaruniId: 18, DOUTipoMovimientoId: 8, DOUModoSalida: ModoSalida.AUTOMATICO,
    DOUNro: 9, DOUCantidad: new Decimal("1.00"), DOUDescuento: new Decimal("0.00"),
    DOUVrNeto: new Decimal("0.00"), DOUVrBruto: new Decimal("0.00"), DOUVrUnitario: new Decimal("0.00"),
    DOUDetalle: "", DOUTieneImpuesto: false, DOUReservado: false, DOUCostoPromedio: new Decimal("26.00"),
    DOUPesoTotalKg: new Decimal("18.000"), DOULote: "1228", DOUNroDocumento: "2751",
    creadoOModificado: new Date("2026-05-22T02:37:45.871Z"), usuario: "nikofoque@gmail.com",
  },
];

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

async function main() {
  console.log(`Starting kardex restore${DRY_RUN ? " (DRY RUN — no changes written)" : ""}...`);

  if (DRY_RUN) {
    console.log(`\nWould delete all rows from: movkar, kardex_det, kardex_lote, kardex, dispatch_order_u, dispatch_order_g`);
    console.log(`Would insert: ${KARDEX.length} kardex, ${KARDEX_LOTE.length} kardex_lote, ${KARDEX_DET.length} kardex_det, ${MOVKAR.length} movkar, ${DISPATCH_ORDER_G.length} dispatch_order_g, ${DISPATCH_ORDER_U.length} dispatch_order_u`);
    console.log(`Would reset sequences: kardex_KId_seq=11, kardex_lote_KLId_seq=22, kardex_det_KDId_seq=26, movkar_MVId_seq=31, dispatch_order_g_DOGId_seq=10, dispatch_order_u_DOUId_seq=13`);
    return;
  }

  await prisma.$transaction(async (tx) => {
    // 1. Delete children first
    const delMovkar = await tx.movkar.deleteMany({});
    console.log(`Deleted ${delMovkar.count} movkar rows`);

    const delKardexDet = await tx.kardexDet.deleteMany({});
    console.log(`Deleted ${delKardexDet.count} kardex_det rows`);

    const delKardexLote = await tx.kardexLote.deleteMany({});
    console.log(`Deleted ${delKardexLote.count} kardex_lote rows`);

    const delKardex = await tx.kardex.deleteMany({});
    console.log(`Deleted ${delKardex.count} kardex rows`);

    const delDispatchOrderU = await tx.dispatchOrderU.deleteMany({});
    console.log(`Deleted ${delDispatchOrderU.count} dispatch_order_u rows`);

    const delDispatchOrderG = await tx.dispatchOrderG.deleteMany({});
    console.log(`Deleted ${delDispatchOrderG.count} dispatch_order_g rows`);

    // 2. Insert parents first
    const insDispatchOrderG = await tx.dispatchOrderG.createMany({ data: DISPATCH_ORDER_G });
    console.log(`Inserted ${insDispatchOrderG.count} dispatch_order_g rows`);

    const insDispatchOrderU = await tx.dispatchOrderU.createMany({ data: DISPATCH_ORDER_U });
    console.log(`Inserted ${insDispatchOrderU.count} dispatch_order_u rows`);

    const insKardex = await tx.kardex.createMany({ data: KARDEX });
    console.log(`Inserted ${insKardex.count} kardex rows`);

    const insKardexLote = await tx.kardexLote.createMany({ data: KARDEX_LOTE });
    console.log(`Inserted ${insKardexLote.count} kardex_lote rows`);

    const insKardexDet = await tx.kardexDet.createMany({ data: KARDEX_DET });
    console.log(`Inserted ${insKardexDet.count} kardex_det rows`);

    const insMovkar = await tx.movkar.createMany({ data: MOVKAR });
    console.log(`Inserted ${insMovkar.count} movkar rows`);

    // 3. Reset sequences to backup values
    await tx.$executeRaw`SELECT setval('business."kardex_KId_seq"', 11, true)`;
    await tx.$executeRaw`SELECT setval('business."kardex_lote_KLId_seq"', 22, true)`;
    await tx.$executeRaw`SELECT setval('business."kardex_det_KDId_seq"', 26, true)`;
    await tx.$executeRaw`SELECT setval('business."movkar_MVId_seq"', 31, true)`;
    await tx.$executeRaw`SELECT setval('business."dispatch_order_g_DOGId_seq"', 10, true)`;
    await tx.$executeRaw`SELECT setval('business."dispatch_order_u_DOUId_seq"', 13, true)`;
    console.log(`Sequences reset`);
  });

  console.log(`\nDone.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

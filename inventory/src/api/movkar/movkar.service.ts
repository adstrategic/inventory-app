// import { CrearMovimientoDto, listMovimientosSchema } from "./movkar.validator";
// import { prisma } from "../../server";

// export const createMovimiento = async (
//   data: CrearMovimientoDto,
//   organizacionId: string,
//   usuario: string
// ) => {
//   return prisma.$transaction(async (tx) => {
//     // 1. Validar tipo de movimiento
//     const tipoMovimiento = await tx.tmovkar.findUnique({
//       where: { id: data.tipoMovimientoId },
//     });
//     if (!tipoMovimiento) throw new Error("Tipo de movimiento no válido.");

//     const esEntrada = tipoMovimiento.TAfecta;

//     // 1.1 Validaciones de negocio según tipo
//     if (tipoMovimiento.TProv && !data.proveedorId) {
//       throw new Error(
//         "Este tipo de movimiento requiere proveedor (TProv=true)."
//       );
//     }
//     if (tipoMovimiento.TFactura && !data.clienteId) {
//       throw new Error(
//         "Este tipo de movimiento requiere cliente (TFactura=true)."
//       );
//     }
//     // Lote obligatorio: buscamos/creamos el lote por (org, producto, ciudad)
//     if (!data.ciudadId) {
//       throw new Error("El campo ciudadId (origen del lote) es obligatorio.");
//     }

//     // 2. BUSCAR O CREAR EL KARDEX (Total por almacén)
//     let kardex = await tx.kardex.findFirst({
//       where: {
//         productoId: data.productoId,
//         almacenId: data.almacenId,
//         organizacionId,
//       },
//     });

//     // Si el Kardex no existe...
//     if (!kardex) {
//       if (esEntrada) {
//         // ...y es una entrada, lo creamos. Esto sucede en el primer movimiento de un producto en un almacén.
//         kardex = await tx.kardex.create({
//           data: {
//             productoId: data.productoId,
//             almacenId: data.almacenId,
//             organizacionId,
//             // Inicializamos los valores numéricos
//             KExistenciaInicial: 0,
//             KEntradas: 0,
//             KValorEntradas: 0,
//             KSalidas: 0,
//             KValorSalidas: 0,
//             KExistenciaFin: 0,
//             KExistenciaMin: 0,
//             KExistenciaMax: 0,
//             KTiempoReposicion: 0,
//             KCostoUltimo: 0,
//             KCostoPromedio: 0,
//             KUltimoConteo: 0,
//             KNroTarjeta: "",
//             KUltimoDetalle: "",
//             usuario,
//             // TODO: QUITAR ESTE CAMPO:
//             orgSecuencia: 0,
//           },
//         });
//       } else {
//         // ...y es una salida, es un error porque no se puede dar salida a algo que nunca ha entrado.
//         throw new Error(
//           "No existe registro de Kardex para este producto en el almacén especificado."
//         );
//       }
//     }

//     // 2.1 BUSCAR/CREAR LOTE y KARDEX POR LOTE
//     const lote = await tx.lote.upsert({
//       where: {
//         organizacionId_productoId_ciudadId: {
//           organizacionId,
//           productoId: data.productoId,
//           ciudadId: data.ciudadId,
//         },
//       },
//       create: {
//         organizacionId,
//         productoId: data.productoId,
//         ciudadId: data.ciudadId,
//       },
//       update: {},
//     });

//     let kardexLote = await tx.kardexLote.findFirst({
//       where: {
//         productoId: data.productoId,
//         almacenId: data.almacenId,
//         loteId: lote.id,
//         organizacionId,
//       },
//     });

//     if (!kardexLote) {
//       if (esEntrada) {
//         kardexLote = await tx.kardexLote.create({
//           data: {
//             productoId: data.productoId,
//             almacenId: data.almacenId,
//             loteId: lote.id,
//             organizacionId,
//             KExistenciaInicial: 0,
//             KEntradas: 0,
//             KValorEntradas: 0,
//             KSalidas: 0,
//             KValorSalidas: 0,
//             KExistenciaFin: 0,
//             KCostoUltimo: 0,
//             KCostoPromedio: 0,
//             KUltimoConteo: 0,
//             usuario,
//             orgSecuencia: 0,
//           },
//         });
//       } else {
//         throw new Error(
//           "No existe registro de Kardex por lote (ciudad) para este producto en el almacén especificado."
//         );
//       }
//     }

//     // 3. Lógica de validación de existencias y actualización del Kardex (como antes)
//     // Se utiliza el 'kardex' que encontramos o acabamos de crear.
//     const KExistenciaFin = Number(kardex.KExistenciaFin);
//     const KCostoPromedio = Number(kardex.KCostoPromedio);

//     const KLExistenciaFin = Number(kardexLote.KExistenciaFin);
//     const KLCostoPromedio = Number(kardexLote.KCostoPromedio);

//     if (
//       !esEntrada &&
//       (KExistenciaFin < data.cantidad || KLExistenciaFin < data.cantidad)
//     ) {
//       throw new Error(
//         `No hay existencias suficientes. Stock actual almacén: ${KExistenciaFin}, por lote: ${KLExistenciaFin}`
//       );
//     }

//     const qty = Number(data.cantidad);
//     const unit = Number(data.costoPrecio ?? 0);

//     // 4. Actualización de saldos por almacén (KARDEX)
//     if (esEntrada) {
//       // COBOL: costo último se actualiza con el costo de la transacción
//       const nuevoCostoUltimo = unit;

//       await tx.kardex.update({
//         where: { id: kardex.id },
//         data: {
//           KEntradas: { increment: qty },
//           KValorEntradas: { increment: qty * unit },
//           KExistenciaFin: { increment: qty },
//           KCostoUltimo: nuevoCostoUltimo,
//           KCostoPromedio: nuevoCostoUltimo,
//           KMes: new Date(data.fecha).getMonth() + 1,
//           KAno: new Date(data.fecha).getFullYear(),
//           usuario,
//         },
//       });

//       const nuevoCostoUltimoLote = unit;

//       await tx.kardexLote.update({
//         where: { id: kardexLote.id },
//         data: {
//           KEntradas: { increment: qty },
//           KValorEntradas: { increment: qty * unit },
//           KExistenciaFin: { increment: qty },
//           KCostoUltimo: nuevoCostoUltimoLote,
//           KCostoPromedio: nuevoCostoUltimoLote,
//           KMes: new Date(data.fecha).getMonth() + 1,
//           KAno: new Date(data.fecha).getFullYear(),
//           usuario,
//         },
//       });
//     } else {
//       await tx.kardex.update({
//         where: { id: kardex.id },
//         data: {
//           KSalidas: { increment: qty },
//           // COBOL: valora con costo promedio/último actual
//           KValorSalidas: { increment: qty * KCostoPromedio },
//           KExistenciaFin: { decrement: qty },
//           KMes: new Date(data.fecha).getMonth() + 1,
//           KAno: new Date(data.fecha).getFullYear(),
//           usuario,
//         },
//       });

//       await tx.kardexLote.update({
//         where: { id: kardexLote.id },
//         data: {
//           KSalidas: { increment: qty },
//           KValorSalidas: { increment: qty * KLCostoPromedio },
//           KExistenciaFin: { decrement: qty },
//           KMes: new Date(data.fecha).getMonth() + 1,
//           KAno: new Date(data.fecha).getFullYear(),
//           usuario,
//         },
//       });
//     }

//     // 5. Conseguir siguiente orgSecuencia para MOVKAR
//     const maxSeq = await tx.movkar.aggregate({
//       where: { organizacionId },
//       _max: { orgSecuencia: true },
//     });
//     const nextSeq = Number(maxSeq._max.orgSecuencia || 0) + 1;

//     // 6. Crear el registro de movimiento en MOVKAR
//     const nuevoMovimiento = await tx.movkar.create({
//       data: {
//         kardexId: kardex.id,
//         tipoMovimientoId: data.tipoMovimientoId,
//         organizacionId,
//         loteId: lote.id,
//         proveedorId: data.proveedorId ?? null,
//         clienteId: data.clienteId ?? null,
//         almacenId: data.almacenId,
//         MVTipoIO: esEntrada ? 1 : 2,
//         MVClase: 0,
//         MVFecha: new Date(data.fecha),
//         MVPedido: 0,
//         MVNroDocumento: data.nroDocumento,
//         orgSecuencia: nextSeq,
//         MVCodigoProveedor: 0,
//         MVCantidad: qty,
//         MVCostoPrecio: unit,
//         MVDescuento: 0,
//         MVImpuesto: 0,
//         usuario,
//       },
//     });

//     return nuevoMovimiento;
//   });
// };

// export const listMovimientos = async (params: {
//   page?: number;
//   limit?: number;
//   productoId?: number;
//   tipoMovimientoId?: number;
//   nroDocumento?: number;
//   organizacionId: string;
// }) => {
//   const parsed = listMovimientosSchema.parse({
//     page: params.page,
//     limit: params.limit,
//     productoId: params.productoId,
//     tipoMovimientoId: params.tipoMovimientoId,
//     nroDocumento: params.nroDocumento,
//   });

//   const skip = (parsed.page - 1) * parsed.limit;

//   // Filtro por producto se hace via relación KARDEX -> productoId
//   const where: any = { organizacionId: params.organizacionId };
//   if (parsed.tipoMovimientoId) where.tipoMovimientoId = parsed.tipoMovimientoId;
//   if (parsed.nroDocumento) where.MVNroDocumento = parsed.nroDocumento as any;

//   const [items, total] = await prisma.$transaction([
//       prisma.movkar.findMany({
//       where,
//       include: {
//         TMovkar: true,
//         kardex: true,
//         proveedor: true,
//         cliente: true,
//         Almacen: true,
//       },
//       orderBy: { MVFecha: "desc" },
//       skip,
//       take: parsed.limit,
//     }),
//     prisma.movkar.count({ where }),
//   ]);

//   // Si filtran por producto, filtramos en memoria por el producto del kardex
//   const filtered = parsed.productoId
//     ? items.filter((m) => m.kardex.productoId === parsed.productoId)
//     : items;

//   return {
//     movimientos: filtered,
//     total: parsed.productoId ? filtered.length : total,
//     page: parsed.page,
//     limit: parsed.limit,
//   };
// };

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Movimiento, movimientosUtils } from "@/lib/api/movimientos";
import Link from "next/link";
import { Eye, MoreHorizontal, ArrowUpRight, ArrowDownLeft } from "lucide-react";
import { getPageNumbers } from "@/lib/utils";

interface MovementTableProps {
  movimientos: Movimiento[];
  isLoading: boolean;
  onViewDetails: (secuencial: number) => void;
  // Pagination props
  currentPage: number;
  totalPages: number;
  totalItems: number;
  onPageChange: (page: number) => void;
}

export const MovementTable = ({
  movimientos,
  isLoading,
  onViewDetails,
  currentPage,
  totalPages,
  totalItems,
  onPageChange,
}: MovementTableProps) => {
  // Loading skeleton
  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-16 w-full" />
        ))}
      </div>
    );
  }

  // Empty state
  if (!movimientos.length) {
    return (
      <div className="text-center py-12">
        <div className="mx-auto w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-4">
          <ArrowUpRight className="w-12 h-12 text-gray-400" />
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">
          No hay movimientos
        </h3>
        <p className="text-gray-500 mb-4">
          No se encontraron movimientos con los filtros aplicados.
        </p>
      </div>
    );
  }

  const pageNumbers = getPageNumbers(currentPage, totalPages);

  return (
    <div className="space-y-4">
      {/* Table */}
      <div className="rounded-md border overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-gray-50">
              <TableHead className="w-20">Sec.</TableHead>
              <TableHead className="w-24">Tipo</TableHead>
              <TableHead>Producto</TableHead>
              <TableHead className="w-28">Fecha</TableHead>
              <TableHead className="w-24">Lote</TableHead>
              <TableHead className="w-20 text-right">Cant.</TableHead>
              <TableHead className="w-28 text-right">Costo/Precio</TableHead>
              <TableHead className="w-32">Proveedor/Cliente</TableHead>
              <TableHead className="w-24">Doc.</TableHead>
              <TableHead className="w-20">Almacén</TableHead>
              <TableHead className="w-16 text-center">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {movimientos.map((movimiento) => (
              <TableRow key={movimiento.MVId} className="hover:bg-gray-50">
                {/* Secuencial */}
                <TableCell className="font-medium">
                  {movimiento.MVOrgSecuencia}
                </TableCell>

                {/* Tipo de Movimiento */}
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Badge
                      variant="secondary"
                      className={movimientosUtils.obtenerColorTipo(
                        movimiento.tmovkar.TTipo
                      )}
                    >
                      <span className="mr-1">
                        {movimiento.tmovkar.TTipo === 1 ? (
                          <ArrowUpRight className="w-3 h-3" />
                        ) : (
                          <ArrowDownLeft className="w-3 h-3" />
                        )}
                      </span>
                      {movimiento.tmovkar.TTipo === 1 ? "Entrada" : "Salida"}
                    </Badge>
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    {movimiento.tmovkar.TDescripcion}
                  </div>
                </TableCell>

                {/* Producto */}
                <TableCell>
                  <div className="max-w-48">
                    <div className="font-medium text-sm truncate">
                      {movimiento.invcaruni.CKDescripcion}
                    </div>
                    <div className="text-xs text-gray-500">
                      Ref: {movimiento.invcaruni.CKReferencia}
                    </div>
                  </div>
                </TableCell>

                {/* Fecha */}
                <TableCell className="text-sm">
                  {movimientosUtils.formatearFecha(movimiento.MVFecha)}
                </TableCell>

                {/* Lote */}
                <TableCell className="font-mono text-sm">
                  {movimiento.MVLoteId}
                </TableCell>

                {/* Cantidad */}
                <TableCell className="text-right font-mono">
                  {movimientosUtils.formatearCantidad(movimiento.MVCantidad)}
                </TableCell>

                {/* Costo/Precio */}
                <TableCell className="text-right font-mono text-sm">
                  {movimientosUtils.formatearMoneda(movimiento.MVCostoPrecio)}
                </TableCell>

                {/* Proveedor/Cliente */}
                <TableCell>
                  <div className="max-w-32">
                    {movimiento.mproved ? (
                      <div>
                        <div className="text-sm font-medium truncate">
                          {movimiento.mproved.MPDescripcion}
                        </div>
                        <div className="text-xs text-gray-500">
                          {movimiento.mproved.MPNro}
                        </div>
                      </div>
                    ) : movimiento.cltemae ? (
                      <div>
                        <div className="text-sm font-medium truncate">
                          {movimiento.cltemae.CNombreCliente}
                        </div>
                        <div className="text-xs text-gray-500">
                          {movimiento.cltemae.CNitCedula.toString()}
                        </div>
                      </div>
                    ) : (
                      <span className="text-gray-400 text-sm">-</span>
                    )}
                  </div>
                </TableCell>

                {/* Documento */}
                <TableCell className="font-mono text-sm">
                  {movimiento.MVNroDocumento}
                </TableCell>

                {/* Almacén */}
                <TableCell className="text-sm">
                  <div
                    className="max-w-20 truncate"
                    title={movimiento.almacen.ALNombre}
                  >
                    {movimiento.almacen.ALNombre}
                  </div>
                </TableCell>

                {/* Acciones */}
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" className="h-8 w-8 p-0">
                        <span className="sr-only">Abrir menú</span>
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48">
                      <DropdownMenuItem
                        onClick={() => onViewDetails(movimiento.MVOrgSecuencia)}
                        className="cursor-pointer"
                      >
                        <Eye className="mr-2 h-4 w-4" />
                        Ver detalles
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between px-2">
          <div className="text-sm text-muted-foreground">
            Mostrando {(currentPage - 1) * 10 + 1} a{" "}
            {Math.min(currentPage * 10, totalItems)} de {totalItems} movimientos
          </div>

          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  onClick={() => onPageChange(Math.max(1, currentPage - 1))}
                  className={
                    currentPage === 1
                      ? "pointer-events-none opacity-50"
                      : "cursor-pointer"
                  }
                />
              </PaginationItem>

              {pageNumbers.map((pageNumber, index) => (
                <PaginationItem key={index}>
                  {pageNumber === "..." ? (
                    <PaginationEllipsis />
                  ) : (
                    <PaginationLink
                      onClick={() => onPageChange(pageNumber as number)}
                      isActive={pageNumber === currentPage}
                      className="cursor-pointer"
                    >
                      {pageNumber}
                    </PaginationLink>
                  )}
                </PaginationItem>
              ))}

              <PaginationItem>
                <PaginationNext
                  onClick={() =>
                    onPageChange(Math.min(totalPages, currentPage + 1))
                  }
                  className={
                    currentPage === totalPages
                      ? "pointer-events-none opacity-50"
                      : "cursor-pointer"
                  }
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      )}
    </div>
  );
};

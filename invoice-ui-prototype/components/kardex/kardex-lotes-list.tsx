"use client";

import { useState } from "react";
import { useKardexLotesByKardexId } from "./hooks/useKardex";
import { KardexLote } from "@/lib/api/kardex";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Package, Search } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { getPageNumbers } from "@/lib/utils";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

interface KardexLotesListProps {
  kardexId: number;
  kardexDescription: string;
}

export function KardexLotesList({
  kardexId,
  kardexDescription,
}: KardexLotesListProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  // Handle page change
  const handlePageChange = (page: number) => {
    const params = new URLSearchParams(searchParams);
    params.set("page", page.toString());
    router.push(`${pathname}?${params.toString()}`);
  };

  // Handle search change with pagination reset
  const handleSearchChange = (newSearchTerm: string) => {
    setSearchTerm(newSearchTerm);
    const params = new URLSearchParams(searchParams);
    if (newSearchTerm) {
      params.set("search", newSearchTerm);
    } else {
      params.delete("search");
    }
    // Reset to first page when searching
    params.set("page", "1");
    router.push(`${pathname}?${params.toString()}`);
  };

  const {
    data: kardexLotesResponse,
    isLoading,
    error,
  } = useKardexLotesByKardexId(kardexId, {
    page: currentPage,
    search: searchTerm || undefined,
  });

  const kardexLotes = kardexLotesResponse?.data || [];
  const totalItems = kardexLotesResponse?.pagination.totalItems || 0;
  const totalPages = kardexLotesResponse?.pagination.totalPages || 0;

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Package className="h-5 w-5" />
            <span>Lotes de {kardexDescription}</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Error loading kardex lotes. Please try again.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center space-x-2 mb-5">
              <Package className="h-5 w-5" />
              <span>Lotes de {kardexDescription}</span>
            </CardTitle>
            <CardDescription>
              {totalItems} lote{totalItems !== 1 ? "s" : ""} encontrado
              {totalItems !== 1 ? "s" : ""}
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {/* Search */}
        <div className="mb-4">
          <div className="relative">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por ciudad..."
              value={searchTerm}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="pl-8"
            />
          </div>
        </div>

        {/* Kardex Lotes Table */}
        {isLoading ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="flex items-center space-x-4">
                <Skeleton className="h-4 w-[100px]" />
                <Skeleton className="h-4 w-[200px]" />
                <Skeleton className="h-4 w-[100px]" />
                <Skeleton className="h-4 w-[80px]" />
                <Skeleton className="h-4 w-[100px]" />
                <Skeleton className="h-4 w-[100px]" />
                <Skeleton className="h-4 w-[120px]" />
              </div>
            ))}
          </div>
        ) : kardexLotes.length === 0 ? (
          <div className="text-center py-8">
            <Package className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-sm text-muted-foreground">
              No se encontraron lotes para este kardex.
            </p>
          </div>
        ) : (
          <div className="overflow-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Grupo - Codigo</TableHead>
                  <TableHead>Descripcion</TableHead>
                  <TableHead>Unit</TableHead>
                  <TableHead>Lote</TableHead>
                  <TableHead>Ciudad</TableHead>
                  <TableHead>Existencia</TableHead>
                  {/* <TableHead>Entradas</TableHead>
                  <TableHead>Salidas</TableHead>
                  <TableHead>Costo Último</TableHead>
                  <TableHead>Costo Promedio</TableHead>
                  <TableHead>Fecha Última Entrada</TableHead> */}
                </TableRow>
              </TableHeader>
              <TableBody>
                {kardexLotes.map((lote: KardexLote) => (
                  <TableRow key={lote.KLId}>
                    <TableCell>
                      <div className="font-medium">
                        {lote.invcaruni.grupo.GNro} - {lote.invcaruni.CKCodigo}
                      </div>
                    </TableCell>

                    {/* Product */}
                    <TableCell>
                      <div>
                        <div className="font-medium">
                          {lote.invcaruni.CKDescripcion}
                        </div>
                        <div className="text-sm text-gray-500">
                          Ref: {lote.invcaruni.CKReferencia}
                        </div>
                      </div>
                    </TableCell>

                    {/* Unit */}
                    <TableCell>
                      <div className="font-medium">
                        {lote.invcaruni.unidadDeMedida.UMDescripcion}
                      </div>
                    </TableCell>

                    <TableCell className="font-medium">{lote.KLLote}</TableCell>
                    <TableCell>
                      {lote.ciudad.nombre}, {lote.ciudad.estado.pais.nombre}
                    </TableCell>

                    <TableCell className="text-blue-600 font-semibold">
                      {Number(lote.KLExistenciaFin).toFixed(2)}
                    </TableCell>
                    {/* 
                    <TableCell className="text-green-600">
                      +{Number(lote.KLEntradas).toFixed(2)}
                    </TableCell>
                    <TableCell className="text-red-600">
                      -{Number(lote.KLSalidas).toFixed(2)}
                    </TableCell>
                    <TableCell>
                      ${Number(lote.KLCostoUltimo).toFixed(2)}
                    </TableCell>
                    <TableCell>
                      ${Number(lote.KLCostoPromedio).toFixed(2)}
                    </TableCell>
                    <TableCell>
                      {new Date(lote.KLFechaUltimaEntrada).toLocaleDateString()}
                    </TableCell> */}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}

        {/* Pagination Controls */}
        <div className="flex flex-col-reverse gap-4 items-center justify-center p-4">
          <div className="text-sm text-muted-foreground">
            {totalItems === 0 ? (
              "No se encontraron lotes"
            ) : (
              <>
                Mostrando página {currentPage} de {totalPages}
              </>
            )}
          </div>

          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  onClick={() => handlePageChange(currentPage - 1)}
                  className={
                    currentPage <= 1 || totalPages <= 1
                      ? "pointer-events-none opacity-50"
                      : "cursor-pointer"
                  }
                />
              </PaginationItem>

              {getPageNumbers(totalPages, currentPage).map((page, index) => (
                <PaginationItem key={index}>
                  {page === "ellipsis" ? (
                    <PaginationEllipsis />
                  ) : (
                    <PaginationLink
                      onClick={() => handlePageChange(page as number)}
                      isActive={currentPage === page}
                      className="cursor-pointer"
                    >
                      {page}
                    </PaginationLink>
                  )}
                </PaginationItem>
              ))}

              <PaginationItem>
                <PaginationNext
                  onClick={() => handlePageChange(currentPage + 1)}
                  className={
                    currentPage >= totalPages || totalPages <= 1
                      ? "pointer-events-none opacity-50"
                      : "cursor-pointer"
                  }
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      </CardContent>
    </Card>
  );
}

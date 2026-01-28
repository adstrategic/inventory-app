"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Search, Edit, Eye, MoreHorizontal } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { type Kardex } from "@/lib/api/kardex";
import { Pagination } from "@/components/shared/pagination";

interface KardexTableProps {
  kardex: Kardex[];
  isLoading: boolean;
  onEdit: (kardex: Kardex) => void;
  onView: (kardex: Kardex) => void;
  currentPage: number;
  totalPages: number;
  totalItems: number;
  onPageChange: (page: number) => void;
}

export function KardexTable({
  kardex,
  isLoading,
  onEdit,
  onView,
  currentPage,
  totalPages,
  totalItems,
  onPageChange,
}: KardexTableProps) {
  const [searchTerm, setSearchTerm] = useState("");

  // Filter kardex based on search term
  const filteredKardex = kardex.filter((item) => {
    if (!searchTerm) return true;

    const searchLower = searchTerm.toLowerCase();
    return (
      item.invcaruni.CKDescripcion.toLowerCase().includes(searchLower) ||
      item.invcaruni.CKReferencia.toLowerCase().includes(searchLower) ||
      item.almacen.ALNombre.toLowerCase().includes(searchLower) ||
      item.KNroTarjeta.toLowerCase().includes(searchLower) ||
      item.KUltimoDetalle.toLowerCase().includes(searchLower)
    );
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-2 text-sm text-gray-600">Loading kardex...</p>
        </div>
      </div>
    );
  }

  if (kardex.length === 0) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center">
          <p className="text-lg font-medium text-gray-900">No kardex found</p>
          <p className="text-sm text-gray-600">
            No inventory records match your current filters.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
        <Input
          placeholder="Search kardex by product, reference, warehouse, or card number..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Grupo - Codigo</TableHead>
                <TableHead>Descripcion</TableHead>
                <TableHead>Unit</TableHead>
                <TableHead className="text-right">Inv Fis Final</TableHead>
                <TableHead className="text-right">Cto Promedio</TableHead>
                <TableHead className="text-right">
                  Valor Inv Cto Promedio
                </TableHead>
                {/* <TableHead className="text-right">Inv Fis Inicial</TableHead>
                <TableHead className="text-right">Entradas</TableHead>
                <TableHead className="text-right">Valor Entradas</TableHead>
                <TableHead className="text-right">Salidas</TableHead>
                <TableHead className="text-right">Valor Salidas</TableHead>
                <TableHead className="text-right">Cto Último</TableHead>
                <TableHead className="text-right">
                  Valor Inv Cto Promedio
                </TableHead> */}
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredKardex.map((item) => (
                <TableRow key={item.KId}>
                  {/* Grupo */}
                  <TableCell>
                    <div className="font-medium">
                      {item.invcaruni.grupo.GNro} - {item.invcaruni.CKCodigo}
                    </div>
                  </TableCell>

                  {/* Product */}
                  <TableCell>
                    <div>
                      <div className="font-medium">
                        {item.invcaruni.CKDescripcion}
                      </div>
                      <div className="text-sm text-gray-500">
                        Ref: {item.invcaruni.CKReferencia}
                      </div>
                    </div>
                  </TableCell>

                  {/* Unit */}
                  <TableCell>
                    <div className="font-medium">
                      {item.invcaruni.unidadDeMedida.UMDescripcion}
                    </div>
                  </TableCell>

                  {/* // Warehouse
                  <TableCell>
                    <div className="font-medium">{item.almacen.ALNombre}</div>
                  </TableCell> */}

                  {/* Inv Fis Final */}
                  <TableCell className="text-right">
                    <div className="font-mono font-semibold">
                      {Number(item.KExistenciaFin).toLocaleString("es-CO", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </div>
                  </TableCell>

                  {/* Cto Promedio */}
                  <TableCell className="text-right">
                    <div className="font-mono">
                      $
                      {Number(item.KCostoPromedio).toLocaleString("es-CO", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </div>
                  </TableCell>

                  {/* Valor Inv Cto Promedio */}
                  <TableCell className="text-right">
                    <div className="font-mono font-semibold text-purple-600">
                      $
                      {Number(item.KLValorCostoPromedio).toLocaleString(
                        "es-CO",
                        {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        }
                      )}
                    </div>
                  </TableCell>

                  {/* Actions */}
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => onView(item)}>
                          <Eye className="mr-2 h-4 w-4" />
                          View Details
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => onEdit(item)}>
                          <Edit className="mr-2 h-4 w-4" />
                          Edit Settings
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Pagination */}
      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={totalItems}
        onPageChange={onPageChange}
      />
    </div>
  );
}

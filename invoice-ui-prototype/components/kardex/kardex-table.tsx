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
                <TableHead>Product</TableHead>
                <TableHead>Reference</TableHead>
                <TableHead>Warehouse</TableHead>
                <TableHead>Current Stock</TableHead>
                <TableHead>Min/Max</TableHead>
                <TableHead>Card Number</TableHead>
                <TableHead>Last Detail</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredKardex.map((item) => (
                <TableRow key={item.KId}>
                  <TableCell>
                    <div>
                      <div className="font-medium">
                        {item.invcaruni.CKDescripcion}
                      </div>
                      <div className="text-sm text-gray-500">
                        Group: {item.invcaruni.grupo.GDescripcion}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">
                      {item.invcaruni.CKReferencia}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div>
                      <div className="font-medium">{item.almacen.ALNombre}</div>
                      <div className="text-sm text-gray-500">
                        {item.almacen.ciudad.CINombre},{" "}
                        {item.almacen.ciudad.pais.PANombre}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-right">
                      <div className="font-medium">
                        {item.KExistenciaFin.toFixed(2)}
                      </div>
                      <div className="text-sm text-gray-500">
                        {item.invcaruni.unidadDeMedida.UMSimbolo}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-center">
                      <div className="text-sm">
                        <span className="text-red-600">
                          {item.KExistenciaMin}
                        </span>
                        {" / "}
                        <span className="text-green-600">
                          {item.KExistenciaMax}
                        </span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary">
                      {item.KNroTarjeta || "N/A"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div
                      className="max-w-[150px] truncate"
                      title={item.KUltimoDetalle}
                    >
                      {item.KUltimoDetalle || "No details"}
                    </div>
                  </TableCell>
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

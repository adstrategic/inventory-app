// Next.js
import Link from "next/link";

// Icons
import { Edit, Eye, MoreHorizontal, Trash2 } from "lucide-react";

// Types
import type { Vendedor } from "../types/server-types";

// UI Components
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { TablePagination } from "@/components/shared/TablePagination";
import {
  SortableTableHead,
  type SortOrder,
} from "@/components/shared/SortableTableHead";

export type VendedorSortKey = "VNombre" | "VNitCedula" | "VTelefono" | "VCorreo";

interface VendedorTableProps {
  vendedores: Vendedor[];
  isLoading: boolean;
  onEdit: (vendedor: Vendedor) => void;
  onDelete: (id: number, descripcion: string) => void;
  currentPage: number;
  totalPages: number;
  totalItems: number;
  onPageChange: (page: number) => void;
  sortBy?: VendedorSortKey;
  sortOrder: SortOrder;
  onSort: (key: VendedorSortKey, order?: SortOrder) => void;
}

export const VendedorTable = ({
  vendedores,
  isLoading,
  onEdit,
  onDelete,
  currentPage,
  totalPages,
  totalItems,
  onPageChange,
  sortBy,
  sortOrder,
  onSort,
}: VendedorTableProps) => {
  if (isLoading) {
    return (
      <div className="space-y-4">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="flex items-center space-x-4 p-4">
            <Skeleton className="h-12 w-12 rounded-full" />
            <div className="flex items-center space-x-4">
              <div className="space-y-2">
                <Skeleton className="h-4 w-[250px]" />
                <Skeleton className="h-4 w-[200px]" />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (vendedores.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        No vendors found
      </div>
    );
  }

  return (
    <div className="py-4">
      <div className="overflow-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <SortableTableHead
                label="Name"
                columnKey="VNombre"
                sortBy={sortBy}
                sortOrder={sortOrder}
                onSort={onSort}
              />
              <SortableTableHead
                label="NIT/Cedula"
                columnKey="VNitCedula"
                sortBy={sortBy}
                sortOrder={sortOrder}
                onSort={onSort}
              />
              <SortableTableHead
                label="Phone"
                columnKey="VTelefono"
                sortBy={sortBy}
                sortOrder={sortOrder}
                onSort={onSort}
              />
              <SortableTableHead
                label="Email"
                columnKey="VCorreo"
                sortBy={sortBy}
                sortOrder={sortOrder}
                onSort={onSort}
              />
              <TableHead className="w-[80px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {vendedores.map((vendedor) => (
              <TableRow key={vendedor.VId}>
                <TableCell className="font-medium">
                  {vendedor.VNombre}
                </TableCell>
                <TableCell>{vendedor.VNitCedula}</TableCell>
                <TableCell>{vendedor.VTelefono}</TableCell>
                <TableCell>{vendedor.VCorreo}</TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreHorizontal className="h-4 w-4" />
                        <span className="sr-only">Open Menu</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem asChild>
                        <Link
                          className="text-green-800"
                          href={`/vendors/${vendedor.VOrgSecuencia}`}
                        >
                          <Eye className="h-4 w-4 mr-2" />
                          View details
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => onEdit(vendedor)}>
                        <Edit className="h-4 w-4 mr-2" />
                        Edit
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        className="text-red-600"
                        onClick={() => onDelete(vendedor.VId, vendedor.VNombre)}
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <TablePagination
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={totalItems}
        onPageChange={onPageChange}
        emptyMessage="No vendors found"
        itemLabel="vendors"
      />
    </div>
  );
};

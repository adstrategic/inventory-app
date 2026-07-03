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
import { Cliente } from "@/features/clients";
import { Skeleton } from "@/components/ui/skeleton";
import Link from "next/link";
import { Edit, Eye, MoreHorizontal, Trash2 } from "lucide-react";
import { TablePagination } from "../../../components/shared/TablePagination";
import {
  SortableTableHead,
  type SortOrder,
} from "@/components/shared/SortableTableHead";

export type ClientSortKey =
  | "CFechaIngreso"
  | "CRazonSocial"
  | "CNombreCliente"
  | "CNitCedula"
  | "city"
  | "CTelefono1"
  | "CCorreo1";

interface ClientTableProps {
  clientes: Cliente[];
  isLoading: boolean;
  onEdit: (sequence: number) => void;
  onDelete: (id: number, descripcion: string, sequence: number) => void;
  currentPage: number;
  totalPages: number;
  totalItems: number;
  onPageChange: (page: number) => void;
  sortBy: ClientSortKey;
  sortOrder: SortOrder;
  onSort: (key: ClientSortKey, order?: SortOrder) => void;
}

const formatRegistrationDate = (value: string) =>
  new Date(value).toLocaleDateString();

export const ClientTable = ({
  clientes,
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
}: ClientTableProps) => {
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

  if (clientes.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        No clients found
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
                label="Registration date"
                columnKey="CFechaIngreso"
                sortBy={sortBy}
                sortOrder={sortOrder}
                onSort={onSort}
              />
              <SortableTableHead
                label="Business Name"
                columnKey="CRazonSocial"
                sortBy={sortBy}
                sortOrder={sortOrder}
                onSort={onSort}
              />
              <SortableTableHead
                label="Contact Name"
                columnKey="CNombreCliente"
                sortBy={sortBy}
                sortOrder={sortOrder}
                onSort={onSort}
              />
              <SortableTableHead
                label="NIT/ID"
                columnKey="CNitCedula"
                sortBy={sortBy}
                sortOrder={sortOrder}
                onSort={onSort}
              />
              <SortableTableHead
                label="City"
                columnKey="city"
                sortBy={sortBy}
                sortOrder={sortOrder}
                onSort={onSort}
              />
              <SortableTableHead
                label="Phone"
                columnKey="CTelefono1"
                sortBy={sortBy}
                sortOrder={sortOrder}
                onSort={onSort}
              />
              <SortableTableHead
                label="Email"
                columnKey="CCorreo1"
                sortBy={sortBy}
                sortOrder={sortOrder}
                onSort={onSort}
              />
              <TableHead className="w-[80px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {clientes.map((cliente) => (
              <TableRow key={cliente.CId}>
                <TableCell>
                  {formatRegistrationDate(cliente.CFechaIngreso)}
                </TableCell>
                <TableCell className="font-medium">
                  {cliente.CRazonSocial}
                </TableCell>
                <TableCell>{cliente.CNombreCliente}</TableCell>
                <TableCell>{cliente.CNitCedula}</TableCell>
                <TableCell>{cliente.ciudad.nombre}</TableCell>
                <TableCell>{cliente.CTelefono1}</TableCell>
                <TableCell>{cliente.CCorreo1}</TableCell>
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
                          href={`/clients/${cliente.COrgSecuencia}`}
                        >
                          <Eye className="h-4 w-4 mr-2" />
                          View details
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => onEdit(cliente.COrgSecuencia)}
                      >
                        <Edit className="h-4 w-4 mr-2" />
                        Edit
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        className="text-red-600"
                        onClick={() =>
                          onDelete(
                            cliente.CId,
                            cliente.CRazonSocial,
                            cliente.COrgSecuencia,
                          )
                        }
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
        emptyMessage="No clients found"
        itemLabel="clients"
      />
    </div>
  );
};

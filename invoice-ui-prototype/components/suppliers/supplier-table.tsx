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
import { MoreHorizontal } from "lucide-react";
import { Proveedor } from "@/lib/api/proveedores";
import { Skeleton } from "@/components/ui/skeleton";

interface SupplierTableProps {
  proveedores: Proveedor[];
  isLoading: boolean;
  onEdit: (proveedor: Proveedor) => void;
  onDelete: (id: string, descripcion: string) => void;
}

export const SupplierTable = ({
  proveedores,
  isLoading,
  onEdit,
  onDelete,
}: SupplierTableProps) => {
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

  if (proveedores.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        No suppliers found
      </div>
    );
  }

  return (
    <div className="overflow-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Responsible</TableHead>
            <TableHead>Description</TableHead>
            <TableHead>Country</TableHead>
            <TableHead>Phone</TableHead>
            <TableHead>Email</TableHead>
            <TableHead className="w-[80px]"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {proveedores.map((proveedor) => (
            <TableRow key={proveedor.id}>
              <TableCell className="font-medium">
                {proveedor.MPResponsable}
              </TableCell>
              <TableCell>{proveedor.MPDescripcion}</TableCell>
              <TableCell>{proveedor.Ciudad.estado.pais.nombre}</TableCell>
              <TableCell>{proveedor.MPTelefono}</TableCell>
              <TableCell>{proveedor.MPCorreo}</TableCell>
              <TableCell>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <MoreHorizontal className="h-4 w-4" />
                      <span className="sr-only">Open Menu</span>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => onEdit(proveedor)}>
                      Edit
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      className="text-red-600"
                      onClick={() =>
                        onDelete(proveedor.MPNro, proveedor.MPDescripcion)
                      }
                    >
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
  );
};

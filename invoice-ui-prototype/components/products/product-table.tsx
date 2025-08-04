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
import { Producto } from "@/lib/api/productos";
import { Skeleton } from "@/components/ui/skeleton";

interface ProductTableProps {
  productos: Producto[];
  isLoading: boolean;
  onEdit: (producto: Producto) => void;
  onDelete: (id: number, descripcion: string) => void;
}

export const ProductTable = ({
  productos,
  isLoading,
  onEdit,
  onDelete,
}: ProductTableProps) => {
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

  if (productos.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        No products found
      </div>
    );
  }

  return (
    <div className="overflow-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Code</TableHead>
            <TableHead>Description</TableHead>
            <TableHead>Group</TableHead>
            <TableHead>Unit</TableHead>
            <TableHead>Public Price</TableHead>
            <TableHead>Sale Price 1</TableHead>
            <TableHead>Sale Price 2</TableHead>
            <TableHead>VAT</TableHead>
            <TableHead className="w-[80px]"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {productos.map((producto) => (
            <TableRow key={producto.id}>
              <TableCell className="font-medium">{producto.CKCodigo}</TableCell>
              <TableCell>{producto.CKDescripcion}</TableCell>
              <TableCell>{producto.grupo.descripcion}</TableCell>
              <TableCell>{producto.unidadDeMedida.nombre}</TableCell>
              <TableCell>${producto.CKPrecioPublico}</TableCell>
              <TableCell>${producto.CKPrecioVenta1}</TableCell>
              <TableCell>${producto.CKPrecioVenta2}</TableCell>
              <TableCell>{producto.CKIva}%</TableCell>
              <TableCell>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <MoreHorizontal className="h-4 w-4" />
                      <span className="sr-only">Open Menu</span>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => onEdit(producto)}>
                      Edit
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      className="text-red-600"
                      onClick={() =>
                        onDelete(producto.id, producto.CKDescripcion)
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

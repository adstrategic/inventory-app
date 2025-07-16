"use client";

import { useState } from "react";
import Link from "next/link";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

type NewAction = {
  title: string;
  href: string;
};

type NewCategory = {
  title: string;
  actions: NewAction[];
};

const newCategories: NewCategory[] = [
  {
    title: "CLIENTES",
    actions: [
      { title: "Factura", href: "/create-invoice" },
      { title: "Recibir pago", href: "#" },
      { title: "Cotización", href: "#" },
      { title: "Nota de crédito", href: "#" },
      { title: "Recibo de venta", href: "#" },
      { title: "Recibo de reembolso", href: "#" },
      { title: "Crédito demorado", href: "#" },
      { title: "Cobro diferido", href: "#" },
      { title: "Agregar cliente", href: "#" },
    ],
  },
  {
    title: "PROVEEDORES",
    actions: [
      { title: "Gasto", href: "#" },
      { title: "Cheque", href: "#" },
      { title: "Factura de proveedor", href: "#" },
      { title: "Pagar facturas de proveedores", href: "#" },
      { title: "Orden de compra", href: "#" },
      { title: "Crédito de proveedor", href: "#" },
      { title: "Crédito de tarjeta de crédito", href: "#" },
      { title: "Agregar proveedor", href: "#" },
    ],
  },
  {
    title: "EQUIPO",
    actions: [
      { title: "Actividad de una sola vez", href: "#" },
      { title: "Hoja de horas semanal", href: "#" },
    ],
  },
  {
    title: "OTRO",
    actions: [
      { title: "Depósito bancario", href: "#" },
      { title: "Transferencia", href: "#" },
      { title: "Asiento de diario", href: "#" },
      { title: "Resumen", href: "#" },
      { title: "Ajuste de cantidad de inventario", href: "#" },
      { title: "Saldar tarjeta de crédito", href: "#" },
      { title: "Agregar producto/servicio", href: "#" },
    ],
  },
];

export function NewModal() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        variant="outline"
        className="mx-4 mb-4 justify-start gap-2 border-dashed hover:text-[#28bec4]"
        onClick={() => setOpen(true)}
      >
        <span className="text-lg">+</span>
        <span>New</span>
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-4xl p-0">
          <div className="grid grid-cols-4 gap-6 p-6">
            {newCategories.map((category) => (
              <div key={category.title}>
                <h3 className="font-medium text-gray-500 mb-4">
                  {category.title}
                </h3>
                <ul className="space-y-3">
                  {category.actions.map((action) => (
                    <li key={action.title}>
                      <Link
                        href={action.href}
                        className="text-gray-700 hover:text-blue-500 hover:underline"
                        onClick={() => setOpen(false)}
                      >
                        {action.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="flex justify-end border-t p-4">
            <Button
              variant="link"
              className="text-blue-500"
              onClick={() => setOpen(false)}
            >
              Mostrar menos
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

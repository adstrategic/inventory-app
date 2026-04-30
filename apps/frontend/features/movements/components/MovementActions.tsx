"use client";

import { Button } from "@/components/ui/button";
import { Plus, FileText, Download } from "lucide-react";

interface MovementActionsProps {
  onOpenCreateModal: () => void;
}

export function MovementActions({ onOpenCreateModal }: MovementActionsProps) {
  return (
    <div className="flex items-center gap-2">
      {/* Exportar (futuro) */}
      {/* TODO: hacer exportaciones */}
      {/* <Button variant="outline" size="sm" disabled>
        <Download className="h-4 w-4 mr-2" />
        Exportar
      </Button> */}

      {/* Reportes (futuro) */}
      {/* <Button variant="outline" size="sm" disabled>
        <FileText className="h-4 w-4 mr-2" />
        Reportes
      </Button> */}

      {/* Crear movimiento */}
      <Button onClick={onOpenCreateModal} size="sm">
        <Plus className="h-4 w-4 mr-2" />
        New Movement
      </Button>
    </div>
  );
}

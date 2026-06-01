"use client";

import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { usePeriodo } from "@/lib/context/periodo-context";

interface MovementActionsProps {
  onOpenCreateModal: () => void;
}

export function MovementActions({ onOpenCreateModal }: MovementActionsProps) {
  const { cerrado } = usePeriodo();

  return (
    <div className="flex items-center gap-2">
      <Button
        onClick={onOpenCreateModal}
        size="sm"
        disabled={cerrado}
        title={cerrado ? "This period is closed" : undefined}
      >
        <Plus className="h-4 w-4 mr-2" />
        New Movement
      </Button>
    </div>
  );
}

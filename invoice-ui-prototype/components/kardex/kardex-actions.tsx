"use client";

import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

interface KardexActionsProps {
  onOpenCreateModal: () => void;
}

export function KardexActions({ onOpenCreateModal }: KardexActionsProps) {
  return (
    <Button onClick={onOpenCreateModal}>
      <Plus className="mr-2 h-4 w-4" />
      New Kardex
    </Button>
  );
}

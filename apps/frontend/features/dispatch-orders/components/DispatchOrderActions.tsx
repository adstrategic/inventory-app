"use client";

import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import Link from "next/link";
import { usePeriodo } from "@/lib/context/periodo-context";

interface DispatchOrderActionsProps {}

export function DispatchOrderActions({}: DispatchOrderActionsProps) {
  const { cerrado } = usePeriodo();

  return (
    <div className="flex gap-2">
      {cerrado ? (
        <Button className="gap-2" disabled title="This period is closed">
          <Plus className="h-4 w-4" />
          Create Dispatch Order
        </Button>
      ) : (
        <Button asChild className="gap-2">
          <Link href="/dispatch-orders/create">
            <Plus className="h-4 w-4" />
            Create Dispatch Order
          </Link>
        </Button>
      )}
    </div>
  );
}

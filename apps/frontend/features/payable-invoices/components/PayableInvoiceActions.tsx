"use client";

import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import Link from "next/link";
import { usePeriodo } from "@/lib/context/periodo-context";

export function PayableInvoiceActions() {
  const { cerrado } = usePeriodo();

  return (
    <div className="flex gap-2">
      {cerrado ? (
        <Button className="gap-2" disabled title="This period is closed">
          <Plus className="h-4 w-4" />
          Register invoice
        </Button>
      ) : (
        <Button asChild className="gap-2">
          <Link href="/accounts-payable/register">
            <Plus className="h-4 w-4" />
            Register invoice
          </Link>
        </Button>
      )}
    </div>
  );
}

import { Button } from "@/components/ui/button";
import { ArrowLeft, Download, Loader2 } from "lucide-react";
import Link from "next/link";

interface FormHeaderProps {
  title: string;
  description: string;
  backHref?: string;
  backLabel?: string;
}

/**
 * Generic form header component with title, description, and optional back button.
 * Single Responsibility: Header UI presentation
 */
export function FormHeader({
  title,
  description,
  backHref,
  backLabel = "Back",
}: FormHeaderProps) {
  return (
    <div className="flex items-center justify-between">
      <div className="space-y-2">
        <h2 className="text-lg font-semibold">{title}</h2>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      {/* {backHref && (
        <Button variant="outline" asChild>
          <Link href={backHref}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            {backLabel}
          </Link>
        </Button>
      )} */}

      <div className="flex gap-4 justify-end">
        <Button variant="outline" asChild>
          <Link href="/balance-invoices">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Balance Invoices
          </Link>
        </Button>
      </div>
    </div>
  );
}

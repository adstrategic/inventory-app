"use client";

import {
  ArrowDown,
  ChevronRight,
  DollarSign,
  LayoutTemplate,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { PreviewTab } from "../types";

interface PreviewPanelProps {
  onOpenPreview: (tab: PreviewTab) => void;
}

export function PreviewPanel({ onOpenPreview }: PreviewPanelProps) {
  return (
    <Card className="min-w-0 overflow-hidden">
      <CardHeader className="pb-2">
        <div className="flex min-w-0 items-start justify-between gap-2">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-primary">
              Preview
            </p>
            <CardTitle className="mt-1 text-base">Document to send</CardTitle>
          </div>
          <Badge variant="secondary" className="text-[10px] font-normal">
            2 options
          </Badge>
        </div>
        <p className="text-xs text-muted-foreground">
          Review how your customers will see this information before sending.
        </p>
      </CardHeader>
      <CardContent className="space-y-2">
        <button
          type="button"
          onClick={() => onOpenPreview("intro")}
          className="flex w-full items-center gap-3 rounded-lg border p-3 text-left transition-colors hover:bg-muted/40"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
            <LayoutTemplate className="h-4 w-4" />
          </span>
          <span className="min-w-0 flex-1">
            <strong className="block text-sm">View presentation</strong>
            <small className="text-xs text-muted-foreground">
              Company introduction
            </small>
          </span>
          <ChevronRight className="h-4 w-4 text-muted-foreground" />
        </button>

        <button
          type="button"
          onClick={() => onOpenPreview("prices")}
          className="flex w-full items-center gap-3 rounded-lg border p-3 text-left transition-colors hover:bg-muted/40"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300">
            <DollarSign className="h-4 w-4" />
          </span>
          <span className="min-w-0 flex-1">
            <strong className="block text-sm">View price update</strong>
            <small className="text-xs text-muted-foreground">
              Catalog and updated prices
            </small>
          </span>
          <ChevronRight className="h-4 w-4 text-muted-foreground" />
        </button>

        <Button
          type="button"
          variant="link"
          className="mx-auto flex h-auto p-0 text-xs"
          onClick={() => onOpenPreview("intro")}
        >
          Open full preview
          <ArrowDown className="ml-1.5 h-3.5 w-3.5" />
        </Button>
      </CardContent>
    </Card>
  );
}

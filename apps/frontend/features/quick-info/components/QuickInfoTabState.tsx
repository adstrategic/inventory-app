"use client";

import React from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

interface QuickInfoTabStateProps {
  loading: boolean;
  error: unknown;
  onRetry: () => void;
  /** Number of KPI tiles this tab shows, so the skeleton keeps its geometry. */
  kpiCount: number;
  /** Number of card blocks below the KPI strip. */
  cardCount?: number;
  children: React.ReactNode;
}

/**
 * Loading / error gate shared by the five Quick Info tabs. The skeleton mirrors
 * each tab's KPI strip and card stack so the layout does not jump when the data
 * lands.
 */
export function QuickInfoTabState({
  loading,
  error,
  onRetry,
  kpiCount,
  cardCount = 2,
  children,
}: QuickInfoTabStateProps) {
  if (loading) {
    return (
      <div className="flex flex-col gap-6">
        <div
          className={cn(
            "grid grid-cols-1 gap-4",
            kpiCount === 3 ? "md:grid-cols-3" : "md:grid-cols-2 xl:grid-cols-4",
          )}
        >
          {Array.from({ length: kpiCount }).map((_, i) => (
            <div
              key={i}
              className="bg-[#EBF5F0] border border-[#D1EDE0] border-l-[4px] border-l-[#1B5E3C] rounded-xl p-5 shadow-sm"
            >
              <Skeleton className="h-3 w-28 mb-3 bg-[#D1EDE0]" />
              <Skeleton className="h-7 w-24 mb-2 bg-[#D1EDE0]" />
              <Skeleton className="h-3 w-32 bg-[#D1EDE0]" />
            </div>
          ))}
        </div>

        {Array.from({ length: cardCount }).map((_, i) => (
          <div
            key={i}
            className="rounded-xl border border-[#D1EDE0] shadow-sm bg-white p-5"
          >
            <Skeleton className="h-4 w-48 mb-5" />
            <div className="flex flex-col gap-4">
              {Array.from({ length: 5 }).map((__, row) => (
                <div key={row} className="flex items-center gap-4">
                  <Skeleton className="h-3 w-32" />
                  <Skeleton className="h-3 flex-1" />
                  <Skeleton className="h-3 w-16" />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-[#D1EDE0] shadow-sm bg-white p-10 flex flex-col items-center text-center gap-3">
        <AlertTriangle size={24} className="text-[#FF4757]" />
        <div className="text-[15px] font-bold text-[#0A2E1E]">
          Could not load this data
        </div>
        <div className="text-[12px] text-gray-500 max-w-md">
          {error instanceof Error
            ? error.message
            : "The server did not respond as expected."}
        </div>
        <button
          onClick={onRetry}
          className="mt-2 flex items-center gap-2 text-[12px] font-medium text-[#4CAF80] hover:text-[#1B5E3C] transition-colors"
        >
          <RefreshCw size={14} /> Try again
        </button>
      </div>
    );
  }

  return <>{children}</>;
}

/** Placeholder for a card whose list came back empty. */
export function QuickInfoEmptyRow({ message }: { message: string }) {
  return (
    <div className="p-6 text-center text-[12px] text-gray-500">{message}</div>
  );
}

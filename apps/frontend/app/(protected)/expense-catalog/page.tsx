"use client";

import { LayoutWrapper } from "@/components/layout-wrapper";
import { ExpensesCatalogContent } from "@/features/catalogo-gastos";
import { SuspenseFallback } from "@/components/loading-component";
import { Suspense } from "react";

export default function ExpenseCatalogPage() {
  return (
    <LayoutWrapper pageTitle="Expense Catalog">
      <Suspense fallback={<SuspenseFallback />}>
        <ExpensesCatalogContent />
      </Suspense>
    </LayoutWrapper>
  );
}

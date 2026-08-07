import { LayoutWrapper } from "@/components/layout-wrapper";
import { ExpensesCatalogDetail } from "@/features/catalogo-gastos";
import { notFound } from "next/navigation";

interface ExpensePageProps {
  params: Promise<{
    sequence: string;
  }>;
}

export default async function ExpensePage({ params }: ExpensePageProps) {
  const { sequence } = await params;

  if (!sequence) {
    notFound();
  }

  return (
    <LayoutWrapper pageTitle="Expense details">
      <ExpensesCatalogDetail expenseSecuencia={sequence} />
    </LayoutWrapper>
  );
}

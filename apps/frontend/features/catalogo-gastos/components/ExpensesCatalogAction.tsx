import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

interface ExpensesCatalogActionProps {
  onOpenCreateModal: () => void;
}

export const ExpensesCatalogAction = ({
  onOpenCreateModal,
}: ExpensesCatalogActionProps) => {
  return (
    <Button className="" onClick={onOpenCreateModal}>
      <Plus className="mr-2 h-4 w-4" />
      New Expense
    </Button>
  );
};

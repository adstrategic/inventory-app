import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

interface ProductActionsProps {
  onOpenCreateModal: () => void;
}

export const ProductActions = ({ onOpenCreateModal }: ProductActionsProps) => {
  return (
    <Button
      className="bg-blue-600 hover:bg-blue-700"
      onClick={onOpenCreateModal}
    >
      <Plus className="mr-2 h-4 w-4" />
      New Product
    </Button>
  );
};

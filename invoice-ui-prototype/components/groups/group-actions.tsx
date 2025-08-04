import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

interface GroupActionsProps {
  onOpenCreateModal: () => void;
}

export const GroupActions = ({ onOpenCreateModal }: GroupActionsProps) => {
  return (
    <Button
      className="bg-blue-600 hover:bg-blue-700"
      onClick={onOpenCreateModal}
    >
      <Plus className="mr-2 h-4 w-4" />
      New Group
    </Button>
  );
};

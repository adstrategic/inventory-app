import { Button } from "@/components/ui/button";
import { Mail, Plus } from "lucide-react";

interface SupplierActionsProps {
  onOpenCreateModal: () => void;
  onOpenInviteDialog: () => void;
}

export const SupplierActions = ({
  onOpenCreateModal,
  onOpenInviteDialog,
}: SupplierActionsProps) => {
  return (
    <div className="flex flex-wrap gap-2">
      <Button
        className="bg-green-600 hover:bg-green-700"
        onClick={onOpenCreateModal}
      >
        <Plus className="mr-2 h-4 w-4" />
        New Supplier
      </Button>
      <Button variant="outline" onClick={onOpenInviteDialog} className="gap-2">
        <Mail className="h-4 w-4" />
        Invite supplier
      </Button>
    </div>
  );
};

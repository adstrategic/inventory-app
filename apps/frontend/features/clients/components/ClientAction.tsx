import { Button } from "@/components/ui/button";
import { Plus, Mail } from "lucide-react";

interface ClientActionsProps {
  onOpenCreateModal: () => void;
  onOpenInviteDialog: () => void;
}

export function ClientActions({
  onOpenCreateModal,
  onOpenInviteDialog,
}: ClientActionsProps) {
  return (
    <div className="flex flex-wrap gap-2">
      <Button onClick={onOpenCreateModal} className="gap-2">
        <Plus className="h-4 w-4" />
        Add Client
      </Button>
      <Button variant="outline" onClick={onOpenInviteDialog} className="gap-2">
        <Mail className="h-4 w-4" />
        Invite client
      </Button>

      {/* Secondary Actions */}
      {/* TODO: Implement export and import functionality */}
      {/* <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="icon">
            <Download className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={handleExport}>
            <Download className="h-4 w-4 mr-2" />
            Export Clients
          </DropdownMenuItem>
          <DropdownMenuItem onClick={handleImport}>
            <Upload className="h-4 w-4 mr-2" />
            Import Clients
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu> */}
    </div>
  );
}

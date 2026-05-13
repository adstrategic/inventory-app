// Icons
import { Plus, Download, Upload, Mail } from "lucide-react";

// UI Components
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface VendedorActionsProps {
  onOpenCreateModal: () => void;
  onOpenInviteDialog: () => void;
}

export function VendedorActions({
  onOpenCreateModal,
  onOpenInviteDialog,
}: VendedorActionsProps) {
  const handleExport = () => {
    // TODO: Implement export functionality
    console.log("Export vendors");
  };

  const handleImport = () => {
    // TODO: Implement import functionality
    console.log("Import vendors");
  };

  return (
    <div className="flex gap-2">
      {/* Primary Action - Create Vendedor */}
      <Button onClick={onOpenCreateModal} className="gap-2">
        <Plus className="h-4 w-4" />
        Add Vendor
      </Button>
      <Button variant="outline" onClick={onOpenInviteDialog} className="gap-2">
        <Mail className="h-4 w-4" />
        Invite vendor
      </Button>

      {/* Secondary Actions */}
      {/* <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="icon">
            <Download className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={handleExport}>
            <Download className="h-4 w-4 mr-2" />
            Export Vendors
          </DropdownMenuItem>
          <DropdownMenuItem onClick={handleImport}>
            <Upload className="h-4 w-4 mr-2" />
            Import Vendors
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu> */}
    </div>
  );
}

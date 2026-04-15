"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
} from "@/components/ui/command";
import { Check, ChevronsUpDown, Download, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useClienteSelector } from "@/components/shared/selectors/hooks/useClienteSelector";
import type { Cliente } from "@/features/clients";
import { useToast } from "@/hooks/use-toast";
import { facturaApi, useFacturaQueries } from "../services/factura-api";

interface DownloadStatementTestDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/** TODO(test): remove — dev-only statement PDF download. */
export function DownloadStatementTestDialog({
  open,
  onOpenChange,
}: DownloadStatementTestDialogProps) {
  const [isDownloading, setIsDownloading] = useState(false);
  const { toast } = useToast();
  const queries = useFacturaQueries();

  const { data: outstandingClienteIds = [], isFetching: isOutstandingLoading } =
    useQuery({
      queryKey: queries.keys.statementOutstandingClients(),
      queryFn: () => facturaApi.obtenerClienteIdsConSaldoPendiente(),
      enabled: open,
    });

  const {
    openClientes,
    clientes,
    loadingClientes,
    hasUserInteracted,
    isFetched,
    selectedCliente,
    handleClienteSearch,
    handleClienteSelect,
    toggleClientePopover,
    clienteQuery,
  } = useClienteSelector(null);

  const filteredClientes = clientes.filter((c) =>
    (outstandingClienteIds ?? []).includes(c.CId),
  );

  const handleDownload = async () => {
    if (!selectedCliente) {
      toast({
        title: "Validation error",
        description: "Please select a customer.",
        variant: "destructive",
      });
      return;
    }

    setIsDownloading(true);
    try {
      await facturaApi.downloadStatementPDF(selectedCliente.CId);
      toast({
        title: "Statement downloaded",
        description: "The PDF should appear in your downloads folder.",
      });
      onOpenChange(false);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to download statement.";
      toast({
        title: "Error",
        description: message,
        variant: "destructive",
      });
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Download statement (test)</DialogTitle>
          <DialogDescription>
            Pick a customer with outstanding balance to download the statement
            PDF. Set PDF_PROVIDER_STATEMENT=service (or PDF_PROVIDER=service) on
            the inventory API to use Puppeteer via pdf-service.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label>Customer</Label>
            <Popover open={openClientes} onOpenChange={toggleClientePopover}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  role="combobox"
                  aria-expanded={openClientes}
                  className={cn(
                    "w-full justify-between text-left font-normal",
                    !selectedCliente && "text-muted-foreground",
                  )}
                  type="button"
                >
                  {selectedCliente
                    ? selectedCliente.CRazonSocial
                    : "Select customer..."}
                  <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-full p-0" align="start">
                <Command shouldFilter={false}>
                  <CommandInput
                    placeholder="Search customer..."
                    value={clienteQuery}
                    onValueChange={handleClienteSearch}
                  />
                  {(loadingClientes ||
                    isOutstandingLoading ||
                    (isFetched && filteredClientes.length === 0)) && (
                    <CommandEmpty>
                      {loadingClientes || isOutstandingLoading ? (
                        <div className="flex items-center justify-center py-4">
                          <Loader2 className="h-4 w-4 animate-spin" />
                          <span className="ml-2">Loading...</span>
                        </div>
                      ) : clientes.length === 0 ? (
                        "No customers found."
                      ) : (
                        "No customers with outstanding balance."
                      )}
                    </CommandEmpty>
                  )}
                  <CommandGroup className="max-h-64 overflow-auto">
                    {!hasUserInteracted && (
                      <CommandItem disabled>
                        Type to search for a customer...
                      </CommandItem>
                    )}
                    {!loadingClientes &&
                      !isOutstandingLoading &&
                      filteredClientes.map((cliente: Cliente) => (
                        <CommandItem
                          key={cliente.CId}
                          value={cliente.CId.toString()}
                          onSelect={() => handleClienteSelect(cliente)}
                        >
                          <Check
                            className={cn(
                              "mr-2 h-4 w-4",
                              selectedCliente?.CId === cliente.CId
                                ? "opacity-100"
                                : "opacity-0",
                            )}
                          />
                          {cliente.CRazonSocial}
                        </CommandItem>
                      ))}
                  </CommandGroup>
                </Command>
              </PopoverContent>
            </Popover>
          </div>
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isDownloading}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="secondary"
            onClick={handleDownload}
            disabled={!selectedCliente || isDownloading}
          >
            {isDownloading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Downloading...
              </>
            ) : (
              <>
                <Download className="mr-2 h-4 w-4" />
                Download PDF (test)
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

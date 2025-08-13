import { Check, ChevronsUpDown, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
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
import { useState, useEffect } from "react";
import { useGroups } from "../groups/hooks/useGroups";
import { GroupForm } from "../groups/group-form";
import { Grupo } from "@/lib/api/groups";
import { useGroupActions } from "../groups/hooks/useGroupActions";

interface GroupSelectorProps {
  selectedGroupId: null | Grupo;
  onGroupSelect: (groupId: number) => void;
  error?: string;
  disabled?: boolean;
}

export const GroupSelector = ({
  selectedGroupId,
  onGroupSelect,
  error,
  disabled = false,
}: GroupSelectorProps) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState<Grupo | null>(null);

  const { handleCrearGrupo, isCreating } = useGroupActions();

  const {
    data: groupsResponse,
    isLoading,
    isFetching,
  } = useGroups({
    search: query.length > 0 ? query : undefined,
  });

  const groups = groupsResponse?.data || [];
  // Actualizar el grupo seleccionado cuando cambia selectedGroupId o selectedGroupData
  useEffect(() => {
    if (selectedGroupId) {
      setSelectedGroup(selectedGroupId);
    } else {
      setSelectedGroup(null);
    }
  }, [selectedGroupId]);

  const handleGroupSelect = (group: Grupo) => {
    setSelectedGroup(group);
    onGroupSelect(group.GId);
    setOpen(false);
  };

  const handleGroupCreated = async (data: any) => {
    try {
      const result = await handleCrearGrupo(data);

      if (result) {
        setSelectedGroup(result);
        onGroupSelect(result.GId);
      }
    } catch (error) {
      console.error("Error al crear grupo:", error);
      throw error;
    }
  };

  return (
    <>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className={`w-full text-wrap h-auto justify-between ${
              error ? "border-red-500" : ""
            }`}
            disabled={disabled}
            type="button"
          >
            {selectedGroup
              ? `${selectedGroup.GNro} - ${selectedGroup.GDescripcion}`
              : "Seleccionar grupo..."}
            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-full p-0">
          <Command>
            <CommandInput
              placeholder="Buscar grupo..."
              value={query}
              onValueChange={setQuery}
            />
            <CommandEmpty>
              {isFetching ? (
                <div className="p-4 text-center text-sm text-muted-foreground">
                  Cargando...
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2 p-4">
                  <p className="text-sm text-muted-foreground">
                    No se encontraron grupos
                  </p>
                  <Button
                    size="sm"
                    onClick={() => {
                      setShowCreateDialog(true);
                      setOpen(false);
                    }}
                    className="mt-2"
                  >
                    <Plus className="mr-2 h-4 w-4" />
                    Crear Nuevo Grupo
                  </Button>
                </div>
              )}
            </CommandEmpty>
            <CommandGroup className="max-h-64 overflow-auto">
              {groups.map((group) => (
                <CommandItem
                  key={group.GId}
                  value={`${group.GNro} ${group.GDescripcion}`}
                  onSelect={() => handleGroupSelect(group)}
                >
                  <Check
                    className={`mr-2 h-4 w-4 ${
                      selectedGroup?.GId === group.GId
                        ? "opacity-100"
                        : "opacity-0"
                    }`}
                  />
                  {group.GNro} - {group.GDescripcion}
                </CommandItem>
              ))}
            </CommandGroup>
          </Command>
        </PopoverContent>
      </Popover>

      {error && <p className="text-sm text-red-600 mt-1">{error}</p>}

      <GroupForm
        isDialogOpen={showCreateDialog}
        onClose={() => setShowCreateDialog(false)}
        grupoAEditar={null}
        onSubmit={handleGroupCreated}
        isLoading={isCreating}
      />
    </>
  );
};

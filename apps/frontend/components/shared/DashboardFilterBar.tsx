"use client";

import { useEffect, useState, useCallback } from "react";
import { Check, ChevronsUpDown, Loader2, RotateCcw, Lock } from "lucide-react";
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
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { usePeriodo } from "@/lib/context/periodo-context";
import { periodoApi, type PeriodoItem } from "@/lib/api/periodo";
import { useProductSelector } from "@/components/shared/selectors/hooks/useProductSelector";
import { useGroupSelector } from "@/features/products/selectors/hooks/useGroupSelector";
import { usePaisSelector } from "@/components/shared/selectors/hooks/usePaisSelector";
import type { KardexDataFilters } from "@/components/kardex/kardexTypes";

interface DashboardFilterBarProps {
  filters: KardexDataFilters;
  onFiltersChange: (f: KardexDataFilters) => void;
  onReset: () => void;
}

const triggerCls = (active: boolean) =>
  cn(
    "h-9 min-w-[150px] max-w-[220px] justify-between text-sm font-normal bg-[#F8FAFA] border-[#D1EDE0] hover:border-[#1B5E3C] transition-colors",
    active && "border-teal-500 text-teal-700 bg-teal-50",
  );

function FilterSlot({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-[10px] uppercase tracking-wider text-gray-400 font-medium ml-1">
        {label}
      </span>
      {children}
    </div>
  );
}

// ─── Period ───────────────────────────────────────────────────────────────────

function PeriodFilter() {
  const { mes, ano, label, refreshPeriodo } = usePeriodo();
  const [open, setOpen] = useState(false);
  const [periodos, setPeriodos] = useState<PeriodoItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setLoading(true);
    periodoApi
      .listarDisponibles()
      .then((r) => setPeriodos(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleSelect = useCallback(
    async (p: PeriodoItem) => {
      if (p.mes === mes && p.ano === ano) { setOpen(false); return; }
      setSaving(true);
      try {
        await periodoApi.setActivo(p.mes, p.ano);
        await refreshPeriodo();
      } catch {
        // non-blocking
      } finally {
        setSaving(false);
        setOpen(false);
      }
    },
    [mes, ano, refreshPeriodo],
  );

  return (
    <FilterSlot label="Period">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button variant="outline" type="button" className={triggerCls(false)}>
            <span className="truncate">
              {saving ? (
                <span className="flex items-center gap-1.5">
                  <Loader2 size={12} className="animate-spin" />
                  Switching...
                </span>
              ) : (
                label || "Select period..."
              )}
            </span>
            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-[200px] p-0" align="start">
          <Command>
            {loading ? (
              <div className="flex items-center justify-center py-4 gap-2 text-sm text-gray-400">
                <Loader2 size={14} className="animate-spin" /> Loading...
              </div>
            ) : (
              <CommandGroup>
                {periodos.map((p) => {
                  const isActive = p.mes === mes && p.ano === ano;
                  return (
                    <CommandItem
                      key={`${p.mes}-${p.ano}`}
                      value={`${p.mes}-${p.ano}`}
                      onSelect={() => handleSelect(p)}
                      className="flex items-center justify-between"
                    >
                      <span className="flex items-center gap-1.5">
                        <Check className={cn("h-4 w-4 shrink-0", isActive ? "opacity-100 text-teal-600" : "opacity-0")} />
                        {p.label}
                      </span>
                      {p.cerrado && <Lock size={11} className="text-gray-400 shrink-0" />}
                    </CommandItem>
                  );
                })}
              </CommandGroup>
            )}
          </Command>
        </PopoverContent>
      </Popover>
    </FilterSlot>
  );
}

// ─── Product ──────────────────────────────────────────────────────────────────

function ProductFilter({
  value,
  selectedId,
  onChange,
}: {
  value: string;
  selectedId: number | null;
  onChange: (name: string, id: number | null) => void;
}) {
  const [open, setOpen] = useState(false);
  const { productoQuery, productos, loadingProductos, hasUserInteracted, isFetched, handleProductoSearch } =
    useProductSelector(null);

  return (
    <FilterSlot label="Product">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button variant="outline" type="button" role="combobox" aria-expanded={open} className={triggerCls(value !== "All")}>
            <span className="truncate">{value !== "All" ? value : "All Products"}</span>
            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-[300px] p-0" align="start">
          <Command shouldFilter={false}>
            <CommandInput placeholder="Search product..." value={productoQuery} onValueChange={handleProductoSearch} />
            {(loadingProductos || isFetched) && (
              <CommandEmpty>
                {loadingProductos
                  ? <div className="flex items-center justify-center py-3 gap-2 text-sm text-gray-400"><Loader2 size={14} className="animate-spin" /> Loading...</div>
                  : "No products found."}
              </CommandEmpty>
            )}
            <CommandGroup>
              <CommandItem value="All" onSelect={() => { onChange("All", null); setOpen(false); }}>
                <Check className={cn("mr-2 h-4 w-4", selectedId === null && value === "All" ? "opacity-100 text-teal-600" : "opacity-0")} />
                All Products
              </CommandItem>
              {!hasUserInteracted && (
                <CommandItem disabled className="text-gray-400 text-xs">Type to search...</CommandItem>
              )}
              {!loadingProductos && productos.map((p) => (
                <CommandItem key={p.CKId} value={`${p.CKId}-${p.CKDescripcion}`} onSelect={() => { onChange(p.CKDescripcion, p.CKId); setOpen(false); }}>
                  <Check className={cn("mr-2 h-4 w-4", selectedId === p.CKId ? "opacity-100 text-teal-600" : "opacity-0")} />
                  <span className="flex-1 truncate">{p.CKDescripcion}</span>
                  {p.origenPais?.nombre && (
                    <span className="ml-2 shrink-0 text-[11px] text-gray-400">{p.origenPais.nombre}</span>
                  )}
                </CommandItem>
              ))}
            </CommandGroup>
          </Command>
        </PopoverContent>
      </Popover>
    </FilterSlot>
  );
}

// ─── Group ────────────────────────────────────────────────────────────────────

function GroupFilter({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [open, setOpen] = useState(false);
  const { groupQuery, groups, loadingGroups, hasUserInteracted, isFetched, handleGroupSearch } =
    useGroupSelector(null);

  return (
    <FilterSlot label="Group">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button variant="outline" type="button" role="combobox" aria-expanded={open} className={triggerCls(value !== "All")}>
            <span className="truncate">{value !== "All" ? value : "All Groups"}</span>
            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-[220px] p-0" align="start">
          <Command shouldFilter={false}>
            <CommandInput placeholder="Search group..." value={groupQuery} onValueChange={handleGroupSearch} />
            {(loadingGroups || isFetched) && (
              <CommandEmpty>
                {loadingGroups
                  ? <div className="flex items-center justify-center py-3 gap-2 text-sm text-gray-400"><Loader2 size={14} className="animate-spin" /> Loading...</div>
                  : "No groups found."}
              </CommandEmpty>
            )}
            <CommandGroup>
              <CommandItem value="All" onSelect={() => { onChange("All"); setOpen(false); }}>
                <Check className={cn("mr-2 h-4 w-4", value === "All" ? "opacity-100 text-teal-600" : "opacity-0")} />
                All Groups
              </CommandItem>
              {!hasUserInteracted && (
                <CommandItem disabled className="text-gray-400 text-xs">Type to search...</CommandItem>
              )}
              {!loadingGroups && groups.map((g) => (
                <CommandItem key={g.GId} value={g.GDescripcion} onSelect={() => { onChange(g.GDescripcion); setOpen(false); }}>
                  <Check className={cn("mr-2 h-4 w-4", value === g.GDescripcion ? "opacity-100 text-teal-600" : "opacity-0")} />
                  {g.GNro} - {g.GDescripcion}
                </CommandItem>
              ))}
            </CommandGroup>
          </Command>
        </PopoverContent>
      </Popover>
    </FilterSlot>
  );
}

// ─── Country / Origin ─────────────────────────────────────────────────────────

function OriginFilter({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [open, setOpen] = useState(false);
  const [selectedPaisId, setSelectedPaisId] = useState<number | undefined>(undefined);
  const { paisQuery, paises, loadingPaises, isFetched, handlePaisSearch, togglePaisPopover } =
    usePaisSelector(selectedPaisId);

  return (
    <FilterSlot label="Origin">
      <Popover open={open} onOpenChange={(o) => { setOpen(o); togglePaisPopover(o); }}>
        <PopoverTrigger asChild>
          <Button variant="outline" type="button" role="combobox" aria-expanded={open} className={triggerCls(value !== "All")}>
            <span className="truncate">{value !== "All" ? value : "All Origins"}</span>
            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-[200px] p-0" align="start">
          <Command shouldFilter={false}>
            <CommandInput placeholder="Search origin..." value={paisQuery} onValueChange={handlePaisSearch} />
            {(loadingPaises || isFetched) && (
              <CommandEmpty>
                {loadingPaises
                  ? <div className="flex items-center justify-center py-3 gap-2 text-sm text-gray-400"><Loader2 size={14} className="animate-spin" /> Loading...</div>
                  : "No origins found."}
              </CommandEmpty>
            )}
            <CommandGroup>
              <CommandItem value="All" onSelect={() => { setSelectedPaisId(undefined); onChange("All"); setOpen(false); }}>
                <Check className={cn("mr-2 h-4 w-4", value === "All" ? "opacity-100 text-teal-600" : "opacity-0")} />
                All Origins
              </CommandItem>
              {paises.map((p) => (
                <CommandItem key={p.id} value={p.nombre} onSelect={() => { setSelectedPaisId(p.id); onChange(p.nombre); setOpen(false); }}>
                  <Check className={cn("mr-2 h-4 w-4", value === p.nombre ? "opacity-100 text-teal-600" : "opacity-0")} />
                  {p.nombre}
                </CommandItem>
              ))}
            </CommandGroup>
          </Command>
        </PopoverContent>
      </Popover>
    </FilterSlot>
  );
}

// ─── Main bar ─────────────────────────────────────────────────────────────────

export function DashboardFilterBar({ filters, onFiltersChange, onReset }: DashboardFilterBarProps) {
  const activeCount = [
    filters.product !== "All",
    filters.group !== "All",
    filters.country !== "All",
  ].filter(Boolean).length;

  return (
    <div className="sticky top-0 z-10 bg-[#F8FAFA] pb-4 pt-2 -mt-2">
      <div className="flex flex-col xl:flex-row gap-3 xl:items-end xl:justify-between bg-white p-3 rounded-xl border border-[#D1EDE0] shadow-sm transition-all duration-300 hover:shadow-[0_0_15px_rgba(27,94,60,0.25)] hover:border-[#1B5E3C]">
        <div className="flex flex-wrap gap-3 flex-1">
          <PeriodFilter />
          <ProductFilter
            value={filters.product}
            selectedId={filters.invcaruniId}
            onChange={(name, id) => onFiltersChange({ ...filters, product: name, invcaruniId: id })}
          />
          <GroupFilter
            value={filters.group}
            onChange={(v) => onFiltersChange({ ...filters, group: v })}
          />
          <OriginFilter
            value={filters.country}
            onChange={(v) => onFiltersChange({ ...filters, country: v })}
          />
        </div>
        <div className="flex items-center gap-2 mt-2 xl:mt-0 xl:border-l xl:border-[#D1EDE0] xl:pl-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={onReset}
            disabled={activeCount === 0}
            className="h-9 font-medium text-gray-500 hover:text-red-500 hover:bg-red-50 disabled:opacity-40"
          >
            <RotateCcw size={16} className="mr-1" />
            Reset
            {activeCount > 0 && (
              <span className="ml-1 rounded-full bg-teal-100 text-teal-700 text-[10px] px-1.5 py-0.5">
                {activeCount}
              </span>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}

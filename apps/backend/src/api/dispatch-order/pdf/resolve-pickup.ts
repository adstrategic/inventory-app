/**
 * The "Pick up information" block describes our warehouse, so its city comes from the
 * warehouse record and never from the dispatch order's delivery city.
 */
export interface PickupWarehouse {
  ALDireccion: string;
  ciudad: {
    nombre: string;
    estado: { nombre: string; pais: { nombre: string } };
  };
}

export function formatCity(ciudad: PickupWarehouse["ciudad"]): string {
  return `${ciudad.nombre}, ${ciudad.estado.nombre}, ${ciudad.estado.pais.nombre}`;
}

// DOGPickup holds at most 200 characters of the warehouse address.
const normalize = (value: string) => value.slice(0, 200).trim().toLowerCase();

/**
 * `warehouses` must be ordered by sequence: the first one is the default. The city is the
 * one of the warehouse whose address was typed as pick-up, otherwise of the default one.
 */
export function resolvePickup(
  pickup: string | null | undefined,
  warehouses: PickupWarehouse[],
): { pickUpAddress: string; cityInfo: string } {
  const typed = pickup?.trim() || "";
  const warehouse =
    warehouses.find((w) => normalize(w.ALDireccion) === normalize(typed)) ??
    warehouses[0];

  return {
    pickUpAddress: typed || warehouse?.ALDireccion || "",
    cityInfo: warehouse ? formatCity(warehouse.ciudad) : "",
  };
}

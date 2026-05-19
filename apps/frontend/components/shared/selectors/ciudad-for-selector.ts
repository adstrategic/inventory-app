import type { Ciudad } from "@/lib/api/geography";

/** Nested city shape returned by entity APIs (supplier, client, etc.). */
export type CiudadNestedSummary = {
  id: number;
  nombre: string;
  estado: {
    id: number;
    nombre: string;
    pais: {
      id: number;
      nombre: string;
      codigo?: string;
    };
  };
};

/** Maps API nested city to Ciudad for CiudadSelector display (unused fields are placeholders). */
export function ciudadForSelector(c: CiudadNestedSummary): Ciudad {
  return {
    id: c.id,
    nombre: c.nombre,
    estadoId: c.estado.id,
    organizacionId: "",
    createdAt: "",
    updatedAt: "",
    fromOrganization: false,
    estado: {
      id: c.estado.id,
      nombre: c.estado.nombre,
      label: c.estado.nombre,
      pais: {
        id: c.estado.pais.id,
        nombre: c.estado.pais.nombre,
        codigo: c.estado.pais.codigo ?? "",
        organizacionId: "",
        createdAt: "",
        updatedAt: "",
      },
    },
  };
}

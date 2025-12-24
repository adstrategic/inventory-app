// Types for Almacenes (Warehouses)

import { Ciudad } from "@/lib/api/geography";

export interface Almacen {
  ALId: number;
  ALOrgSecuencia: number;
  ALOrganizacionId: string;
  ALCiudadId: number;
  ALNombre: string;
  ALResponsable: string;
  ALDireccion: string;
  ALTelefono: string;
  // ALCuentaContable: string;
  creadoOModificado: string;
  usuario: string;
  ciudad: Ciudad;
}

export interface CrearAlmacenData {
  ALCiudadId: number;
  ALNombre: string;
  ALResponsable: string;
  ALDireccion: string;
  ALTelefono: string;
  // ALCuentaContable: string;
}

export interface ActualizarAlmacenData extends Partial<CrearAlmacenData> {}

export interface AlmacenesResponse {
  data: Almacen[];
  pagination: {
    page: number;
    limit: number;
    totalItems: number;
    totalPages: number;
  };
}

// Product types
export interface Producto {
  CKId: number;
  CKOrganizacionId: string;
  CKOrgSecuencia: number;
  CKGrupoId: number;
  CKCodigo: number;
  CKDescripcion: string;
  CKOrigenId: number;
  CKUnidadMedidaId: number;
  CKPrecioPublico: number;
  CKPrecioVenta1: number;
  CKPrecioVenta2: number;
  CKPorcenMargen: number;
  CKTopeDescuento: number;
  CKPorcenMargenTopeDesc: number;
  CKIva: number;
  CKPesoPromedioKg: number;
  CKExento: boolean;
  grupo: Grupo;
  unidadDeMedida: Unidad;
  origenPais: {
    id: number;
    nombre: string;
  };
}

export interface ProductosResponse {
  data: Producto[];
  pagination: {
    page: number;
    totalItems: number;
    totalPages: number;
  };
}

// Group types
export interface Grupo {
  GId: number;
  GOrganizacionId: string;
  GNro: number;
  GDescripcion: string;
  GOrgSecuencia: number;
}

export interface GruposResponse {
  data: Grupo[];
  pagination: {
    page: number;
    totalItems: number;
    totalPages: number;
  };
}

// Unit types
export interface Unidad {
  UMId: number;
  UMOrgSecuencia: number;
  UMNombre: string;
  UMDescripcion: string;
  UMOrganizacionId: string;
}

export interface UnidadesResponse {
  data: Unidad[];
  pagination: {
    page: number;
    totalItems: number;
    totalPages: number;
  };
}








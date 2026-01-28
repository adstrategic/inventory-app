// Product types
export interface ProductoVarianteRef {
  CKId: number;
  CKDescripcion: string;
  CKOrigen: string | null;
  CKOrgSecuencia: number;
}

export interface Producto {
  CKId: number;
  CKOrganizacionId: string;
  CKOrgSecuencia: number;
  CKGrupoId: number;
  CKCodigo: number;
  CKDescripcion: string;
  CKOrigen: string | null;
  CKUnidadMedidaId: number;
  CKPrecioPublico: number;
  CKPrecioVenta1: number;
  CKPrecioVenta2: number;
  CKPorcenMargen: number;
  CKTopeDescuento: number;
  CKPorcenMargenTopeDesc: number;
  CKIva: number;
  CKExento: boolean;
  CKProductoPadreId: number | null;
  productoPadre: ProductoVarianteRef | null;
  variantes: ProductoVarianteRef[];
  grupo: Grupo;
  unidadDeMedida: Unidad;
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








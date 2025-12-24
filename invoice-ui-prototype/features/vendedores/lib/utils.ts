import { CreateVendedorData } from "../schemas/vendedor-form-schema";
import { Vendedor } from "../types/server-types";

// Transform API data to form format (for editing)
export function transformFromApiFormat(apiData: Vendedor): CreateVendedorData {
  return {
    VNombre: apiData.VNombre,
    VCorreo: apiData.VCorreo,
    VTelefono: apiData.VTelefono,
    VNitCedula: apiData.VNitCedula,
  };
}

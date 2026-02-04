import { TipoPropositoMovkar } from "@/features/movement-types";
import { TipoPago } from "@/features/facturas/types/server-types";
import { Bank } from "@/features/banks";

/**
 * Server response for a debit note (MovCXC with NOTA_DEBITO)
 */
export interface DebitNote {
  MCId: number;
  MCOrganizacionId: string;
  MCFacturaId: number;
  MCTipoMovimientoId: number;
  MCNro: number;
  MCNroDocumento: string;
  MCDescripcion: string;
  MCValor: number;
  MCTipoPago: TipoPago;
  MCFecha: string | null;
  MCSecuencia: number;
  creadoOModificado: string;
  usuario: string;
  // Relations
  tipoMovimiento: {
    TId: number;
    TProposito: TipoPropositoMovkar | null;
    TDescripcion: string;
  };
  facturag: {
    FGId: number;
    FGNro: number;
    FGOrgSecuencia: number;
    FGEstado: string;
    cltemae: {
      CId: number;
      COrgSecuencia: number;
      CRazonSocial: string;
      CNitCedula: string;
    };
    vendedor?: {
      VId: number;
      VNombre: string;
    } | null;
  };
  // Optional payment details
  walletPayment?: {
    bank: Bank;
    WPNombreWallet: string;
    WPTelefonoOClave: string;
  } | null;
  creditCardPayment?: {
    bank: Bank;
    CCPNumeroTarjeta: string;
    CCPFechaVencimiento: string;
  } | null;
  transferPayment?: {
    bank: Bank;
    TPNroCuenta: string;
    TPTipoCuenta: string;
  } | null;
  checkPayment?: {
    bank: Bank;
    CHPNroCheque: string;
    CHPFecha: string;
  } | null;
}

/**
 * Server response for list of debit notes
 */
export interface DebitNotesResponse {
  data: DebitNote[];
  pagination: {
    page: number;
    limit: number;
    totalItems: number;
    totalPages: number;
  };
}

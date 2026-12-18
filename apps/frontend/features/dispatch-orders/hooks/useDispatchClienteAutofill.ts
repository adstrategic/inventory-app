import { useState, useCallback } from "react";
import { UseFormSetValue } from "react-hook-form";
import type { DispatchOrderFormData } from "../schemas/dispatch-order-schema";
import type { DispatchOrder } from "../types/server-types";
import type { Cliente } from "@/features/clients";
import type { Vendedor } from "@/features/vendedores";
import type { Ciudad } from "@/lib/api/geography";

interface UseDispatchClienteAutofillProps {
  dispatchOrder: DispatchOrder | null | undefined;
  setValue: UseFormSetValue<DispatchOrderFormData>;
}

interface UseDispatchClienteAutofillReturn {
  // Para el ClienteSelector
  selectedCliente: Cliente | null;
  handleClienteSelect: (cliente: Cliente) => void;

  // Para los selectores que dependen del cliente
  // Se inicializan con datos de la factura y se actualizan cuando el usuario cambia el cliente
  displayVendedor: Vendedor | null;
  displayCiudad: Ciudad | null;
}

/**
 * Hook para manejar el autocompletado de campos cuando se selecciona un cliente.
 *
 * Responsabilidades:
 * 1. Mantener el estado del cliente seleccionado
 * 2. Mantener los objetos de visualización para selectores dependientes (Vendedor, Ciudad)
 * 3. Autocompletar campos del formulario cuando se selecciona un cliente
 *
 * Nota importante sobre displayVendedor y displayCiudad:
 * - Se inicializan con factura.vendedor y factura.ciudad (no con factura.cltemae.vendedor/ciudad)
 * - Esto es intencional para evitar mostrar datos incorrectos en modo edición
 * - Solo se actualizan cuando el usuario SELECCIONA un nuevo cliente
 */
export const useDispatchClienteAutofill = ({
  dispatchOrder,
  setValue,
}: UseDispatchClienteAutofillProps): UseDispatchClienteAutofillReturn => {
  // Estado del cliente seleccionado
  const [selectedCliente, setSelectedCliente] = useState<Cliente | null>(
    dispatchOrder?.cltemae || null
  );

  // Estados para la visualización de selectores dependientes
  // IMPORTANTE: Se inicializan con los datos de la FACTURA, no del cliente
  // Esto evita el bug donde factura.cltemae.vendedor podría ser diferente a factura.vendedor
  const [displayVendedor, setDisplayVendedor] = useState<Vendedor | null>(
    dispatchOrder?.vendedor || null
  );
  const [displayCiudad, setDisplayCiudad] = useState<Ciudad | null>(
    dispatchOrder?.ciudad || null
  );

  // Handler unificado para cuando el usuario selecciona un cliente
  const handleClienteSelect = useCallback(
    (cliente: Cliente) => {
      setSelectedCliente(cliente);

      // Autocompletar campos del formulario
      if (cliente.CDireccion) {
        setValue("DOGDireccionEntrega", cliente.CDireccion, {
          shouldValidate: true,
          shouldDirty: true,
        });
      }

      if (cliente.CCiudadId && cliente.ciudad) {
        setValue("DOGCiudadId", cliente.CCiudadId, {
          shouldValidate: true,
          shouldDirty: true,
        });
        setDisplayCiudad(cliente.ciudad);
      }

      if (cliente.CTelefono1) {
        setValue("DOGTelefono1", cliente.CTelefono1, {
          shouldValidate: true,
          shouldDirty: true,
        });
      }

      // Secondary contact is always overwritten (even with null) so switching
      // clients never keeps the previous client's secondary phone/email.
      setValue("DOGTelefono2", cliente.CTelefono2 || null, {
        shouldValidate: true,
        shouldDirty: true,
      });

      if (cliente.CCorreo1) {
        setValue("DOGCorreo1", cliente.CCorreo1, {
          shouldValidate: true,
          shouldDirty: true,
        });
      }

      setValue("DOGCorreo2", cliente.CCorreo2 || null, {
        shouldValidate: true,
        shouldDirty: true,
      });

      if (cliente.CVendedorVId && cliente.vendedor) {
        setValue("DOGVendedorId", cliente.CVendedorVId, {
          shouldValidate: true,
          shouldDirty: true,
        });

        setDisplayVendedor(cliente.vendedor);
      }
    },
    [setValue]
  );

  return {
    selectedCliente,
    handleClienteSelect,
    displayVendedor,
    displayCiudad,
  };
};

"use client";

import {
  EntityDetails,
  EntitySection,
  EntityField,
  EntityAction,
} from "@/components/shared/entity-details";
import {
  User,
  Mail,
  Phone,
  MapPin,
  Building2,
  FileText,
  CreditCard,
  ShoppingCart,
} from "lucide-react";

interface ClientDetailsProps {
  clientId: string;
}

// Hook simulado para clientes (deberías crear el hook real)
function useClient(clientId: string) {
  // TODO: Implementar hook real para clientes
  return {
    data: {
      id: clientId,
      name: "Cliente Ejemplo",
      email: "cliente@ejemplo.com",
      phone: "+1234567890",
      address: "Calle Principal 123",
      company: "Empresa Ejemplo",
      creditLimit: 5000.0,
      status: "Activo",
    },
    isLoading: false,
    error: null,
  };
}

export function ClientDetails({ clientId }: ClientDetailsProps) {
  const { data: client, isLoading, error } = useClient(clientId);

  const handleEdit = () => {
    // TODO: Implementar navegación a página de edición
    console.log("Editar cliente:", clientId);
  };

  const handleDelete = () => {
    // TODO: Implementar eliminación
    console.log("Eliminar cliente:", clientId);
  };

  const handleViewInvoices = () => {
    // TODO: Implementar navegación a facturas
    console.log("Ver facturas del cliente:", clientId);
  };

  const handleViewOrders = () => {
    // TODO: Implementar navegación a pedidos
    console.log("Ver pedidos del cliente:", clientId);
  };

  const handleViewCredit = () => {
    // TODO: Implementar navegación a crédito
    console.log("Ver crédito del cliente:", clientId);
  };

  // Preparar secciones de información
  const sections: EntitySection[] = client
    ? [
        {
          title: "Información Personal",
          icon: <User className="h-5 w-5" />,
          fields: [
            {
              label: "Nombre",
              value: client.name,
              icon: <User className="h-4 w-4 text-muted-foreground" />,
            },
            {
              label: "Email",
              value: client.email,
              icon: <Mail className="h-4 w-4 text-muted-foreground" />,
            },
            {
              label: "Teléfono",
              value: client.phone,
              icon: <Phone className="h-4 w-4 text-muted-foreground" />,
            },
            {
              label: "Dirección",
              value: client.address,
              icon: <MapPin className="h-4 w-4 text-muted-foreground" />,
            },
          ],
        },
        {
          title: "Información Comercial",
          icon: <Building2 className="h-5 w-5" />,
          fields: [
            {
              label: "Empresa",
              value: client.company,
              icon: <Building2 className="h-4 w-4 text-muted-foreground" />,
            },
            {
              label: "Límite de Crédito",
              value: `$${client.creditLimit.toFixed(2)}`,
              icon: <CreditCard className="h-4 w-4 text-muted-foreground" />,
            },
            {
              label: "Estado",
              value: client.status,
              icon: <User className="h-4 w-4 text-muted-foreground" />,
            },
          ],
        },
      ]
    : [];

  // Preparar acciones rápidas
  const quickActions: EntityAction[] = [
    {
      label: "Ver Facturas",
      icon: <FileText className="h-6 w-6" />,
      onClick: handleViewInvoices,
    },
    {
      label: "Ver Pedidos",
      icon: <ShoppingCart className="h-6 w-6" />,
      onClick: handleViewOrders,
    },
    {
      label: "Ver Crédito",
      icon: <CreditCard className="h-6 w-6" />,
      onClick: handleViewCredit,
    },
  ];

  return (
    <EntityDetails
      title={client?.name || ""}
      subtitle={client ? `Cliente ID: ${client.id}` : ""}
      sections={sections}
      isLoading={isLoading}
      error={error}
      onEdit={handleEdit}
      onDelete={handleDelete}
      quickActions={quickActions}
      notFoundMessage="El cliente que buscas no existe o ha sido eliminado."
      notFoundIcon={<User className="h-12 w-12 text-muted-foreground" />}
    />
  );
}

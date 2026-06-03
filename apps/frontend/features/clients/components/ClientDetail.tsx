"use client";

import { useCliente } from "../hooks/useClients";
import { useClientManager } from "../hooks/useClientManager";
import { useClientDelete } from "../hooks/useClientDelete";
import { ClientFormModal } from "../forms/ClientFormModal";
import { EntityDeleteModal } from "../../../components/shared/entity-delete-modal";
import {
  EntityDetails,
  EntitySection,
  EntityAction,
} from "@/components/shared/entity-details";
import {
  Building2,
  User,
  MapPin,
  Phone,
  Mail,
  FileText,
  Calendar,
  DollarSign,
  CreditCard,
  Landmark,
  Briefcase,
} from "lucide-react";
import { useRouter } from "next/navigation";

interface ClientDetailsProps {
  clientSequence: string;
}

export function ClientDetails({ clientSequence }: ClientDetailsProps) {
  const {
    data: client,
    isLoading,
    error,
  } = useCliente(parseInt(clientSequence));

  const router = useRouter();

  // Hook para Formulario
  const clientManager = useClientManager();

  // Hook para Eliminación con redirección
  const clientDelete = useClientDelete({
    onAfterDelete: () => router.push("/clients"),
  });

  const handleViewInvoices = () => {
    if (client?.CRazonSocial) {
      router.push(
        `/invoices?search=${encodeURIComponent(client.CRazonSocial)}`
      );
    }
  };

  const handleViewOrders = () => {
    if (client?.CRazonSocial) {
      router.push(
        `/dispatch-orders?search=${encodeURIComponent(client.CRazonSocial)}`
      );
    }
  };

  // Prepare information sections
  const sections: EntitySection[] = client
    ? [
        {
          title: "General Information",
          icon: <Building2 className="h-5 w-5" />,
          fields: [
            {
              label: "Business Name",
              value: client.CRazonSocial,
              icon: <Building2 className="h-4 w-4 text-muted-foreground" />,
            },
            {
              label: "Contact Name",
              value: client.CNombreCliente,
              icon: <User className="h-4 w-4 text-muted-foreground" />,
            },
            {
              label: "NIT/ID",
              value: client.CNitCedula,
              icon: <CreditCard className="h-4 w-4 text-muted-foreground" />,
            },
            {
              label: "Address",
              value: client.CDireccion,
              icon: <MapPin className="h-4 w-4 text-muted-foreground" />,
            },
            {
              label: "Main Phone",
              value: client.CTelefono1.toString(),
              icon: <Phone className="h-4 w-4 text-muted-foreground" />,
            },
            {
              label: "Secondary Phone",
              value: client.CTelefono2 ? client.CTelefono2.toString() : "N/A",
              icon: <Phone className="h-4 w-4 text-muted-foreground" />,
            },
            {
              label: "Main Email",
              value: client.CCorreo1,
              icon: <Mail className="h-4 w-4 text-muted-foreground" />,
            },
            {
              label: "Secondary Email",
              value: client.CCorreo2 || "N/A",
              icon: <Mail className="h-4 w-4 text-muted-foreground" />,
            },
          ],
        },
        {
          title: "Location",
          icon: <MapPin className="h-5 w-5" />,
          fields: [
            {
              label: "City",
              value: client.ciudad?.nombre,
              icon: <MapPin className="h-4 w-4 text-muted-foreground" />,
            },
            {
              label: "State/Province",
              value: client.ciudad?.estado?.nombre,
              icon: <MapPin className="h-4 w-4 text-muted-foreground" />,
            },
            {
              label: "Country",
              value: client.ciudad?.estado?.pais?.nombre,
              icon: <MapPin className="h-4 w-4 text-muted-foreground" />,
            },
          ],
        },
        {
          title: "Business Terms",
          icon: <FileText className="h-5 w-5" />,
          fields: [
            {
              label: "Days to Invoice Due",
              value: `${client.CDiasParaVencerFactura} days`,
              icon: <Calendar className="h-4 w-4 text-muted-foreground" />,
            },
            {
              label: "Reminder Days (Post Due)",
              value: `${client.CRecordatorioPostVencido} days`,
              icon: <Calendar className="h-4 w-4 text-muted-foreground" />,
            },
            {
              label: "Authorized Credit Limit",
              value: new Intl.NumberFormat("es-CO", {
                style: "currency",
                currency: "COP",
                minimumFractionDigits: 0,
              }).format(client.CCupoAutorizado),
              icon: <DollarSign className="h-4 w-4 text-muted-foreground" />,
            },
            {
              label: "Current Balance",
              value: new Intl.NumberFormat("es-CO", {
                style: "currency",
                currency: "COP",
                minimumFractionDigits: 0,
              }).format(client.CAbonos),
              icon: <DollarSign className="h-4 w-4 text-muted-foreground" />,
            },
            {
              label: "Available Credit",
              value: new Intl.NumberFormat("es-CO", {
                style: "currency",
                currency: "COP",
                minimumFractionDigits: 0,
              }).format(client.CCupoAutorizado - client.CAbonos),
              icon: <DollarSign className="h-4 w-4 text-muted-foreground" />,
            },
          ],
        },
        ...(client.vendedor
          ? [
              {
                title: "Assigned Vendor",
                icon: <User className="h-5 w-5" />,
                fields: [
                  {
                    label: "Vendor Name",
                    value: `${client.vendedor.VNombre}`,
                    icon: <User className="h-4 w-4 text-muted-foreground" />,
                  },
                ],
              },
            ]
          : []),
        ...((client.CFacturaDireccion ||
          client.CCuentasPagaNombre ||
          client.CAgenteNombre ||
          client.CPacaLicencia ||
          client.CAnosEnNegocio != null ||
          client.CVentasEstimadasMes != null)
          ? [
              {
                title: "Registration Details",
                icon: <Briefcase className="h-5 w-5" />,
                fields: [
                  ...(client.CFacturaDireccion
                    ? [{ label: "Billing Address", value: client.CFacturaDireccion, icon: <MapPin className="h-4 w-4 text-muted-foreground" /> }]
                    : []),
                  ...(client.CCuentasPagaNombre
                    ? [{ label: "AP Contact", value: client.CCuentasPagaNombre, icon: <User className="h-4 w-4 text-muted-foreground" /> }]
                    : []),
                  ...(client.CAgenteNombre
                    ? [{ label: "Agent Name", value: client.CAgenteNombre, icon: <User className="h-4 w-4 text-muted-foreground" /> }]
                    : []),
                  ...(client.CAgenteTelefono
                    ? [{ label: "Agent Phone", value: client.CAgenteTelefono, icon: <Phone className="h-4 w-4 text-muted-foreground" /> }]
                    : []),
                  ...(client.CAgenteCorreo
                    ? [{ label: "Agent Email", value: client.CAgenteCorreo, icon: <Mail className="h-4 w-4 text-muted-foreground" /> }]
                    : []),
                  ...(client.CPacaLicencia
                    ? [{ label: "PACA License", value: client.CPacaLicencia, icon: <FileText className="h-4 w-4 text-muted-foreground" /> }]
                    : []),
                  ...(client.CAnosEnNegocio != null
                    ? [{ label: "Years in Business", value: `${client.CAnosEnNegocio} yrs`, icon: <Calendar className="h-4 w-4 text-muted-foreground" /> }]
                    : []),
                  ...(client.CVentasEstimadasMes != null
                    ? [{
                        label: "Est. Monthly Sales",
                        value: new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2 }).format(Number(client.CVentasEstimadasMes)),
                        icon: <DollarSign className="h-4 w-4 text-muted-foreground" />,
                      }]
                    : []),
                ],
              },
            ]
          : []),
        ...(client.clienteBankRef
          ? [
              {
                title: "Bank Reference",
                icon: <Landmark className="h-5 w-5" />,
                fields: [
                  { label: "Bank", value: client.clienteBankRef.CBRBancoNombre, icon: <Landmark className="h-4 w-4 text-muted-foreground" /> },
                  ...(client.clienteBankRef.CBRContactoNombre
                    ? [{ label: "Contact", value: client.clienteBankRef.CBRContactoNombre, icon: <User className="h-4 w-4 text-muted-foreground" /> }]
                    : []),
                  ...(client.clienteBankRef.CBRTelefono
                    ? [{ label: "Phone", value: client.clienteBankRef.CBRTelefono, icon: <Phone className="h-4 w-4 text-muted-foreground" /> }]
                    : []),
                  ...(client.clienteBankRef.CBRNumeroCuenta
                    ? [{ label: "Account #", value: client.clienteBankRef.CBRNumeroCuenta, icon: <CreditCard className="h-4 w-4 text-muted-foreground" /> }]
                    : []),
                ],
              },
            ]
          : []),
        ...(client.clienteTradeRefs?.length
          ? [
              {
                title: "Trade References",
                icon: <Briefcase className="h-5 w-5" />,
                fields: [],
                customContent: (
                  <div className="space-y-3">
                    {client.clienteTradeRefs.map((ref) => (
                      <div key={ref.CTRId} className="rounded-md border border-border p-3 space-y-2 text-sm">
                        <p className="font-semibold text-foreground">Reference {ref.CTROrden}</p>
                        <div className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
                          <span className="text-muted-foreground font-medium">Company</span>
                          <span>{ref.CTREmpresa}</span>
                          {ref.CTRContacto && (
                            <>
                              <span className="text-muted-foreground font-medium">Contact</span>
                              <span>{ref.CTRContacto}</span>
                            </>
                          )}
                          {ref.CTRTelefono && (
                            <>
                              <span className="text-muted-foreground font-medium">Phone</span>
                              <span>{ref.CTRTelefono}</span>
                            </>
                          )}
                          {ref.CTRCorreo && (
                            <>
                              <span className="text-muted-foreground font-medium">Email</span>
                              <span>{ref.CTRCorreo}</span>
                            </>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ),
              },
            ]
          : []),
      ]
    : [];

  // Prepare quick actions
  const quickActions: EntityAction[] = [
    {
      label: "View Invoices",
      icon: <FileText className="h-6 w-6" />,
      onClick: handleViewInvoices,
    },
    {
      label: "View Orders",
      icon: <Building2 className="h-6 w-6" />,
      onClick: handleViewOrders,
    },
  ];

  return (
    <>
      <EntityDetails
        title={client?.CRazonSocial || ""}
        subtitle={client ? `Contact: ${client.CNombreCliente}` : ""}
        sections={sections}
        isLoading={isLoading}
        error={error}
        onEdit={() => client && clientManager.openEdit(client.COrgSecuencia)}
        onDelete={() =>
          client &&
          clientDelete.openDeleteModal(
            client.CId,
            client.CRazonSocial,
            client.COrgSecuencia
          )
        }
        quickActions={quickActions}
        notFoundMessage="The client you are looking for does not exist or has been deleted."
        notFoundIcon={<User className="h-12 w-12 text-muted-foreground" />}
      />

      {/* Client Form Modal */}
      <ClientFormModal
        isOpen={clientManager.isOpen}
        onClose={clientManager.close}
        mode={clientManager.mode}
        initialData={clientManager.client}
        form={clientManager.form}
        onSubmit={clientManager.onSubmit}
        isLoading={clientManager.isMutating}
        isLoadingClient={clientManager.isLoadingClient}
        clientError={clientManager.clientError}
      />

      {/* Delete Confirmation Modal */}
      <EntityDeleteModal
        isOpen={clientDelete.isDeleteModalOpen}
        onClose={clientDelete.closeDeleteModal}
        onConfirm={clientDelete.handleDeleteConfirm}
        entity="client"
        entityName={clientDelete.clienteAEliminar?.descripcion || ""}
        isDeleting={clientDelete.isDeleting}
      />
    </>
  );
}

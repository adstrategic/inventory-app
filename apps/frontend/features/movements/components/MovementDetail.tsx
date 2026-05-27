"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  EntityDetails,
  EntitySection,
  EntityAction,
} from "@/components/shared/entity-details";
import {
  ArrowUpRight,
  ArrowDownLeft,
  Package,
  Warehouse,
  FileText,
  Calendar,
  Hash,
  DollarSign,
  Building2,
  User,
  BarChart3,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useMovement } from "../hooks/useMovements";
import { movementsUtils } from "../services/movements.services";
import { formatearFecha, formatearMoneda } from "@/lib/utils";
import { ActualizarCostoModal } from "./ActualizarCostoModal";
import type { Movimiento } from "../types/server-types";

interface MovementDetailProps {
  secuencia: number;
}

export function MovementDetail({ secuencia }: MovementDetailProps) {
  const router = useRouter();
  const { data: movimiento, isLoading, error } = useMovement(secuencia);
  const [isCostModalOpen, setIsCostModalOpen] = useState(false);

  const esEntrada = movimiento?.tmovkar.TTipo === 1;
  const esCostoTemporalCero =
    movimiento?.MVEsCostoTemporalCero && esEntrada;

  const handleBackToList = () => {
    router.push("/movements");
  };

  const handleUpdateCost = () => {
    setIsCostModalOpen(true);
  };

  const buildCostFields = (m: Movimiento) => {
    if (m.tmovkar.TTipo === 1) {
      return [
        {
          label: "Inventory cost",
          value: formatearMoneda(m.MVCostoUltimo),
          icon: <DollarSign className="h-4 w-4 text-muted-foreground" />,
        },
        {
          label: "Cost/price",
          value: formatearMoneda(m.MVCostoPrecio),
          icon: <DollarSign className="h-4 w-4 text-muted-foreground" />,
        },
        ...(m.MVEsCostoTemporalCero
          ? [
              {
                label: "Cost status",
                value: (
                  <Badge
                    variant="outline"
                    className="bg-amber-100 text-amber-700 border-amber-300"
                  >
                    Pending update
                  </Badge>
                ),
                icon: <DollarSign className="h-4 w-4 text-muted-foreground" />,
              },
            ]
          : []),
      ];
    }

    return [
      {
        label: "Average exit cost",
        value: formatearMoneda(m.MVCostoSalida ?? 0),
        icon: <DollarSign className="h-4 w-4 text-muted-foreground" />,
      },
      ...(m.MVCostoPrecio && m.MVCostoPrecio > 0
        ? [
            {
              label: "Sale price",
              value: formatearMoneda(m.MVCostoPrecio),
              icon: <DollarSign className="h-4 w-4 text-muted-foreground" />,
            },
          ]
        : []),
      {
        label: "Discount",
        value: formatearMoneda(m.MVDescuento),
        icon: <DollarSign className="h-4 w-4 text-muted-foreground" />,
      },
      {
        label: "Tax",
        value: formatearMoneda(m.MVImpuesto),
        icon: <DollarSign className="h-4 w-4 text-muted-foreground" />,
      },
    ];
  };

  const sections: EntitySection[] = movimiento
    ? [
        {
          title: "Movement Information",
          icon: <FileText className="h-5 w-5" />,
          fields: [
            {
              label: "Document number",
              value: movimiento.MVNroDocumento,
              icon: <Hash className="h-4 w-4 text-muted-foreground" />,
            },
            {
              label: "Sequence",
              value: movimiento.MVOrgSecuencia,
              icon: <Hash className="h-4 w-4 text-muted-foreground" />,
            },
            {
              label: "Date",
              value: formatearFecha(movimiento.MVFecha),
              icon: <Calendar className="h-4 w-4 text-muted-foreground" />,
            },
            {
              label: "Movement type",
              value: movimiento.tmovkar.TDescripcion,
              icon: <FileText className="h-4 w-4 text-muted-foreground" />,
            },
            {
              label: "Direction",
              value: (
                <Badge
                  variant="secondary"
                  className={movementsUtils.obtenerColorTipo(
                    movimiento.tmovkar.TTipo,
                  )}
                >
                  <span className="mr-1">
                    {esEntrada ? (
                      <ArrowUpRight className="w-3 h-3" />
                    ) : (
                      <ArrowDownLeft className="w-3 h-3" />
                    )}
                  </span>
                  {esEntrada ? "Entry" : "Exit"}
                </Badge>
              ),
              icon: <FileText className="h-4 w-4 text-muted-foreground" />,
            },
            {
              label: "Lot",
              value: movimiento.MVLote,
              icon: <Hash className="h-4 w-4 text-muted-foreground" />,
            },
            {
              label: "Quantity",
              value: movementsUtils.formatearCantidad(movimiento.MVCantidad),
              icon: <BarChart3 className="h-4 w-4 text-muted-foreground" />,
            },
          ],
        },
        {
          title: "Product",
          icon: <Package className="h-5 w-5" />,
          fields: [
            {
              label: "Description",
              value: movimiento.invcaruni.CKDescripcion,
              icon: <Package className="h-4 w-4 text-muted-foreground" />,
            },
            {
              label: "Origin",
              value: movimiento.invcaruni.origenPais?.nombre || "N/A",
              icon: <Package className="h-4 w-4 text-muted-foreground" />,
            },
          ],
        },
        {
          title: "Warehouse",
          icon: <Warehouse className="h-5 w-5" />,
          fields: [
            {
              label: "Name",
              value: movimiento.almacen.ALNombre,
              icon: <Warehouse className="h-4 w-4 text-muted-foreground" />,
            },
            {
              label: "Phone",
              value: movimiento.almacen.ALTelefono || "N/A",
              icon: <Warehouse className="h-4 w-4 text-muted-foreground" />,
            },
          ],
        },
        {
          title: "Costs",
          icon: <DollarSign className="h-5 w-5" />,
          fields: buildCostFields(movimiento),
        },
        ...(movimiento.mproved || movimiento.cltemae
          ? [
              {
                title: movimiento.mproved ? "Supplier" : "Customer",
                icon: movimiento.mproved ? (
                  <Building2 className="h-5 w-5" />
                ) : (
                  <User className="h-5 w-5" />
                ),
                fields: movimiento.mproved
                  ? [
                      {
                        label: "Name",
                        value: movimiento.mproved.MPDescripcion,
                        icon: (
                          <Building2 className="h-4 w-4 text-muted-foreground" />
                        ),
                      },
                      {
                        label: "Number",
                        value: movimiento.mproved.MPNro,
                        icon: (
                          <Hash className="h-4 w-4 text-muted-foreground" />
                        ),
                      },
                    ]
                  : [
                      {
                        label: "Name",
                        value: movimiento.cltemae?.CNombreCliente,
                        icon: (
                          <User className="h-4 w-4 text-muted-foreground" />
                        ),
                      },
                      {
                        label: "Tax ID",
                        value: movimiento.cltemae?.CNitCedula.toString(),
                        icon: (
                          <Hash className="h-4 w-4 text-muted-foreground" />
                        ),
                      },
                    ],
              },
            ]
          : []),
        {
          title: "Kardex",
          icon: <BarChart3 className="h-5 w-5" />,
          fields: [
            {
              label: "Ending inventory",
              value: movementsUtils.formatearCantidad(
                movimiento.kardexDet.KDExistenciaFin,
              ),
              icon: <BarChart3 className="h-4 w-4 text-muted-foreground" />,
            },
            {
              label: "Kardex date",
              value: formatearFecha(movimiento.kardexDet.KDFecha),
              icon: <Calendar className="h-4 w-4 text-muted-foreground" />,
            },
          ],
        },
        {
          title: "Audit",
          icon: <FileText className="h-5 w-5" />,
          fields: [
            {
              label: "Created or modified",
              value: formatearFecha(movimiento.creadoOModificado),
              icon: <Calendar className="h-4 w-4 text-muted-foreground" />,
            },
            {
              label: "User",
              value: movimiento.usuario,
              icon: <User className="h-4 w-4 text-muted-foreground" />,
            },
          ],
        },
      ]
    : [];

  const quickActions: EntityAction[] = esCostoTemporalCero
    ? [
        {
          label: "Update Cost",
          icon: <DollarSign className="h-6 w-6" />,
          onClick: handleUpdateCost,
        },
      ]
    : [];

  return (
    <>
      <EntityDetails
        title={`Movement #${movimiento?.MVNroDocumento ?? secuencia}`}
        subtitle={
          movimiento
            ? `${movimiento.tmovkar.TDescripcion} · ${movimiento.invcaruni.CKDescripcion}`
            : ""
        }
        sections={sections}
        isLoading={isLoading}
        error={error}
        showEditButton={false}
        showDeleteButton={false}
        quickActions={quickActions}
        notFoundMessage="The movement you are looking for does not exist or has been deleted."
        notFoundIcon={<FileText className="h-12 w-12 text-muted-foreground" />}
        onBack={handleBackToList}
        backButtonText="Back to Movements"
      />

      <ActualizarCostoModal
        movimiento={movimiento ?? null}
        isOpen={isCostModalOpen}
        onClose={() => setIsCostModalOpen(false)}
      />
    </>
  );
}

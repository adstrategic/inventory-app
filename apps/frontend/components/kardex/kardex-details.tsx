"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  ArrowLeft,
  Edit,
  Package,
  Warehouse,
  Calculator,
  FileText,
} from "lucide-react";
import { useKardexBySequence } from "./hooks/useKardex";
import { useKardexActions } from "./hooks/useKardexActions";
import { KardexForm } from "./kardex-form";
import { KardexLotesList } from "./kardex-lotes-list";
import { type UpdateKardexSettingsData } from "@/lib/api/kardex";
import { Suspense } from "react";
import { SuspenseFallback } from "../loading-component";

interface KardexDetailsProps {
  kardexSequence: string;
}

export function KardexDetails({ kardexSequence }: KardexDetailsProps) {
  const router = useRouter();
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const {
    data: kardex,
    isLoading,
    error,
  } = useKardexBySequence(parseInt(kardexSequence));

  const { handleUpdateKardex, isUpdating } = useKardexActions();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-2 text-sm text-gray-600">
            Loading kardex details...
          </p>
        </div>
      </div>
    );
  }

  if (error || !kardex) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center">
          <p className="text-lg font-medium text-gray-900">Kardex not found</p>
          <p className="text-sm text-gray-600">
            The requested kardex record could not be found.
          </p>
          <Button
            onClick={() => router.push("/kardex")}
            className="mt-4"
            variant="outline"
          >
            Back to Kardex
          </Button>
        </div>
      </div>
    );
  }

  const handleEditSubmit = async (data: UpdateKardexSettingsData) => {
    try {
      await handleUpdateKardex(data);
      setIsEditModalOpen(false);
    } catch (error) {
      console.error("Error updating kardex:", error);
    }
  };

  return (
    <div className="flex flex-col gap-4 p-4 md:p-8">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => router.push("/kardex")}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold">Total Kardex Details</h1>
          <p className="text-sm text-muted-foreground">
            Inventory tracking information for {kardex.invcaruni.CKDescripcion}
          </p>
        </div>
        <Button onClick={() => setIsEditModalOpen(true)}>
          <Edit className="mr-2 h-4 w-4" />
          Edit Settings
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Product Information */}
        <Card>
          <CardHeader className="flex flex-row items-center gap-2">
            <Package className="h-5 w-5" />
            <CardTitle>Product Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-500">
                  Description
                </label>
                <p className="text-lg font-semibold">
                  {kardex.invcaruni.CKDescripcion}
                </p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">
                  Code
                </label>
                <p className="font-medium">{kardex.invcaruni.CKCodigo}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-500">
                  Reference
                </label>
                <p className="font-medium">{kardex.invcaruni.CKReferencia}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">
                  Group
                </label>
                <p className="font-medium">
                  {kardex.invcaruni.grupo.GNro} -{" "}
                  {kardex.invcaruni.grupo.GDescripcion}
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-500">
                  Unit of Measure
                </label>
                <p className="font-medium">
                  {kardex.invcaruni.unidadDeMedida.UMDescripcion}
                </p>
              </div>
              {/* <div>
                <label className="text-sm font-medium text-gray-500">
                  Sequence
                </label>
                <p className="font-medium">#{kardex.KOrgSecuencia}</p>
              </div> */}
            </div>
          </CardContent>
        </Card>

        {/* Warehouse Information */}
        <Card>
          <CardHeader className="flex flex-row items-center gap-2">
            <Warehouse className="h-5 w-5" />
            <CardTitle>Warehouse Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-500">
                Warehouse Name
              </label>
              <p className="text-lg font-semibold">{kardex.almacen.ALNombre}</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-500">
                  Location
                </label>
                <p className="font-medium">
                  {kardex.almacen.ciudad.nombre},{" "}
                  {kardex.almacen.ciudad.estado.nombre},{" "}
                  {kardex.almacen.ciudad.estado.pais.nombre}
                </p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">
                  Responsible
                </label>
                <p className="font-medium">{kardex.almacen.ALResponsable}</p>
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-500">
                Address
              </label>
              <p className="font-medium">{kardex.almacen.ALDireccion}</p>
            </div>
          </CardContent>
        </Card>

        {/* Stock Information */}
        <Card>
          <CardHeader className="flex flex-row items-center gap-2">
            <Calculator className="h-5 w-5" />
            <CardTitle>Stock Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-500">
                  Current Stock
                </label>
                <p className="text-2xl font-bold text-blue-600">
                  {Number(kardex.KExistenciaFin).toFixed(2)}
                </p>
                <p className="text-sm text-gray-500">
                  {/* {kardex.invcaruni.unidadDeMedida.UMSimbolo} */}
                </p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">
                  Last Count
                </label>
                <p className="text-lg font-semibold">
                  {/* {kardex.KUltimoConteo.toFixed(2)} */}
                </p>
              </div>
            </div>
            <Separator />
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-500">
                  Entries
                </label>
                <p className="font-medium text-[#1ECAD3]">
                  +{Number(kardex.KEntradas).toFixed(2)}
                </p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">
                  Outputs
                </label>
                <p className="font-medium text-red-600">
                  -{Number(kardex.KSalidas).toFixed(2)}
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-500">
                  Entry Value
                </label>
                <p className="font-medium">
                  ${Number(kardex.KValorEntradas).toFixed(2)}
                </p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">
                  Output Value
                </label>
                <p className="font-medium">
                  ${Number(kardex.KValorSalidas).toFixed(2)}
                </p>
              </div>
            </div>
            <Separator />
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-500">
                  Last cost
                </label>
                <p className="font-medium">
                  ${Number(kardex.KCostoUltimo).toFixed(2)}
                </p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">
                  Average cost
                </label>
                <p className="font-medium">
                  ${Number(kardex.KCostoPromedio).toFixed(2)}
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-500">
                  Last cost value
                </label>
                <p className="font-medium">
                  ${Number(kardex.KLValorCostoUltimo).toFixed(2)}
                </p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">
                  Average cost value
                </label>
                <p className="font-medium">
                  ${Number(kardex.KValorSalidas).toFixed(2)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Settings & Details */}
        <Card>
          <CardHeader className="flex flex-row items-center gap-2">
            <FileText className="h-5 w-5" />
            <CardTitle>Settings & Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-500">
                  Min Stock
                </label>
                <Badge
                  variant={
                    kardex.KExistenciaFin <= kardex.KExistenciaMin
                      ? "destructive"
                      : "secondary"
                  }
                >
                  {kardex.KExistenciaMin}
                </Badge>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">
                  Max Stock
                </label>
                <Badge variant="secondary">{kardex.KExistenciaMax}</Badge>
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-500">
                Reorder Time
              </label>
              <p className="font-medium">{kardex.KTiempoReposicion} days</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-500">
                Card Number
              </label>
              <Badge variant="outline">
                {kardex.KNroTarjeta || "Not assigned"}
              </Badge>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-500">
                Last Detail
              </label>
              <p className="font-medium">
                {kardex.KUltimoDetalle || "No details available"}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-500">
                  Last Cost
                </label>
                <p className="font-medium">
                  ${Number(kardex.KCostoUltimo).toFixed(2)}
                </p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">
                  Average Cost
                </label>
                <p className="font-medium">
                  ${Number(kardex.KCostoPromedio).toFixed(2)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Kardex Lotes List Section */}
      {kardex && (
        <div id="kardex-lotes" className="mt-6 p-4 mb-10">
          <Suspense fallback={<SuspenseFallback />}>
            <KardexLotesList
              kardexId={kardex.KId}
              kardexDescription={kardex.invcaruni.CKDescripcion}
            />
          </Suspense>
        </div>
      )}

      {/* Edit Modal */}
      <KardexForm
        isDialogOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        kardexToEdit={kardex}
        onSubmit={handleEditSubmit}
        isLoading={isUpdating}
      />
    </div>
  );
}

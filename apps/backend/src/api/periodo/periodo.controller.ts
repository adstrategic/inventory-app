// src/api/periodo/periodo.controller.ts
import type { Request, Response } from "express";
import * as service from "./periodo.service.js";
import {
  cierreQuerySchema,
  cerrarMesSchema,
  setPeriodoActivoSchema,
} from "./periodo.validator.js";
import { getContext } from "../../middleware/context.middleware.js";

// ─────────────────────────────────────────────
// GET /api/inventario/periodo/disponibles
// ─────────────────────────────────────────────
export const listPeriodosDisponiblesHandler = async (
  req: Request,
  res: Response,
) => {
  try {
    const { organizationId } = getContext(req);
    const periodos = await service.obtenerPeriodosDisponibles(organizationId);
    res.json({ data: periodos });
  } catch (error: any) {
    console.error("Error en listPeriodosDisponiblesHandler:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// ─────────────────────────────────────────────
// GET /api/inventario/periodo/activo
// ─────────────────────────────────────────────
export const getPeriodoActivoHandler = async (req: Request, res: Response) => {
  try {
    const { organizationId } = getContext(req);
    const userId = req.auth!.user.id;
    const periodo = await service.getPeriodoActivo(userId, organizationId);
    const isOpen = await service.esPeriodoAbierto(organizationId, periodo.mes, periodo.ano);
    res.json({
      data: {
        ...periodo,
        label: service.buildPeriodLabel(periodo.mes, periodo.ano),
        cerrado: !isOpen,
      },
    });
  } catch (error: any) {
    console.error("Error en getPeriodoActivoHandler:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// ─────────────────────────────────────────────
// POST /api/inventario/periodo/activo
// Body: { mes, ano }
// ─────────────────────────────────────────────
export const setPeriodoActivoHandler = async (req: Request, res: Response) => {
  try {
    const { organizationId } = getContext(req);
    const userId = req.auth!.user.id;

    const parsed = setPeriodoActivoSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        message: "Invalid parameters",
        errors: parsed.error.errors,
      });
    }

    const { mes, ano } = parsed.data;
    await service.setPeriodoActivo(userId, organizationId, mes, ano);

    res.json({
      data: {
        mes,
        ano,
        label: service.buildPeriodLabel(mes, ano),
      },
      message: `Active period changed to ${service.buildPeriodLabel(mes, ano)}`,
    });
  } catch (error: any) {
    console.error("Error en setPeriodoActivoHandler:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// ─────────────────────────────────────────────
// GET /api/inventario/periodo/status
// ─────────────────────────────────────────────
export const getPeriodoStatusHandler = async (req: Request, res: Response) => {
  try {
    const { organizationId } = getContext(req);
    const status = await service.necesitaCierre(organizationId);
    res.json({ data: status });
  } catch (error: any) {
    console.error("Error en getPeriodoStatusHandler:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// ─────────────────────────────────────────────
// GET /api/inventario/periodo/cierre/validar?mes=&ano=
// ─────────────────────────────────────────────
export const validarCierreHandler = async (req: Request, res: Response) => {
  try {
    const { organizationId } = getContext(req);

    const parsed = cierreQuerySchema.safeParse(req.query);
    if (!parsed.success) {
      return res.status(400).json({
        message: "Invalid parameters",
        errors: parsed.error.errors,
      });
    }

    const { mes, ano } = parsed.data;
    const validacion = await service.validarPreCierre(organizationId, mes, ano);
    res.json({ data: validacion });
  } catch (error: any) {
    console.error("Error en validarCierreHandler:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// ─────────────────────────────────────────────
// POST /api/inventario/periodo/cierre
// Body: { mes, ano }
// ─────────────────────────────────────────────
export const cerrarMesHandler = async (req: Request, res: Response) => {
  try {
    const { organizationId, usuario } = getContext(req);

    const parsed = cerrarMesSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        message: "Invalid parameters",
        errors: parsed.error.errors,
      });
    }

    const { mes, ano } = parsed.data;
    const result = await service.cerrarMes(organizationId, mes, ano, usuario);

    res.status(201).json({
      data: result,
      message: `Period ${service.buildPeriodLabel(mes, ano)} closed successfully. Created ${result.kardexCreados} kardex and ${result.kardexLotesCreados} kardex lot records for ${service.buildPeriodLabel(result.periodoNuevo.mes, result.periodoNuevo.ano)}.`,
    });
  } catch (error: any) {
    console.error("Error en cerrarMesHandler:", error);
    // Known business errors → 422. Costing state no longer blocks the close;
    // an already-closed period is the only refusal left.
    if (error.message?.includes("already been closed")) {
      return res.status(422).json({ message: error.message });
    }
    res.status(500).json({ message: "Internal server error" });
  }
};

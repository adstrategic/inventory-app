import type { Response } from "express";
import * as service from "./mov-cxc.service.js";
import { getContext } from "../../middleware/context.middleware.js";
import type { TypedRequest } from "zod-express-middleware";
import {
  listMovCXCSchema,
  getMovCXCBySecuenciaSchema,
} from "./mov-cxc.validator.js";
import { TipoPropositoMovkar } from "../../generated/prisma/client.js";

/**
 * Handler para listar credit notes con paginación y filtros
 */
export const listCreditNotesHandler = async (
  req: TypedRequest<any, typeof listMovCXCSchema, any>,
  res: Response,
) => {
  try {
    const { organizationId } = getContext(req);

    const { page = 1, search, fechaDesde, fechaHasta } = req.query;
    const limit = 10;

    const { movimientos, total } = await service.listMovCXC({
      page,
      limit,
      search,
      fechaDesde,
      fechaHasta,
      organizationId,
      tipoProposito: [
        TipoPropositoMovkar.NOTA_CREDITO,
        TipoPropositoMovkar.NOTA_CREDITO_CON_DEVOLUCION,
      ],
    });

    res.status(200).json({
      data: movimientos,
      pagination: {
        page,
        limit,
        totalItems: total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error: any) {
    console.error("Error listing credit notes:", error);
    res.status(500).json({ message: "Internal server error." });
  }
};

/**
 * Handler para listar debit notes con paginación y filtros
 */
export const listDebitNotesHandler = async (
  req: TypedRequest<any, typeof listMovCXCSchema, any>,
  res: Response,
) => {
  try {
    const { organizationId } = getContext(req);

    const { page = 1, search, fechaDesde, fechaHasta } = req.query;
    const limit = 10;

    const { movimientos, total } = await service.listMovCXC({
      page,
      limit,
      search,
      fechaDesde,
      fechaHasta,
      organizationId,
      tipoProposito: [TipoPropositoMovkar.NOTA_DEBITO],
    });

    res.status(200).json({
      data: movimientos,
      pagination: {
        page,
        limit,
        totalItems: total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error: any) {
    console.error("Error listing debit notes:", error);
    res.status(500).json({ message: "Internal server error." });
  }
};

/**
 * Handler para obtener un credit note por su secuencia
 */
export const getCreditNoteBySecuenciaHandler = async (
  req: TypedRequest<typeof getMovCXCBySecuenciaSchema, any, any>,
  res: Response,
) => {
  try {
    const { organizationId } = getContext(req);
    const { secuencia } = req.params;

    const creditNote = await service.getMovCXCBySecuencia(
      secuencia,
      organizationId,
      [
        TipoPropositoMovkar.NOTA_CREDITO,
        TipoPropositoMovkar.NOTA_CREDITO_CON_DEVOLUCION,
      ],
    );

    if (!creditNote) {
      return res.status(404).json({ message: "Credit note not found." });
    }

    res.status(200).json(creditNote);
  } catch (error: any) {
    if (error instanceof Error && error.message.includes("not found")) {
      return res.status(404).json({ message: error.message });
    }
    console.error("Error getting credit note:", error);
    res.status(500).json({ message: "Internal server error." });
  }
};

/**
 * Handler para obtener un debit note por su secuencia
 */
export const getDebitNoteBySecuenciaHandler = async (
  req: TypedRequest<typeof getMovCXCBySecuenciaSchema, any, any>,
  res: Response,
) => {
  try {
    const { organizationId } = getContext(req);
    const { secuencia } = req.params;

    const debitNote = await service.getMovCXCBySecuencia(
      secuencia,
      organizationId,
      [TipoPropositoMovkar.NOTA_DEBITO],
    );

    if (!debitNote) {
      return res.status(404).json({ message: "Debit note not found." });
    }

    res.status(200).json(debitNote);
  } catch (error: any) {
    if (error instanceof Error && error.message.includes("not found")) {
      return res.status(404).json({ message: error.message });
    }
    console.error("Error getting debit note:", error);
    res.status(500).json({ message: "Internal server error." });
  }
};

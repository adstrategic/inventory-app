import { Response } from "express";
import * as service from "./mov-cxc.service";
import { getContext } from "../../middleware/context.middleware";
import { TypedRequest } from "zod-express-middleware";
import {
  listMovCXCSchema,
  getMovCXCBySecuenciaSchema,
} from "./mov-cxc.validator";
import { TipoPropositoMovkar } from "../../generated/prisma/client";

/**
 * Handler para listar credit notes con paginación y filtros
 */
export const listCreditNotesHandler = async (
  req: TypedRequest<any, typeof listMovCXCSchema, any>,
  res: Response,
) => {
  try {
    const { organizacionId } = getContext(req);

    const { page = 1, search, fechaDesde, fechaHasta } = req.query;
    const limit = 10;

    const { movimientos, total } = await service.listMovCXC({
      page,
      limit,
      search,
      fechaDesde,
      fechaHasta,
      organizacionId,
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
    const { organizacionId } = getContext(req);

    const { page = 1, search, fechaDesde, fechaHasta } = req.query;
    const limit = 10;

    const { movimientos, total } = await service.listMovCXC({
      page,
      limit,
      search,
      fechaDesde,
      fechaHasta,
      organizacionId,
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
    const { organizacionId } = getContext(req);
    const { secuencia } = req.params;

    const creditNote = await service.getMovCXCBySecuencia(
      secuencia,
      organizacionId,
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
    const { organizacionId } = getContext(req);
    const { secuencia } = req.params;

    const debitNote = await service.getMovCXCBySecuencia(
      secuencia,
      organizacionId,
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

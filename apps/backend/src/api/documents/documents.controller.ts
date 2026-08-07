import type { Response } from "express";
import {
  listDocumentsByTypeParamsSchema,
  listDocumentsByTypeQuerySchema,
  listDocumentsForDocumentSchema,
  getDocumentByIdSchema,
  getDocumentDownloadQuerySchema,
  uploadDocumentSchema,
  mapApiDocumentTypeToPrisma,
} from "./documents.validator.js";
import * as service from "./documents.service.js";
import { prisma } from "../../core/db.js";
import { getContext } from "../../middleware/context.middleware.js";
import { type TypedRequest } from "zod-express-middleware";

/**
 * Helper function to get document ID from sequence based on document type
 */
async function getDocumentIdFromSequence(
  documentType: "DISPATCH_ORDER" | "PURCHASE_ORDER" | "INVOICE",
  sequence: number,
  organizationId: string,
): Promise<number> {
  switch (documentType) {
    case "DISPATCH_ORDER": {
      const dispatchOrder = await prisma.dispatchOrderG.findUnique({
        where: {
          DOGOrganizationId_DOGOrgSecuencia: {
            DOGOrganizationId: organizationId,
            DOGOrgSecuencia: sequence,
          },
        },
      });
      if (!dispatchOrder) {
        throw new Error("Dispatch order not found");
      }
      return dispatchOrder.DOGId;
    }
    case "PURCHASE_ORDER": {
      const purchaseOrder = await prisma.purchaseOrderG.findUnique({
        where: {
          POGOrganizationId_POGOrgSecuencia: {
            POGOrganizationId: organizationId,
            POGOrgSecuencia: sequence,
          },
        },
      });
      if (!purchaseOrder) {
        throw new Error("Purchase order not found");
      }
      return purchaseOrder.POGId;
    }
    case "INVOICE": {
      const invoice = await prisma.facturag.findUnique({
        where: {
          FGOrganizationId_FGOrgSecuencia: {
            FGOrganizationId: organizationId,
            FGOrgSecuencia: sequence,
          },
        },
      });
      if (!invoice) {
        throw new Error("Invoice not found");
      }
      return invoice.FGId;
    }
    default:
      throw new Error(`Unknown document type: ${documentType}`);
  }
}

/**
 * Handler para listar documentos agrupados por tipo
 * GET /api/inventario/documents/:type
 */
export const listDocumentsByTypeHandler = async (
  req: TypedRequest<
    typeof listDocumentsByTypeParamsSchema,
    typeof listDocumentsByTypeQuerySchema,
    any
  >,
  res: Response,
) => {
  try {
    const { organizationId } = getContext(req);
    const { type } = req.params;
    const { page, limit } = req.query;

    const documentType = mapApiDocumentTypeToPrisma(type);
    const result = await service.listDocumentsGroupedByParent(
      documentType,
      organizationId,
      page,
      limit,
    );

    res.status(200).json(result);
  } catch (error: any) {
    console.error("Error listing documents by type:", error);
    res.status(400).json({
      message: error.message || "Error listing documents",
    });
  }
};

/**
 * Handler para listar documentos de un documento específico
 * GET /api/inventario/documents/:type/:sequence
 */
export const listDocumentsForDocumentHandler = async (
  req: TypedRequest<typeof listDocumentsForDocumentSchema, any, any>,
  res: Response,
) => {
  try {
    const { organizationId } = getContext(req);
    const { type, sequence } = req.params;

    const documentType = mapApiDocumentTypeToPrisma(type);
    const documentId = await getDocumentIdFromSequence(
      documentType,
      sequence,
      organizationId,
    );

    const documents = await service.listDocumentsForDocument(
      documentType,
      documentId,
      organizationId,
    );

    res.status(200).json({ documents });
  } catch (error: any) {
    console.error("Error listing documents for document:", error);
    res.status(400).json({
      message: error.message || "Error listing documents",
    });
  }
};

/**
 * Handler para subir documentos
 * POST /api/inventario/documents/:type/:sequence
 */
export const uploadDocumentHandler = async (
  req: TypedRequest<typeof uploadDocumentSchema, any, any>,
  res: Response,
) => {
  try {
    const { organizationId, usuario } = getContext(req);
    const { type, sequence } = req.params;
    const files = req.files as Express.Multer.File[];

    if (!files || files.length === 0) {
      return res.status(400).json({
        message: "At least one document is required",
      });
    }

    const documentType = mapApiDocumentTypeToPrisma(type);
    const documentId = await getDocumentIdFromSequence(
      documentType,
      sequence,
      organizationId,
    );

    const uploadedDocuments = await service.uploadDocument(
      files,
      documentType,
      documentId,
      organizationId,
      usuario,
    );

    res.status(200).json({
      message: "Documents uploaded successfully",
      documents: uploadedDocuments,
    });
  } catch (error: any) {
    console.error("Error uploading documents:", error);
    res.status(400).json({
      message: error.message || "Error uploading documents",
    });
  }
};

/**
 * Handler para obtener URL firmada para descargar un documento
 * GET /api/inventario/documents/:documentId/download
 */
export const getDocumentDownloadUrlHandler = async (
  req: TypedRequest<
    typeof getDocumentByIdSchema,
    typeof getDocumentDownloadQuerySchema,
    any
  >,
  res: Response,
) => {
  try {
    const { organizationId } = getContext(req);
    const { documentId } = req.params;
    const { download } = req.query;

    const result = await service.getDocumentSignedUrl(
      documentId,
      organizationId,
      download === "true",
    );

    res.status(200).json(result);
  } catch (error: any) {
    console.error("Error getting document URL:", error);
    res.status(400).json({
      message: error.message || "Error getting document URL",
    });
  }
};

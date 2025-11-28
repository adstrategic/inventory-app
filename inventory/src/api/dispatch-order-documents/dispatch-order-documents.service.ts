import { PutObjectCommand, DeleteObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { GetObjectCommand } from "@aws-sdk/client-s3";
import { prisma } from "../../server";
import { s3Client, S3_BUCKET_NAME } from "../../config/aws.config";
import { Express } from "express-serve-static-core";

/**
 * Upload documents to S3 and save metadata to database
 */
export const uploadDocuments = async (
  files: Express.Multer.File[],
  dispatchOrderId: number,
  organizacionId: string,
  usuario: string
) => {
  if (!files || files.length === 0) {
    throw new Error("At least one document is required");
  }

  const uploadedDocuments = [];

  for (const file of files) {
    // Generate S3 key: {organizacionId}/dispatch-orders/{dispatchOrderId}/{timestamp}-{filename}
    const timestamp = Date.now();
    const sanitizedFilename = file.originalname.replace(/[^a-zA-Z0-9.-]/g, "_");
    const s3Key = `${organizacionId}/dispatch-orders/${dispatchOrderId}/${timestamp}-${sanitizedFilename}`;

    // Upload to S3
    const putCommand = new PutObjectCommand({
      Bucket: S3_BUCKET_NAME,
      Key: s3Key,
      Body: file.buffer,
      ContentType: file.mimetype,
      Metadata: {
        originalName: file.originalname,
        uploadedBy: usuario,
        organizacionId,
      },
    });

    await s3Client.send(putCommand);

    // Save metadata to database
    const document = await prisma.dispatchOrderDocument.create({
      data: {
        DODOrganizacionId: organizacionId,
        DODDispatchOrderGId: dispatchOrderId,
        DODFileName: file.originalname,
        DODFileKey: s3Key,
        DODFileSize: file.size,
        DODMimeType: file.mimetype,
        DODUploadedBy: usuario,
      },
    });

    uploadedDocuments.push(document);
  }

  return uploadedDocuments;
};

/**
 * List all documents for a dispatch order
 */
export const listDocuments = async (
  dispatchOrderId: number,
  organizacionId: string
) => {
  return prisma.dispatchOrderDocument.findMany({
    where: {
      DODDispatchOrderGId: dispatchOrderId,
      DODOrganizacionId: organizacionId,
    },
    orderBy: {
      DODUploadedAt: "desc",
    },
  });
};

/**
 * Generate a presigned URL for downloading a document (valid for 1 hour)
 */
export const getDocumentSignedUrl = async (
  documentId: number,
  organizacionId: string
) => {
  const document = await prisma.dispatchOrderDocument.findUnique({
    where: {
      DODId: documentId,
    },
  });

  if (!document) {
    throw new Error("Document not found");
  }

  // Verify organization access
  if (document.DODOrganizacionId !== organizacionId) {
    throw new Error("Access denied: Document belongs to different organization");
  }

  const getCommand = new GetObjectCommand({
    Bucket: S3_BUCKET_NAME,
    Key: document.DODFileKey,
  });

  // Generate presigned URL valid for 1 hour
  const signedUrl = await getSignedUrl(s3Client, getCommand, {
    expiresIn: 3600, // 1 hour
  });

  return {
    url: signedUrl,
    fileName: document.DODFileName,
    mimeType: document.DODMimeType,
  };
};

/**
 * Delete a document from S3 and database
 */
export const deleteDocument = async (
  documentId: number,
  organizacionId: string
) => {
  const document = await prisma.dispatchOrderDocument.findUnique({
    where: {
      DODId: documentId,
    },
  });

  if (!document) {
    throw new Error("Document not found");
  }

  // Verify organization access
  if (document.DODOrganizacionId !== organizacionId) {
    throw new Error("Access denied: Document belongs to different organization");
  }

  // Delete from S3
  const deleteCommand = new DeleteObjectCommand({
    Bucket: S3_BUCKET_NAME,
    Key: document.DODFileKey,
  });

  await s3Client.send(deleteCommand);

  // Delete from database
  await prisma.dispatchOrderDocument.delete({
    where: {
      DODId: documentId,
    },
  });

  return { success: true };
};



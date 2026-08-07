import { prisma } from "../core/db.js";
import { generateFacturaPDF } from "../api/factura/pdf/factura-pdf.service.js";
import { generateDispatchOrderPDF } from "../api/dispatch-order/pdf/dispatch-order-pdf.service.js";
import { generatePurchaseOrderPDF } from "../api/purchase-order/pdf/purchase-order-pdf.service.js";
import { uploadDocumentBuffer } from "../api/documents/documents.service.js";
import {
  sendInvoiceEmailBatch,
  sendDispatchOrderEmailBatch,
  sendPurchaseOrderEmailBatch,
  sendAdminInvoiceFailureNotification,
  type BatchEmailResult,
} from "../utils/email.service.js";
import {
  filterPendingEmails,
  normalizeDispatchRecipientEmails,
} from "./outbox-worker.helpers.js";
import {
  DocumentType,
  Prisma,
  OutboxStatus,
} from "../generated/prisma/client.js";

// Type for email results stored in outbox event
interface EmailResults {
  sent?: string[];
  permanentFailed?: Array<{ email: string; error: string }>;
  adminNotified?: boolean;
}

/**
 * Helper function to send admin notification if there are permanent failures
 * Returns the updated adminNotified status
 */
async function notifyAdminIfNeeded(
  existingResults: EmailResults,
  permanentFailures: Array<{ email: string; error: string }>,
  invoiceNumber: number,
  clienteNombre: string,
  organizationId: string,
): Promise<boolean> {
  // Skip if no permanent failures or already notified
  if (permanentFailures.length === 0 || existingResults.adminNotified) {
    return existingResults.adminNotified || false;
  }

  try {
    await sendAdminInvoiceFailureNotification(
      invoiceNumber,
      clienteNombre,
      permanentFailures,
      organizationId,
    );
    return true; // Notification sent successfully
  } catch (error: any) {
    // Log error but don't throw - notification failure shouldn't break the worker
    console.error(
      `Failed to send admin notification for invoice #${invoiceNumber}:`,
      error,
    );
    return false; // Notification failed, but we continue
  }
}

/**
 * Process pending outbox events
 */
export async function processOutboxEvents() {
  const events = await prisma.outboxEvent.findMany({
    where: {
      status: OutboxStatus.PENDING,
      processAfter: { lte: new Date() },
      attempts: { lt: 3 }, // maxAttempts is 3
    },
    take: 10, // Process in batches
    orderBy: { createdAt: "asc" },
  });

  for (const event of events) {
    try {
      // Optimistic concurrency control - claim event only if still PENDING
      const claimed = await prisma.outboxEvent.updateMany({
        where: {
          id: event.id,
          status: OutboxStatus.PENDING, // Only claim if still pending
        },
        data: {
          status: OutboxStatus.PROCESSING,
          attempts: { increment: 1 },
        },
      });

      // If count is 0, another worker already claimed it - skip
      if (claimed.count === 0) {
        continue;
      }

      await handleEvent(event);

      // Mark as processed
      await prisma.outboxEvent.update({
        where: { id: event.id },
        data: {
          status: OutboxStatus.PROCESSED,
          processedAt: new Date(),
        },
      });
    } catch (error: any) {
      const nextAttempt = event.attempts + 1;
      const isMaxed = nextAttempt >= event.maxAttempts;

      // Exponential backoff: 1min, 5min, 15min
      const delayMs = Math.pow(3, nextAttempt) * 60000;

      await prisma.outboxEvent.update({
        where: { id: event.id },
        data: {
          status: isMaxed ? OutboxStatus.FAILED : OutboxStatus.PENDING,
          lastError: error.message?.substring(0, 500) || "Unknown error",
          processAfter: new Date(Date.now() + delayMs),
        },
      });
    }
  }
}

async function handleEvent(event: Prisma.OutboxEventModel) {
  try {
    switch (event.eventType) {
      case "INVOICE_CREATED":
        await processInvoiceCreated(event);
        break;
      case "DISPATCH_ORDER_EMITTED":
        await processDispatchOrderEmitted(event);
        break;
      case "PURCHASE_ORDER_ISSUED":
        await processPurchaseOrderIssued(event);
        break;
      default:
        throw new Error(`Unknown event type: ${event.eventType}`);
    }
  } catch (error: any) {
    console.error("Error handling event:", error);
    throw error;
  }
}

async function processInvoiceCreated(event: Prisma.OutboxEventModel) {
  const {
    secuencia,
    clienteEmail,
    clienteEmail2,
    nro,
    clienteNombre,
    usuario,
  } = event.payload as {
    secuencia: number;
    clienteEmail: string;
    clienteEmail2: string;
    nro: number;
    clienteNombre: string;
    usuario: string;
  };

  // Step 1: Generate PDF
  let pdfBuffer: Buffer = await generateFacturaPDF(
    secuencia,
    event.organizationId,
  );

  // Step 2: Upload to S3 (if not done)
  if (!event.s3Uploaded) {
    await uploadDocumentBuffer(
      pdfBuffer,
      `invoice-${nro}.pdf`,
      DocumentType.INVOICE,
      event.aggregateId,
      event.organizationId,
      usuario,
    );
    await prisma.outboxEvent.update({
      where: { id: event.id },
      data: { s3Uploaded: true },
    });
  }

  // Step 3: Send emails in batch (if not done and not skipped)
  if (!event.emailSent && !event.emailSkipped) {
    // Collect all valid emails
    let emails = [clienteEmail, clienteEmail2].filter(
      (email) => email && email !== "N/A",
    );

    // Filter out emails that already permanently failed or were successfully sent
    const existingResults: EmailResults =
      (event.emailResults as EmailResults) || {};

    if (existingResults.permanentFailed) {
      const permanentFailedEmails = new Set(
        existingResults.permanentFailed.map((f) => f.email),
      );
      emails = emails.filter((email) => !permanentFailedEmails.has(email));
    }

    if (existingResults.sent) {
      const sentEmails = new Set(existingResults.sent);
      emails = emails.filter((email) => !sentEmails.has(email));
    }

    if (emails.length > 0) {
      const result: BatchEmailResult = await sendInvoiceEmailBatch(
        emails,
        nro,
        clienteNombre || "Valued Customer",
        pdfBuffer,
      );

      // Merge new results with existing results
      const mergedSent = [...(existingResults.sent || []), ...result.success];
      const mergedPermanentFailed = [
        ...(existingResults.permanentFailed || []),
        ...result.permanentFailures,
      ];

      // Check if there are transient failures - these should trigger retry
      if (result.transientFailures.length > 0) {
        // Store partial progress before throwing
        await prisma.outboxEvent.update({
          where: { id: event.id },
          data: {
            emailResults: {
              sent: mergedSent,
              permanentFailed: mergedPermanentFailed,
              adminNotified: existingResults.adminNotified || false,
            },
          },
        });
        // Throw error to trigger retry for transient failures
        throw new Error(
          `Transient email failures: ${result.transientFailures
            .map((f) => `${f.email} (${f.error})`)
            .join(", ")}`,
        );
      }

      // Send admin notification if there are permanent failures
      const adminNotified = await notifyAdminIfNeeded(
        existingResults,
        mergedPermanentFailed,
        nro,
        clienteNombre || "Valued Customer",
        event.organizationId,
      );

      await prisma.outboxEvent.update({
        where: { id: event.id },
        data: {
          emailSent: mergedSent.length > 0,
          emailSkipped:
            mergedSent.length === 0 && mergedPermanentFailed.length > 0,
          emailResults: {
            sent: mergedSent,
            permanentFailed: mergedPermanentFailed,
            adminNotified,
          },
        },
      });
    } else {
      // All emails either sent or permanently failed - mark as complete
      const adminNotified = await notifyAdminIfNeeded(
        existingResults,
        existingResults.permanentFailed || [],
        nro,
        clienteNombre || "Valued Customer",
        event.organizationId,
      );

      await prisma.outboxEvent.update({
        where: { id: event.id },
        data: {
          emailSent: (existingResults.sent?.length || 0) > 0,
          emailSkipped: true,
          emailResults: {
            ...existingResults,
            adminNotified,
          },
        },
      });
    }
  }
}

async function processDispatchOrderEmitted(event: Prisma.OutboxEventModel) {
  console.log("processDispatchOrderEmitted", event);
  const { secuencia, nro, usuario } = event.payload as {
    secuencia: number;
    nro: number;
    usuario: string;
    organizationId: string;
  };

  // Step 1: Generate PDF
  const pdfBuffer: Buffer = await generateDispatchOrderPDF(
    secuencia,
    event.organizationId,
  );

  console.log("pdfBuffer", pdfBuffer);

  // Step 2: Upload to S3 (if not done)
  if (!event.s3Uploaded) {
    await uploadDocumentBuffer(
      pdfBuffer,
      `dispatch-order-${nro}.pdf`,
      DocumentType.DISPATCH_ORDER,
      event.aggregateId,
      event.organizationId,
      usuario,
    );
    await prisma.outboxEvent.update({
      where: { id: event.id },
      data: { s3Uploaded: true },
    });
  }

  // Step 3: Send emails in batch (if not done and not skipped)
  if (!event.emailSent && !event.emailSkipped) {
    const warehouseManagers = await prisma.member.findMany({
      where: {
        organizationId: event.organizationId,
        role: "warehouse_manager",
      },
      select: {
        user: {
          select: {
            email: true,
          },
        },
      },
    });
    console.log("warehouseManagers", warehouseManagers);

    const warehouseManagerEmails = normalizeDispatchRecipientEmails(
      warehouseManagers.map((member) => member.user?.email),
    );

    const organization = await prisma.organization.findUnique({
      where: { id: event.organizationId },
      select: { name: true },
    });

    const existingResults: EmailResults =
      (event.emailResults as EmailResults) || {};
    console.log("existingResults", existingResults);
    const emails = filterPendingEmails(warehouseManagerEmails, existingResults);
    console.log("emails", emails);
    if (emails.length > 0) {
      const result: BatchEmailResult = await sendDispatchOrderEmailBatch(
        emails,
        nro,
        organization?.name,
        pdfBuffer,
      );

      // Merge new results with existing results
      const mergedSent = [...(existingResults.sent || []), ...result.success];
      const mergedPermanentFailed = [
        ...(existingResults.permanentFailed || []),
        ...result.permanentFailures,
      ];

      // Check if there are transient failures - these should trigger retry
      if (result.transientFailures.length > 0) {
        // Store partial progress before throwing
        await prisma.outboxEvent.update({
          where: { id: event.id },
          data: {
            emailResults: {
              sent: mergedSent,
              permanentFailed: mergedPermanentFailed,
              adminNotified: existingResults.adminNotified || false,
            },
          },
        });

        // Throw error to trigger retry for transient failures
        throw new Error(
          `Transient email failures: ${result.transientFailures
            .map((f) => `${f.email} (${f.error})`)
            .join(", ")}`,
        );
      }

      await prisma.outboxEvent.update({
        where: { id: event.id },
        data: {
          emailSent: mergedSent.length > 0,
          emailSkipped:
            mergedSent.length === 0 && mergedPermanentFailed.length > 0,
          emailResults: {
            sent: mergedSent,
            permanentFailed: mergedPermanentFailed,
            adminNotified: existingResults.adminNotified || false,
          },
        },
      });
    } else {
      // No emails to send (either no managers or all already processed)
      const hasNoWarehouseManagers = warehouseManagerEmails.length === 0;
      const allPermanentlyFailed =
        (existingResults.permanentFailed?.length || 0) > 0 &&
        (existingResults.sent?.length || 0) === 0;

      await prisma.outboxEvent.update({
        where: { id: event.id },
        data: {
          emailSent: (existingResults.sent?.length || 0) > 0,
          emailSkipped: hasNoWarehouseManagers || allPermanentlyFailed,
          emailResults: {
            ...existingResults,
            adminNotified: existingResults.adminNotified || false,
          },
        },
      });
    }
  }
}

async function processPurchaseOrderIssued(event: Prisma.OutboxEventModel) {
  const { secuencia, nro, usuario } = event.payload as {
    secuencia: number;
    nro: number;
    usuario: string;
    organizationId: string;
  };

  // Step 1: Generate PDF
  const pdfBuffer: Buffer = await generatePurchaseOrderPDF(
    secuencia,
    event.organizationId,
  );

  // Step 2: Upload to S3 (if not done). A re-issue creates a fresh event, so
  // each re-issue archives a new version of the document.
  if (!event.s3Uploaded) {
    await uploadDocumentBuffer(
      pdfBuffer,
      `purchase-order-${nro}.pdf`,
      DocumentType.PURCHASE_ORDER,
      event.aggregateId,
      event.organizationId,
      usuario,
    );
    await prisma.outboxEvent.update({
      where: { id: event.id },
      data: { s3Uploaded: true },
    });
  }

  // Step 3: Email the supplier (if not already done).
  if (!event.emailSent && !event.emailSkipped) {
    const purchaseOrder = await prisma.purchaseOrderG.findUnique({
      where: { POGId: event.aggregateId },
      select: { POGCorreo1: true, POGCorreo2: true },
    });

    const supplierEmails = normalizeDispatchRecipientEmails([
      purchaseOrder?.POGCorreo1,
      purchaseOrder?.POGCorreo2,
    ]);

    const organization = await prisma.organization.findUnique({
      where: { id: event.organizationId },
      select: { name: true },
    });

    const existingResults: EmailResults =
      (event.emailResults as EmailResults) || {};
    const emails = filterPendingEmails(supplierEmails, existingResults);

    if (emails.length > 0) {
      const result: BatchEmailResult = await sendPurchaseOrderEmailBatch(
        emails,
        nro,
        organization?.name,
        pdfBuffer,
      );

      const mergedSent = [...(existingResults.sent || []), ...result.success];
      const mergedPermanentFailed = [
        ...(existingResults.permanentFailed || []),
        ...result.permanentFailures,
      ];

      if (result.transientFailures.length > 0) {
        await prisma.outboxEvent.update({
          where: { id: event.id },
          data: {
            emailResults: {
              sent: mergedSent,
              permanentFailed: mergedPermanentFailed,
              adminNotified: existingResults.adminNotified || false,
            },
          },
        });
        throw new Error(
          `Transient email failures: ${result.transientFailures
            .map((f) => `${f.email} (${f.error})`)
            .join(", ")}`,
        );
      }

      await prisma.outboxEvent.update({
        where: { id: event.id },
        data: {
          emailSent: mergedSent.length > 0,
          emailSkipped:
            mergedSent.length === 0 && mergedPermanentFailed.length > 0,
          emailResults: {
            sent: mergedSent,
            permanentFailed: mergedPermanentFailed,
            adminNotified: existingResults.adminNotified || false,
          },
        },
      });
    } else {
      const hasNoRecipients = supplierEmails.length === 0;
      await prisma.outboxEvent.update({
        where: { id: event.id },
        data: {
          emailSent: (existingResults.sent?.length || 0) > 0,
          emailSkipped: hasNoRecipients,
          emailResults: {
            ...existingResults,
            adminNotified: existingResults.adminNotified || false,
          },
        },
      });
    }
  }
}

/**
 * Processes a single OutboxEvent by ID, called from the BullMQ worker.
 * Uses the same optimistic-claim pattern as processOutboxEvents() to be
 * safe against concurrent cron and BullMQ runs.
 */
export async function processSingleOutboxEvent(eventId: number): Promise<void> {
  const event = await prisma.outboxEvent.findUnique({
    where: { id: eventId },
  });

  if (!event) {
    // Deleted or never existed - no-op so BullMQ marks the job complete.
    console.warn(`[outbox-worker] Event ${eventId} not found; skipping.`);
    return;
  }

  // Already processed (cron ran first) - skip silently.
  if (event.status === OutboxStatus.PROCESSED) {
    console.log(`[outbox-worker] Event ${eventId} already PROCESSED; skipping.`);
    return;
  }

  // Optimistic claim: PENDING -> PROCESSING
  const claimed = await prisma.outboxEvent.updateMany({
    where: { id: event.id, status: OutboxStatus.PENDING },
    data: {
      status: OutboxStatus.PROCESSING,
      attempts: { increment: 1 },
    },
  });

  if (claimed.count === 0) {
    // Another worker beat us to it.
    console.log(
      `[outbox-worker] Event ${eventId} already claimed by another worker; skipping.`,
    );
    return;
  }

  try {
    await handleEvent(event);

    await prisma.outboxEvent.update({
      where: { id: event.id },
      data: { status: OutboxStatus.PROCESSED, processedAt: new Date() },
    });
  } catch (error: any) {
    const nextAttempt = event.attempts + 1;
    const isMaxed = nextAttempt >= event.maxAttempts;
    const delayMs = Math.pow(3, nextAttempt) * 60_000; // 1min, 5min, 15min

    await prisma.outboxEvent.update({
      where: { id: event.id },
      data: {
        status: isMaxed ? OutboxStatus.FAILED : OutboxStatus.PENDING,
        lastError: error?.message?.substring(0, 500) ?? "Unknown error",
        processAfter: new Date(Date.now() + delayMs),
      },
    });

    // Re-throw so BullMQ knows the job failed and applies its own retry.
    throw error;
  }
}

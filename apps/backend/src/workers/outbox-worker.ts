import { prisma } from "../core/db.js";
import { generateFacturaPDF } from "../api/factura/pdf/factura-pdf.service.js";
import { generateDispatchOrderDocument } from "../api/dispatch-order/pdf/dispatch-order-pdf.service.js";
import { generatePurchaseOrderPDF } from "../api/purchase-order/pdf/purchase-order-pdf.service.js";
import {
  removeEarlierGeneratedDocuments,
  uploadDocumentBuffer,
} from "../api/documents/documents.service.js";
import {
  sendInvoiceEmailBatch,
  sendDispatchOrderEmailBatch,
  sendDispatchOrderIssuedClientEmailBatch,
  sendPurchaseOrderEmailBatch,
  sendPurchaseOrderVoidedEmailBatch,
  sendAdminInvoiceFailureNotification,
  type BatchEmailResult,
} from "../utils/email.service.js";
import {
  buildDispatchWarehouseRecipients,
  filterPendingEmails,
  normalizeDispatchRecipientEmails,
} from "./outbox-worker.helpers.js";
import { outboxEmailDisabled } from "../utils/outbox-email-payload.js";
import {
  purchaseOrderPdfFileName,
  purchaseOrderPdfKind,
  purchaseOrderPdfSuffix,
} from "../api/purchase-order/pdf/purchase-order-pdf-name.js";
import {
  DocumentType,
  Prisma,
  OutboxStatus,
} from "../generated/prisma/client.js";

// Type for email results stored in outbox event
type EmailResults = {
  sent?: string[];
  permanentFailed?: Array<{ email: string; error: string }>;
  adminNotified?: boolean;
  /** Dispatch order emitted only: client copy tracked apart from the warehouse emails. */
  client?: {
    sent?: string[];
    permanentFailed?: Array<{ email: string; error: string }>;
    done?: boolean;
  };
};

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
      case "PURCHASE_ORDER_VOIDED":
        await processPurchaseOrderVoided(event);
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
    emails: chosenEmails,
    nro,
    clienteNombre,
    usuario,
  } = event.payload as {
    secuencia: number;
    clienteEmail: string;
    clienteEmail2: string;
    /** Recipients picked in the dialog; falls back to clienteEmail/clienteEmail2. */
    emails?: string[];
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

  // Invoice created without emailing the client: the PDF is archived, nothing is sent.
  if (outboxEmailDisabled(event.payload)) {
    await markEmailSkipped(event);
    return;
  }

  // Step 3: Send emails in batch (if not done and not skipped)
  if (!event.emailSent && !event.emailSkipped) {
    // Collect all valid emails
    let emails = (
      chosenEmails?.length ? chosenEmails : [clienteEmail, clienteEmail2]
    ).filter((email) => email && email !== "N/A");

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

/** Marks the event's email step as skipped (document issued without emailing it). */
async function markEmailSkipped(event: Prisma.OutboxEventModel) {
  if (event.emailSkipped) return;
  await prisma.outboxEvent.update({
    where: { id: event.id },
    data: { emailSkipped: true },
  });
}

async function processDispatchOrderEmitted(event: Prisma.OutboxEventModel) {
  const { secuencia, nro, usuario, emails: chosenEmails } = event.payload as {
    secuencia: number;
    nro: number;
    usuario: string;
    organizationId: string;
    /** Client-copy recipients picked in the emit dialog; falls back to DOGCorreo1/2. */
    emails?: string[];
  };

  // Step 1: Generate the single document (client variant) and the pick list that goes
  // in the warehouse email body only
  const { pdfBuffer, pickList } = await generateDispatchOrderDocument(
    secuencia,
    event.organizationId,
  );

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

  const dispatchOrder = await prisma.dispatchOrderG.findUnique({
    where: { DOGId: event.aggregateId },
    select: {
      DOGNro: true,
      DOGCorreo1: true,
      DOGCorreo2: true,
      cltemae: { select: { CRazonSocial: true, CNombreCliente: true } },
    },
  });
  const clientName =
    dispatchOrder?.cltemae.CRazonSocial?.trim() ||
    dispatchOrder?.cltemae.CNombreCliente ||
    "Client";

  const organization = await prisma.organization.findUnique({
    where: { id: event.organizationId },
    select: { name: true },
  });

  // Emitted without emailing the client: the warehouse still gets its pick list, but
  // without the sales/admin copies (they get theirs when the client copy is resent).
  const emailDisabled = outboxEmailDisabled(event.payload);

  // Steps 3 and 4 send the same document and are independent: a failing client email must not stop the warehouse
  // from getting its document (and vice versa). Both run, then any error triggers a retry.
  const errors: unknown[] = [];

  try {
    await sendWarehouseEmails(event, {
      nro,
      organizationName: organization?.name,
      pdfBuffer,
      summary: { ...pickList, clientName },
      includeInternalCopies: !emailDisabled,
    });
  } catch (err) {
    errors.push(err);
  }

  try {
    await sendClientCopy(event, {
      nro,
      pdfBuffer,
      organizationName: organization?.name,
      clientName,
      // Empty list: the client step is marked done without sending anything.
      clientEmails: emailDisabled
        ? []
        : normalizeDispatchRecipientEmails(
            chosenEmails?.length
              ? chosenEmails
              : [dispatchOrder?.DOGCorreo1, dispatchOrder?.DOGCorreo2],
          ),
    });
  } catch (err) {
    errors.push(err);
  }

  if (errors.length > 0) {
    throw errors[0];
  }
}

/** Step 3: emails the warehouse managers the pick list + document to be signed. */
async function sendWarehouseEmails(
  event: Prisma.OutboxEventModel,
  params: {
    nro: number;
    organizationName: string | undefined;
    pdfBuffer: Buffer;
    summary: Parameters<typeof sendDispatchOrderEmailBatch>[4];
    includeInternalCopies: boolean;
  },
) {
  if (event.emailSent || event.emailSkipped) return;

  const warehouseManagers = await prisma.member.findMany({
    where: {
      organizationId: event.organizationId,
      role: "warehouse_manager",
    },
    select: { user: { select: { email: true } } },
  });

  const warehouseManagerEmails = buildDispatchWarehouseRecipients(
    warehouseManagers.map((member) => member.user?.email),
    { includeInternalCopies: params.includeInternalCopies },
  );

  const existingResults: EmailResults =
    (event.emailResults as EmailResults) || {};
  const emails = filterPendingEmails(warehouseManagerEmails, existingResults);

  if (emails.length === 0) {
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
    return;
  }

  const result: BatchEmailResult = await sendDispatchOrderEmailBatch(
    emails,
    params.nro,
    params.organizationName,
    params.pdfBuffer,
    params.summary,
  );

  const mergedSent = [...(existingResults.sent || []), ...result.success];
  const mergedPermanentFailed = [
    ...(existingResults.permanentFailed || []),
    ...result.permanentFailures,
  ];

  // Re-read so the client results saved by the other step are not overwritten.
  const latest = await prisma.outboxEvent.findUnique({
    where: { id: event.id },
    select: { emailResults: true },
  });
  const latestResults: EmailResults =
    (latest?.emailResults as EmailResults) || {};

  const nextResults: EmailResults = {
    ...latestResults,
    sent: mergedSent,
    permanentFailed: mergedPermanentFailed,
    adminNotified: existingResults.adminNotified || false,
  };

  if (result.transientFailures.length > 0) {
    // Store partial progress, then throw to trigger a retry for the transient failures
    await prisma.outboxEvent.update({
      where: { id: event.id },
      data: { emailResults: nextResults },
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
      emailSkipped: mergedSent.length === 0 && mergedPermanentFailed.length > 0,
      emailResults: nextResults,
    },
  });
}

/**
 * Step 4: sends the client the dispatch order document (the same one the warehouse gets).
 *
 * Retried up to maxAttempts, so recipients are tracked in `emailResults.client`, apart
 * from the warehouse results, and a retry only emails whoever is still pending.
 */
async function sendClientCopy(
  event: Prisma.OutboxEventModel,
  params: {
    nro: number;
    pdfBuffer: Buffer;
    organizationName: string | undefined;
    clientName: string;
    clientEmails: string[];
  },
) {
  const fresh = await prisma.outboxEvent.findUnique({
    where: { id: event.id },
    select: { emailResults: true },
  });
  const existingResults: EmailResults =
    (fresh?.emailResults as EmailResults) || {};
  const clientResults = existingResults.client ?? {};

  if (clientResults.done) return;

  const pending = filterPendingEmails(params.clientEmails, clientResults);
  if (pending.length === 0) {
    await prisma.outboxEvent.update({
      where: { id: event.id },
      data: {
        emailResults: {
          ...existingResults,
          client: { ...clientResults, done: true },
        },
      },
    });
    return;
  }

  const result = await sendDispatchOrderIssuedClientEmailBatch(
    pending,
    params.nro,
    params.organizationName,
    params.clientName,
    params.pdfBuffer,
  );

  const nextClient = {
    sent: [...(clientResults.sent || []), ...result.success],
    permanentFailed: [
      ...(clientResults.permanentFailed || []),
      ...result.permanentFailures,
    ],
    done: result.transientFailures.length === 0,
  };

  // Re-read once more: the warehouse step may have written while we were sending.
  const latest = await prisma.outboxEvent.findUnique({
    where: { id: event.id },
    select: { emailResults: true },
  });
  await prisma.outboxEvent.update({
    where: { id: event.id },
    data: {
      emailResults: {
        ...((latest?.emailResults as EmailResults) || {}),
        client: nextClient,
      },
    },
  });

  if (result.transientFailures.length > 0) {
    throw new Error(
      `Transient client email failures: ${result.transientFailures
        .map((f) => `${f.email} (${f.error})`)
        .join(", ")}`,
    );
  }
}

async function processPurchaseOrderIssued(event: Prisma.OutboxEventModel) {
  const { secuencia, nro, usuario, emails: chosenEmails } = event.payload as {
    secuencia: number;
    nro: number;
    usuario: string;
    organizationId: string;
    /** Supplier recipients picked in the issue dialog; falls back to POGCorreo1/2. */
    emails?: string[];
  };

  // Voided before this email went out: the supplier must not receive it now.
  const current = await prisma.purchaseOrderG.findUnique({
    where: { POGId: event.aggregateId },
    select: { POGEstado: true },
  });
  if (current?.POGEstado === "VOIDED") {
    await prisma.outboxEvent.update({
      where: { id: event.id },
      data: { emailSkipped: true },
    });
    return;
  }

  // Step 1: Generate PDF
  const pdfBuffer: Buffer = await generatePurchaseOrderPDF(
    secuencia,
    event.organizationId,
  );

  // Step 2: Upload to S3 (if not done). Each PDF is named after why it was
  // generated (see purchase-order-pdf-name.ts) and replaces the earlier one of
  // the same kind, so an order keeps at most one issued, one re-issued and one
  // invoiced-prices PDF — the latest of each. Cleaning up before s3Uploaded is
  // set means a retry after a crash still ends with a single copy.
  if (!event.s3Uploaded) {
    const kind = purchaseOrderPdfKind(event.payload);
    const fileName = purchaseOrderPdfFileName(nro, kind);
    const document = await uploadDocumentBuffer(
      pdfBuffer,
      fileName,
      DocumentType.PURCHASE_ORDER,
      event.aggregateId,
      event.organizationId,
      usuario,
      "application/pdf",
      purchaseOrderPdfSuffix(kind),
    );
    await removeEarlierGeneratedDocuments({
      organizationId: event.organizationId,
      documentType: DocumentType.PURCHASE_ORDER,
      documentId: event.aggregateId,
      originalFileName: fileName,
      keepDocId: document.DOCId,
    });
    await prisma.outboxEvent.update({
      where: { id: event.id },
      data: { s3Uploaded: true },
    });
  }

  // Issued without emailing the supplier: the PDF is archived, nothing is sent.
  if (outboxEmailDisabled(event.payload)) {
    await markEmailSkipped(event);
    return;
  }

  // Step 3: Email the supplier (if not already done).
  if (!event.emailSent && !event.emailSkipped) {
    const purchaseOrder = await prisma.purchaseOrderG.findUnique({
      where: { POGId: event.aggregateId },
      select: { POGCorreo1: true, POGCorreo2: true },
    });

    const supplierEmails = normalizeDispatchRecipientEmails(
      chosenEmails?.length
        ? chosenEmails
        : [purchaseOrder?.POGCorreo1, purchaseOrder?.POGCorreo2],
    );

    const organization = await prisma.organization.findUnique({
      where: { id: event.organizationId },
      select: { name: true },
    });

    await deliverSupplierEmails(event, supplierEmails, (emails) =>
      sendPurchaseOrderEmailBatch(emails, nro, organization?.name, pdfBuffer),
    );
  }
}

async function processPurchaseOrderVoided(event: Prisma.OutboxEventModel) {
  if (event.emailSent || event.emailSkipped) return;

  const { secuencia, nro, emails, message } = event.payload as {
    secuencia: number;
    nro: number;
    emails: string[];
    message: string;
  };

  // The order is already VOIDED, so the PDF comes out marked as such.
  const pdfBuffer = await generatePurchaseOrderPDF(
    secuencia,
    event.organizationId,
  );

  await deliverSupplierEmails(
    event,
    normalizeDispatchRecipientEmails(emails),
    (pending) =>
      sendPurchaseOrderVoidedEmailBatch(pending, nro, message, pdfBuffer),
  );
}

/**
 * Sends to the recipients still pending on the event and records the outcome.
 * Throws on transient failures so the event is retried.
 */
async function deliverSupplierEmails(
  event: Prisma.OutboxEventModel,
  supplierEmails: string[],
  send: (emails: string[]) => Promise<BatchEmailResult>,
) {
  const existingResults: EmailResults =
    (event.emailResults as EmailResults) || {};
  const emails = filterPendingEmails(supplierEmails, existingResults);

  if (emails.length > 0) {
    const result = await send(emails);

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

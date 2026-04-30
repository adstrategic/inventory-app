import { Worker } from "bullmq";

import { processSingleOutboxEvent } from "../workers/outbox-worker.js";
import { getStatementData } from "../api/factura/factura.service.js";
import { generateStatementPDF } from "../api/factura/pdf/statement-pdf.service.js";
import { sendStatementEmail } from "../utils/email.service.js";
import { notifyClientDispatchedWithEmitPdfFromS3 } from "../api/dispatch-order/dispatch-order.service.js";
import { getWorkerConnectionOptions } from "./connection.js";
import type {
  OutboxProcessJobData,
  EmailStatementJobData,
  EmailDispatchDispatchedJobData,
} from "./queues.js";

const connection = getWorkerConnectionOptions();

export function startOutboxWorker(): Worker<OutboxProcessJobData> {
  const worker = new Worker<OutboxProcessJobData>(
    "outbox-process",
    async (job) => {
      await processSingleOutboxEvent(job.data.eventId);
    },
    { connection },
  );

  worker.on("failed", (job, err) => {
    console.error(
      `[queue] outbox-process job ${String(job?.id)} (eventId=${String(job?.data.eventId)}) failed:`,
      err instanceof Error ? err.message : err,
    );
  });

  return worker;
}

export function startStatementEmailWorker(): Worker<EmailStatementJobData> {
  const worker = new Worker<EmailStatementJobData>(
    "email-statement",
    async (job) => {
      const { clienteId, organizationId, email } = job.data;

      const { clientName } = await getStatementData(clienteId, organizationId);

      const pdfBuffer = await generateStatementPDF(clienteId, organizationId);

      const statementDate = new Date().toLocaleDateString("en-US", {
        month: "2-digit",
        day: "2-digit",
        year: "numeric",
      });

      await sendStatementEmail(email, clientName, statementDate, pdfBuffer);
    },
    { connection },
  );

  worker.on("failed", (job, err) => {
    console.error(
      `[queue] email-statement job ${String(job?.id)} (clienteId=${String(job?.data.clienteId)}) failed:`,
      err instanceof Error ? err.message : err,
    );
  });

  return worker;
}

export function startDispatchDispatchedEmailWorker(): Worker<EmailDispatchDispatchedJobData> {
  const worker = new Worker<EmailDispatchDispatchedJobData>(
    "email-dispatch-dispatched",
    async (job) => {
      const {
        dispatchOrderGId,
        DOGNro,
        organizationId,
        clienteEmail1,
        clienteEmail2,
        clientDisplayName,
      } = job.data;

      await notifyClientDispatchedWithEmitPdfFromS3({
        DOGId: dispatchOrderGId,
        DOGNro,
        DOGCorreo1: clienteEmail1,
        DOGCorreo2: clienteEmail2,
        clientDisplayName,
        organizationId,
      });
    },
    { connection },
  );

  worker.on("failed", (job, err) => {
    console.error(
      `[queue] email-dispatch-dispatched job ${String(job?.id)} (DOGId=${String(job?.data.dispatchOrderGId)}) failed:`,
      err instanceof Error ? err.message : err,
    );
  });

  return worker;
}

export function startWorkers(): {
  outboxWorker: Worker<OutboxProcessJobData>;
  statementEmailWorker: Worker<EmailStatementJobData>;
  dispatchDispatchedEmailWorker: Worker<EmailDispatchDispatchedJobData>;
} {
  const outboxWorker = startOutboxWorker();
  const statementEmailWorker = startStatementEmailWorker();
  const dispatchDispatchedEmailWorker = startDispatchDispatchedEmailWorker();

  console.log(
    "[queue] Workers started: outbox-process, email-statement, email-dispatch-dispatched",
  );
  return { outboxWorker, statementEmailWorker, dispatchDispatchedEmailWorker };
}

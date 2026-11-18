import { Worker } from "bullmq";

import { processSingleOutboxEvent } from "../workers/outbox-worker.js";
import { getStatementData } from "../api/factura/factura.service.js";
import { generateStatementPDF } from "../api/factura/pdf/statement-pdf.service.js";
import { sendStatementEmail } from "../utils/email.service.js";
import {
  sendAuthOrganizationInvitationEmail,
  sendAuthResetPasswordEmail,
} from "../utils/email.service.js";
import { createAuthEmailJobProcessor } from "./auth-email.processor.js";
import { getWorkerConnectionOptions } from "./connection.js";
import type {
  OutboxProcessJobData,
  EmailStatementJobData,
} from "./queues.js";
import { type AuthEmailJobData } from "./queues.js";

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

      const { clientName, total } = await getStatementData(
        clienteId,
        organizationId,
      );

      const pdfBuffer = await generateStatementPDF(clienteId, organizationId);

      await sendStatementEmail(email, clientName, total, pdfBuffer);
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

const processAuthEmailJob = createAuthEmailJobProcessor({
  sendInvitation: sendAuthOrganizationInvitationEmail,
  sendResetPassword: sendAuthResetPasswordEmail,
});

export function startAuthEmailWorker(): Worker<AuthEmailJobData> {
  const worker = new Worker<AuthEmailJobData>(
    "auth-email",
    async (job) => {
      await processAuthEmailJob(job);
      console.info("auth_email_sent", {
        kind: job.name,
        jobId: String(job.id),
        to:
          "to" in job.data && typeof job.data.to === "string"
            ? job.data.to.trim().toLowerCase()
            : "unknown",
      });
    },
    { connection },
  );

  worker.on("failed", (job, err) => {
    console.error(
      `[queue] auth-email job ${String(job?.id)} (${job?.name ?? "unknown"}) failed:`,
      err instanceof Error ? err.message : err,
    );
  });

  return worker;
}

export function startWorkers(): {
  authEmailWorker: Worker<AuthEmailJobData>;
  outboxWorker: Worker<OutboxProcessJobData>;
  statementEmailWorker: Worker<EmailStatementJobData>;
} {
  const authEmailWorker = startAuthEmailWorker();
  const outboxWorker = startOutboxWorker();
  const statementEmailWorker = startStatementEmailWorker();

  console.log(
    "[queue] Workers started: auth-email, outbox-process, email-statement",
  );
  return {
    authEmailWorker,
    outboxWorker,
    statementEmailWorker,
  };
}

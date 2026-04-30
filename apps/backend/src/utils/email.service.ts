import { Resend } from "resend";

// Inicializar cliente Resend
const resend = new Resend(process.env.RESEND_API_KEY);

// Types for batch email results
export interface BatchEmailResult {
  success: string[];
  permanentFailures: Array<{ email: string; error: string }>;
  transientFailures: Array<{ email: string; error: string }>;
}

// Error classification helper
function isTransientError(error: any): boolean {
  const transientCodes = ["rate_limit_exceeded", "internal_server_error"];
  const transientStatusCodes = [429, 500, 502, 503, 504];

  return (
    transientCodes.includes(error?.name) ||
    transientStatusCodes.includes(error?.statusCode) ||
    error?.code === "ECONNREFUSED" ||
    error?.code === "ETIMEDOUT" ||
    error?.code === "ENOTFOUND"
  );
}

/**
 * Envía notificaciones por email a los bodegueros cuando se emite un dispatch order
 * @param emails - Array de emails de los bodegueros
 * @param dispatchOrderNumber - Número de la dispatch order emitida
 * @param organizationName - Nombre de la organización (opcional)
 * @param pdfBuffer - Buffer del PDF de la dispatch order para adjuntar (opcional)
 */
export async function sendDispatchOrderNotification(
  emails: string[],
  dispatchOrderNumber: number,
  organizationName?: string,
  pdfBuffer?: Buffer,
): Promise<void> {
  if (!process.env.RESEND_API_KEY) {
    console.warn("RESEND_API_KEY is not configured. No emails will be sent.");
    return;
  }

  if (!process.env.RESEND_FROM_EMAIL) {
    console.warn(
      "RESEND_FROM_EMAIL is not configured. No emails will be sent.",
    );
    return;
  }

  if (emails.length === 0) {
    console.log("No warehouse staff to notify.");
    return;
  }

  const fromEmail = process.env.RESEND_FROM_EMAIL;
  const subject = `New Dispatch Order Issued - #${dispatchOrderNumber}`;

  const organizationText = organizationName
    ? ` from organization ${organizationName}`
    : "";

  const htmlContent = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #333;">New Dispatch Order Issued</h2>
      <p>Hello,</p>
      <p>A new dispatch order${organizationText} has been issued that requires your review.</p>
      <p><strong>Dispatch Order Number:</strong> #${dispatchOrderNumber}</p>
      <p>Please review the dispatch order document attached.</p>
      <p>Regards,<br>Inventory System</p>
    </div>
  `;

  const textContent = `A new dispatch order${organizationText} has been issued that requires your review.\n\nDispatch Order Number: #${dispatchOrderNumber}\n\n`;

  // Preparar attachments si hay PDF
  const attachments = pdfBuffer
    ? [
        {
          content: pdfBuffer.toString("base64"),
          filename: `dispatch-order-${dispatchOrderNumber}.pdf`,
        },
      ]
    : undefined;

  const emailPromises = emails.map((email) =>
    resend.emails.send({
      from: fromEmail,
      to: email,
      subject: subject,
      html: htmlContent,
      text: textContent,
      ...(attachments && { attachments }),
    }),
  );

  const results = await Promise.allSettled(emailPromises);
}

/**
 * Sends invoice email to client with PDF attachment
 */
export async function sendInvoiceEmail(
  email: string,
  invoiceNumber: number,
  clienteNombre: string,
  pdfBuffer: Buffer,
  organizationId?: string,
): Promise<void> {
  if (!process.env.RESEND_API_KEY || !process.env.RESEND_FROM_EMAIL) {
    console.warn("Email service not configured. Invoice email not sent.");
    return;
  }

  if (!email || email === "N/A") {
    console.log(`No valid email address for invoice #${invoiceNumber}`);
    return;
  }

  const fromEmail = process.env.RESEND_FROM_EMAIL;
  const subject = `Invoice #${invoiceNumber} - ${clienteNombre}`;

  const htmlContent = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #333;">Invoice #${invoiceNumber}</h2>
      <p>Dear ${clienteNombre},</p>
      <p>Please find attached your invoice #${invoiceNumber}.</p>
      <p>If you have any questions, please don't hesitate to contact us.</p>
      <p>Regards,<br>CIMA PRODUCE INC.</p>
    </div>
  `;

  const textContent = `Dear ${clienteNombre},\n\nPlease find attached your invoice #${invoiceNumber}.\n\nRegards,\nCIMA PRODUCE INC.`;

  await resend.emails.send({
    from: fromEmail,
    to: email,
    subject: subject,
    html: htmlContent,
    text: textContent,
    attachments: [
      {
        content: pdfBuffer.toString("base64"),
        filename: `invoice-${invoiceNumber}.pdf`,
      },
    ],
  });
}

/**
 * Sends statement email to client with PDF attachment
 */
export async function sendStatementEmail(
  toEmail: string,
  clientName: string,
  statementDate: string,
  pdfBuffer: Buffer,
): Promise<void> {
  if (!process.env.RESEND_API_KEY || !process.env.RESEND_FROM_EMAIL) {
    console.warn("Email service not configured. Statement email not sent.");
    return;
  }

  if (!toEmail || toEmail === "N/A") {
    console.log(`No valid email address for statement to ${clientName}`);
    return;
  }

  const fromEmail = process.env.RESEND_FROM_EMAIL;
  const subject = `Statement - ${clientName} - ${statementDate}`;
  const safeName = clientName.replace(/[^a-zA-Z0-9]/g, "-");
  const filename = `statement-${safeName}-${statementDate.replace(/\//g, "-")}.pdf`;

  const htmlContent = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #333;">Account Statement</h2>
      <p>Dear ${clientName},</p>
      <p>Please find attached your account statement as of ${statementDate}.</p>
      <p>If you have any questions, please don't hesitate to contact us.</p>
      <p>Regards,<br>CIMA PRODUCE INC.</p>
    </div>
  `;

  const textContent = `Dear ${clientName},\n\nPlease find attached your account statement as of ${statementDate}.\n\nRegards,\nCIMA PRODUCE INC.`;

  await resend.emails.send({
    from: fromEmail,
    to: toEmail,
    subject: subject,
    html: htmlContent,
    text: textContent,
    attachments: [
      {
        content: pdfBuffer.toString("base64"),
        filename,
      },
    ],
  });
}

/**
 * Builds HTML content for invoice email
 */
function buildInvoiceEmailHtml(
  invoiceNumber: number,
  clienteNombre: string,
): string {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #333;">Invoice #${invoiceNumber}</h2>
      <p>Dear ${clienteNombre},</p>
      <p>Please find attached your invoice #${invoiceNumber}.</p>
      <p>If you have any questions, please don't hesitate to contact us.</p>
      <p>Regards,<br>CIMA PRODUCE INC.</p>
    </div>
  `;
}

/**
 * Builds text content for invoice email
 */
function buildInvoiceEmailText(
  invoiceNumber: number,
  clienteNombre: string,
): string {
  return `Dear ${clienteNombre},\n\nPlease find attached your invoice #${invoiceNumber}.\n\nRegards,\nCIMA PRODUCE INC.`;
}

/**
 * Sends invoice emails in batch using Resend batch API
 * Returns detailed results for each email (success, permanent failure, transient failure)
 */
export async function sendInvoiceEmailBatch(
  emails: string[],
  invoiceNumber: number,
  clienteNombre: string,
  pdfBuffer: Buffer,
): Promise<BatchEmailResult> {
  if (!process.env.RESEND_API_KEY || !process.env.RESEND_FROM_EMAIL) {
    console.warn("Email service not configured. Invoice emails not sent.");
    return {
      success: [],
      permanentFailures: emails.map((email) => ({
        email,
        error: "Email service not configured",
      })),
      transientFailures: [],
    };
  }

  // Filter out invalid emails
  const validEmails = emails.filter((email) => email && email !== "N/A");

  if (validEmails.length === 0) {
    return {
      success: [],
      permanentFailures: [],
      transientFailures: [],
    };
  }

  const fromEmail = process.env.RESEND_FROM_EMAIL;
  const subject = `Invoice #${invoiceNumber} - ${clienteNombre}`;
  const htmlContent = buildInvoiceEmailHtml(invoiceNumber, clienteNombre);
  const textContent = buildInvoiceEmailText(invoiceNumber, clienteNombre);
  const attachment = {
    content: pdfBuffer.toString("base64"),
    filename: `invoice-${invoiceNumber}.pdf`,
  };

  // Prepare batch email payloads
  const emailPayloads = validEmails.map((email) => ({
    from: fromEmail,
    to: email,
    subject: subject,
    html: htmlContent,
    text: textContent,
    attachments: [attachment],
  }));

  try {
    // Send emails in parallel using Promise.allSettled
    // This provides similar performance to batch API while being compatible
    const emailPromises = emailPayloads.map((payload, index) =>
      resend.emails
        .send(payload)
        .then(() => ({ email: validEmails[index], success: true }))
        .catch((error: any) => ({
          email: validEmails[index],
          success: false,
          error,
        })),
    );

    const results = await Promise.allSettled(emailPromises);

    // Process results
    const success: string[] = [];
    const permanentFailures: Array<{ email: string; error: string }> = [];
    const transientFailures: Array<{ email: string; error: string }> = [];

    for (const result of results) {
      if (result.status === "fulfilled") {
        const emailResult = result.value;
        if (emailResult.success) {
          success.push(emailResult.email!);
        } else {
          // Type guard: if success is false, error must exist
          const errorResult = emailResult as {
            email: string;
            success: false;
            error: any;
          };
          // Classify the error
          if (isTransientError(errorResult.error)) {
            transientFailures.push({
              email: errorResult.email,
              error:
                errorResult.error?.message ||
                errorResult.error?.name ||
                "Transient error",
            });
          } else {
            permanentFailures.push({
              email: errorResult.email,
              error:
                errorResult.error?.message ||
                errorResult.error?.name ||
                "Permanent error",
            });
          }
        }
      } else {
        // Promise itself was rejected - treat as transient
        transientFailures.push({
          email: "unknown",
          error: result.reason?.message || "Promise rejection",
        });
      }
    }

    return {
      success,
      permanentFailures,
      transientFailures,
    };
  } catch (error: any) {
    // Network or other errors - classify
    if (isTransientError(error)) {
      return {
        success: [],
        permanentFailures: [],
        transientFailures: validEmails.map((email) => ({
          email,
          error: error.message || "Network error",
        })),
      };
    } else {
      return {
        success: [],
        permanentFailures: validEmails.map((email) => ({
          email,
          error: error.message || "Unknown error",
        })),
        transientFailures: [],
      };
    }
  }
}

/**
 * Builds HTML content for dispatch order email
 */
function buildDispatchOrderEmailHtml(
  dispatchOrderNumber: number,
  organizationName?: string,
): string {
  const organizationText = organizationName
    ? ` from organization ${organizationName}`
    : "";
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #333;">New Dispatch Order Issued</h2>
      <p>Hello,</p>
      <p>A new dispatch order${organizationText} has been issued that requires your review.</p>
      <p><strong>Dispatch Order Number:</strong> #${dispatchOrderNumber}</p>
      <p>Please review the dispatch order document attached.</p>
      <p>Regards,<br>Inventory System</p>
    </div>
  `;
}

/**
 * Builds text content for dispatch order email
 */
function buildDispatchOrderEmailText(
  dispatchOrderNumber: number,
  organizationName?: string,
): string {
  const organizationText = organizationName
    ? ` from organization ${organizationName}`
    : "";
  return `A new dispatch order${organizationText} has been issued that requires your review.\n\nDispatch Order Number: #${dispatchOrderNumber}\n\nPlease review the dispatch order document attached.\n\nRegards,\nInventory System`;
}

function buildDispatchOrderDispatchedClientEmailHtml(
  dispatchOrderNumber: number,
  organizationName: string | undefined,
  clientName: string,
): string {
  const organizationText = organizationName
    ? ` (${organizationName})`
    : "";
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #333;">Dispatch Order #${dispatchOrderNumber}</h2>
      <p>Dear ${clientName},</p>
      <p>Your dispatch order #${dispatchOrderNumber}${organizationText} has been dispatched.</p>
      <p>Please find the dispatch order document attached.</p>
      <p>If you have any questions, please don't hesitate to contact us.</p>
      <p>Regards,<br>CIMA PRODUCE INC.</p>
    </div>
  `;
}

function buildDispatchOrderDispatchedClientEmailText(
  dispatchOrderNumber: number,
  organizationName: string | undefined,
  clientName: string,
): string {
  const organizationText = organizationName
    ? ` (${organizationName})`
    : "";
  return `Dear ${clientName},\n\nYour dispatch order #${dispatchOrderNumber}${organizationText} has been dispatched.\n\nPlease find the dispatch order document attached.\n\nIf you have any questions, please don't hesitate to contact us.\n\nRegards,\nCIMA PRODUCE INC.`;
}

/**
 * Sends dispatched dispatch-order emails to the client (Resend, same attachment to each address).
 */
export async function sendDispatchOrderDispatchedClientEmailBatch(
  emails: string[],
  dispatchOrderNumber: number,
  organizationName: string | undefined,
  clientName: string,
  pdfBuffer: Buffer,
): Promise<BatchEmailResult> {
  if (!process.env.RESEND_API_KEY || !process.env.RESEND_FROM_EMAIL) {
    console.warn(
      "Email service not configured. Dispatch order client emails not sent.",
    );
    return {
      success: [],
      permanentFailures: emails.map((email) => ({
        email,
        error: "Email service not configured",
      })),
      transientFailures: [],
    };
  }

  const validEmails = emails.filter((email) => email && email !== "N/A");

  if (validEmails.length === 0) {
    return {
      success: [],
      permanentFailures: [],
      transientFailures: [],
    };
  }

  const fromEmail = process.env.RESEND_FROM_EMAIL;
  const subject = `Dispatch Order #${dispatchOrderNumber} — Dispatched`;
  const htmlContent = buildDispatchOrderDispatchedClientEmailHtml(
    dispatchOrderNumber,
    organizationName,
    clientName,
  );
  const textContent = buildDispatchOrderDispatchedClientEmailText(
    dispatchOrderNumber,
    organizationName,
    clientName,
  );
  const attachment = {
    content: pdfBuffer.toString("base64"),
    filename: `dispatch-order-${dispatchOrderNumber}.pdf`,
  };

  const emailPayloads = validEmails.map((email) => ({
    from: fromEmail,
    to: email,
    subject,
    html: htmlContent,
    text: textContent,
    attachments: [attachment],
  }));

  try {
    const emailPromises = emailPayloads.map((payload, index) =>
      resend.emails
        .send(payload)
        .then(() => ({ email: validEmails[index], success: true }))
        .catch((error: any) => ({
          email: validEmails[index],
          success: false,
          error,
        })),
    );

    const results = await Promise.allSettled(emailPromises);

    const success: string[] = [];
    const permanentFailures: Array<{ email: string; error: string }> = [];
    const transientFailures: Array<{ email: string; error: string }> = [];

    for (const result of results) {
      if (result.status === "fulfilled") {
        const emailResult = result.value;
        if (emailResult.success) {
          success.push(emailResult.email!);
        } else {
          const errorResult = emailResult as {
            email: string;
            success: false;
            error: any;
          };
          if (isTransientError(errorResult.error)) {
            transientFailures.push({
              email: errorResult.email,
              error:
                errorResult.error?.message ||
                errorResult.error?.name ||
                "Transient error",
            });
          } else {
            permanentFailures.push({
              email: errorResult.email,
              error:
                errorResult.error?.message ||
                errorResult.error?.name ||
                "Permanent error",
            });
          }
        }
      } else {
        transientFailures.push({
          email: "unknown",
          error: result.reason?.message || "Promise rejection",
        });
      }
    }

    return {
      success,
      permanentFailures,
      transientFailures,
    };
  } catch (error: any) {
    if (isTransientError(error)) {
      return {
        success: [],
        permanentFailures: [],
        transientFailures: validEmails.map((email) => ({
          email,
          error: error.message || "Network error",
        })),
      };
    }
    return {
      success: [],
      permanentFailures: validEmails.map((email) => ({
        email,
        error: error.message || "Unknown error",
      })),
      transientFailures: [],
    };
  }
}

/**
 * Sends dispatch order emails in batch using Resend
 * Returns detailed results for each email (success, permanent failure, transient failure)
 */
export async function sendDispatchOrderEmailBatch(
  emails: string[],
  dispatchOrderNumber: number,
  organizationName: string | undefined,
  pdfBuffer: Buffer,
): Promise<BatchEmailResult> {
  if (!process.env.RESEND_API_KEY || !process.env.RESEND_FROM_EMAIL) {
    console.warn(
      "Email service not configured. Dispatch order emails not sent.",
    );
    return {
      success: [],
      permanentFailures: emails.map((email) => ({
        email,
        error: "Email service not configured",
      })),
      transientFailures: [],
    };
  }

  // Filter out invalid emails
  const validEmails = emails.filter((email) => email && email !== "N/A");

  if (validEmails.length === 0) {
    return {
      success: [],
      permanentFailures: [],
      transientFailures: [],
    };
  }

  const fromEmail = process.env.RESEND_FROM_EMAIL;
  const subject = `New Dispatch Order Issued - #${dispatchOrderNumber}`;
  const htmlContent = buildDispatchOrderEmailHtml(
    dispatchOrderNumber,
    organizationName,
  );
  const textContent = buildDispatchOrderEmailText(
    dispatchOrderNumber,
    organizationName,
  );
  const attachment = {
    content: pdfBuffer.toString("base64"),
    filename: `dispatch-order-${dispatchOrderNumber}.pdf`,
  };

  // Prepare batch email payloads
  const emailPayloads = validEmails.map((email) => ({
    from: fromEmail,
    to: email,
    subject: subject,
    html: htmlContent,
    text: textContent,
    attachments: [attachment],
  }));

  try {
    // Send emails in parallel using Promise.allSettled
    // This provides similar performance to batch API while being compatible
    const emailPromises = emailPayloads.map((payload, index) =>
      resend.emails
        .send(payload)
        .then(() => ({ email: validEmails[index], success: true }))
        .catch((error: any) => ({
          email: validEmails[index],
          success: false,
          error,
        })),
    );

    const results = await Promise.allSettled(emailPromises);

    // Process results
    const success: string[] = [];
    const permanentFailures: Array<{ email: string; error: string }> = [];
    const transientFailures: Array<{ email: string; error: string }> = [];

    for (const result of results) {
      if (result.status === "fulfilled") {
        const emailResult = result.value;
        if (emailResult.success) {
          success.push(emailResult.email!);
        } else {
          // Type guard: if success is false, error must exist
          const errorResult = emailResult as {
            email: string;
            success: false;
            error: any;
          };
          // Classify the error
          if (isTransientError(errorResult.error)) {
            transientFailures.push({
              email: errorResult.email,
              error:
                errorResult.error?.message ||
                errorResult.error?.name ||
                "Transient error",
            });
          } else {
            permanentFailures.push({
              email: errorResult.email,
              error:
                errorResult.error?.message ||
                errorResult.error?.name ||
                "Permanent error",
            });
          }
        }
      } else {
        // Promise itself was rejected - treat as transient
        transientFailures.push({
          email: "unknown",
          error: result.reason?.message || "Promise rejection",
        });
      }
    }

    return {
      success,
      permanentFailures,
      transientFailures,
    };
  } catch (error: any) {
    // Network or other errors - classify
    if (isTransientError(error)) {
      return {
        success: [],
        permanentFailures: [],
        transientFailures: validEmails.map((email) => ({
          email,
          error: error.message || "Network error",
        })),
      };
    } else {
      return {
        success: [],
        permanentFailures: validEmails.map((email) => ({
          email,
          error: error.message || "Unknown error",
        })),
        transientFailures: [],
      };
    }
  }
}

/**
 * Sends admin notification when invoice email delivery fails permanently
 */
export async function sendAdminInvoiceFailureNotification(
  invoiceNumber: number,
  clienteNombre: string,
  failedEmails: Array<{ email: string; error: string }>,
  organizationId?: string,
): Promise<void> {
  if (!process.env.RESEND_API_KEY || !process.env.RESEND_FROM_EMAIL) {
    console.warn("Email service not configured. Admin notification not sent.");
    return;
  }

  const adminEmail = "admin@cimaproduceinc.com";
  const fromEmail = process.env.RESEND_FROM_EMAIL;
  const subject = `Invoice Email Delivery Failed - Invoice #${invoiceNumber}`;

  // Build list of failed emails with errors
  const failedEmailsList = failedEmails
    .map(
      (f) => `
    <tr>
      <td style="padding: 8px; border-bottom: 1px solid #ddd;">${f.email}</td>
      <td style="padding: 8px; border-bottom: 1px solid #ddd;">${f.error}</td>
    </tr>
  `,
    )
    .join("");

  const htmlContent = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #d32f2f;">Invoice Email Delivery Failed</h2>
      <p>Dear Admin,</p>
      <p>The system was unable to deliver invoice emails to the following recipients:</p>
      
      <div style="margin: 20px 0;">
        <p><strong>Invoice Number:</strong> #${invoiceNumber}</p>
        <p><strong>Client Name:</strong> ${clienteNombre}</p>
        <p><strong>Timestamp:</strong> ${new Date().toLocaleString()}</p>
      </div>

      <h3 style="color: #333; margin-top: 30px;">Failed Email Addresses:</h3>
      <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
        <thead>
          <tr style="background-color: #f5f5f5;">
            <th style="padding: 12px; text-align: left; border-bottom: 2px solid #ddd;">Email Address</th>
            <th style="padding: 12px; text-align: left; border-bottom: 2px solid #ddd;">Error</th>
          </tr>
        </thead>
        <tbody>
          ${failedEmailsList}
        </tbody>
      </table>

      <p style="margin-top: 30px; color: #666; font-size: 14px;">
        <strong>Action Required:</strong> Please verify the email addresses for this client and update them if necessary.
      </p>

      <p style="margin-top: 20px;">
        Regards,<br>
        Inventory System
      </p>
    </div>
  `;

  const textContent = `Invoice Email Delivery Failed

Invoice Number: #${invoiceNumber}
Client Name: ${clienteNombre}
Timestamp: ${new Date().toLocaleString()}

Failed Email Addresses:
${failedEmails.map((f) => `  - ${f.email}: ${f.error}`).join("\n")}

Action Required: Please verify the email addresses for this client and update them if necessary.

Regards,
Inventory System`;

  try {
    await resend.emails.send({
      from: fromEmail,
      to: adminEmail,
      subject: subject,
      html: htmlContent,
      text: textContent,
    });
  } catch (error: any) {
    // Log error but don't throw - we don't want notification failures to break the worker
    console.error(
      `Failed to send admin notification for invoice #${invoiceNumber}:`,
      error,
    );
  }
}

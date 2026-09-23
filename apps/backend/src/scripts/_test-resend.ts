import "dotenv/config";
import { Resend } from "resend";

async function main() {
  const resend = new Resend(process.env.RESEND_API_KEY);
  const result = await resend.emails.send({
    from: process.env.RESEND_FROM_EMAIL!,
    to: "adstrategicbusiness@gmail.com",
    subject: "CIMA lead-gen send test",
    html: "<p>Test from lead-generation send fix.</p>",
    text: "Test from lead-generation send fix.",
  });
  console.log(JSON.stringify(result, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

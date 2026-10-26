import dotenv from "dotenv";
dotenv.config({ path: new URL("./.env", import.meta.url) });
import nodemailer from "nodemailer";

const host = process.env.SMTP_HOST || (process.env.GMAIL_USER ? "smtp.gmail.com" : "");
const port = Number(process.env.SMTP_PORT || 465);
const secure = String(process.env.SMTP_SECURE || "true").toLowerCase() === "true";
const user = process.env.SMTP_USER || process.env.GMAIL_USER;
const pass = process.env.SMTP_PASS || process.env.GMAIL_APP_PASSWORD;
const from = process.env.EMAIL_FROM || user;

if (!host || !user || !pass || !from) {
  throw new Error("Missing SMTP settings in server/.env. Configure SMTP_HOST, SMTP_PORT, SMTP_SECURE, SMTP_USER, SMTP_PASS, and EMAIL_FROM.");
}

const transporter = nodemailer.createTransport({ host, port, secure, auth: { user, pass } });

try {
  await transporter.verify();
  console.log("SMTP connection successful.");
  const info = await transporter.sendMail({ from, to: user, subject: "BuildTogether email test", text: "BuildTogether SMTP delivery test succeeded." });
  console.log("Test email accepted:", info.messageId);
} catch (error) {
  console.error("Email test failed:", error.code || error.name, error.message);
  process.exitCode = 1;
}

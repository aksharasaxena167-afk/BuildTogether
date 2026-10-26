import nodemailer from "nodemailer";

const smtpHost = process.env.SMTP_HOST || (process.env.GMAIL_USER ? "smtp.gmail.com" : "");
const smtpPort = Number(process.env.SMTP_PORT || 465);
const smtpSecure = String(process.env.SMTP_SECURE || "true").toLowerCase() === "true";
const smtpUser = process.env.SMTP_USER || process.env.GMAIL_USER;
const smtpPass = process.env.SMTP_PASS || process.env.GMAIL_APP_PASSWORD;
const emailFrom = process.env.EMAIL_FROM || smtpUser;

const transporter = nodemailer.createTransport({
  host: smtpHost,
  port: smtpPort,
  secure: smtpSecure,
  auth: smtpUser && smtpPass ? { user: smtpUser, pass: smtpPass } : undefined
});

const send = async ({ to, subject, text, html }) => {
  if (!smtpHost || !smtpUser || !smtpPass || !emailFrom) {
    const error = new Error("SMTP email configuration is missing. Configure SMTP_HOST, SMTP_USER, SMTP_PASS, and EMAIL_FROM.");
    error.code = "EMAIL_CONFIG_MISSING";
    throw error;
  }
  return transporter.sendMail({ from: emailFrom, to, subject, text, html });
};

export const sendOtpEmail = (email, otp) => send({
  to: email,
  subject: "Verify your BuildTogether account",
  text: `Welcome to BuildTogether! Your email verification code is ${otp}. It expires in 10 minutes. Do not share this code with anyone.`,
  html: `<div style="font-family:Arial,sans-serif;max-width:500px;margin:auto"><h2>Verify your BuildTogether account</h2><p>Use this verification code to continue:</p><h1 style="letter-spacing:8px">${otp}</h1><p>This code expires in 10 minutes.</p><p>Never share this code with anyone.</p></div>`
});

export const sendPasswordResetEmail = (email, otp) => send({
  to: email,
  subject: "Reset your BuildTogether password",
  text: `Your BuildTogether password reset code is ${otp}. It expires in 10 minutes.`,
  html: `<div style="font-family:Arial,sans-serif;max-width:500px;margin:auto"><h2>Reset your BuildTogether password</h2><p>Use this verification code to reset your password:</p><h1 style="letter-spacing:8px">${otp}</h1><p>This code expires in 10 minutes.</p></div>`
});

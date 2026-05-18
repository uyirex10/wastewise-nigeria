import nodemailer from "nodemailer";

export function getTransporter() {
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: Number(process.env.EMAIL_PORT || 587),
    secure: false,
    auth: process.env.EMAIL_USER
      ? { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS }
      : undefined
  });
}

function emailIsConfigured() {
  return Boolean(
    process.env.EMAIL_HOST &&
    !process.env.EMAIL_HOST.includes("example.com") &&
    process.env.EMAIL_USER &&
    !process.env.EMAIL_USER.includes("example.com") &&
    process.env.EMAIL_PASS &&
    process.env.EMAIL_PASS !== "replace-me"
  );
}

export async function sendEmailVerification(email, token) {
  const verifyUrl = `${process.env.CLIENT_URL}/verify-email/${token}`;
  if (!emailIsConfigured()) {
    console.warn(`[email disabled] Verification link for ${email}: ${verifyUrl}`);
    return { sent: false, previewUrl: verifyUrl };
  }

  try {
    await getTransporter().sendMail({
      from: process.env.EMAIL_FROM,
      to: email,
      subject: "Verify your WasteWise Nigeria account",
      html: `<p>Welcome to WasteWise Nigeria.</p><p>Verify your email here:</p><p><a href="${verifyUrl}">${verifyUrl}</a></p>`
    });
    return { sent: true };
  } catch (error) {
    console.warn(`[email failed] Verification link for ${email}: ${verifyUrl}`);
    console.warn(error.message);
    return { sent: false, previewUrl: verifyUrl, error: "Email delivery failed. Check SMTP credentials." };
  }
}

export async function sendPasswordReset(email, token) {
  const resetUrl = `${process.env.CLIENT_URL}/reset-password/${token}`;
  if (!emailIsConfigured()) {
    console.warn(`[email disabled] Password reset link for ${email}: ${resetUrl}`);
    return { sent: false, previewUrl: resetUrl };
  }

  try {
    await getTransporter().sendMail({
      from: process.env.EMAIL_FROM,
      to: email,
      subject: "Reset your WasteWise Nigeria password",
      html: `<p>Use this secure link to reset your password:</p><p><a href="${resetUrl}">${resetUrl}</a></p>`
    });
    return { sent: true };
  } catch (error) {
    console.warn(`[email failed] Password reset link for ${email}: ${resetUrl}`);
    console.warn(error.message);
    return { sent: false, previewUrl: resetUrl, error: "Email delivery failed. Check SMTP credentials." };
  }
}

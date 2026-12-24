import nodemailer from "nodemailer";

interface SendResetEmailParams {
  to: string;
  name: string;
  resetUrl: string;
}

function buildResetHtml(name: string, resetUrl: string): string {
  return `
    <div style="font-family: system-ui, -apple-system, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; color: #1c1917;">
      <h2 style="font-family: Georgia, serif; margin-bottom: 12px;">Reset your TripLogue password</h2>
      <p>Hi ${name || "Traveler"},</p>
      <p>We received a request to reset your TripLogue password. Click the button below to choose a new password. This link expires in 30 minutes.</p>
      <p style="margin: 24px 0;">
        <a href="${resetUrl}" style="display: inline-block; background-color: #d95d16; color: #ffffff; text-decoration: none; padding: 12px 22px; border-radius: 8px; font-weight: 600;">
          Reset Password
        </a>
      </p>
      <p style="font-size: 13px; color: #78716c;">If you didn't request this, you can safely ignore this email.</p>
    </div>
  `;
}

/**
 * Sends a password reset email via SMTP (nodemailer) when SMTP_* env vars are set,
 * or falls back to Resend API if RESEND_API_KEY is configured.
 */
export async function sendPasswordResetEmail({
  to,
  name,
  resetUrl,
}: SendResetEmailParams): Promise<{ sentViaEmail: boolean }> {
  const smtpHost = process.env.SMTP_HOST?.trim();
  const smtpPort = Number(process.env.SMTP_PORT?.trim() || "587");
  const smtpUser = process.env.SMTP_USER?.trim();
  const smtpPass = process.env.SMTP_PASS?.replace(/\s+/g, "");
  const smtpSecure =
    process.env.SMTP_SECURE?.trim() === "true" || smtpPort === 465;
  const from =
    process.env.EMAIL_FROM?.trim() ||
    (smtpUser ? `TripLogue <${smtpUser}>` : "TripLogue <noreply@triplogue.com>");

  const html = buildResetHtml(name, resetUrl);

  // 1. Primary: SMTP (Gmail App Password, cPanel, Hostinger, Zoho, etc.)
  if (smtpHost && smtpUser && smtpPass) {
    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpSecure,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });

    await transporter.sendMail({
      from,
      to,
      subject: "Reset your TripLogue password",
      text: `Hi ${name || "Traveler"},\n\nReset your TripLogue password using this link (expires in 30 minutes):\n${resetUrl}\n\nIf you didn't request this, you can safely ignore this email.`,
      html,
    });

    return { sentViaEmail: true };
  }

  // 2. Fallback: Resend API (optional)
  const resendKey = process.env.RESEND_API_KEY?.trim();
  if (resendKey) {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [to],
        subject: "Reset your TripLogue password",
        html,
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      console.error("Resend email error:", errText);
      throw new Error("Failed to send password reset email");
    }

    return { sentViaEmail: true };
  }

  console.info(
    `[TripLogue Password Reset] SMTP not configured. Reset link for ${to}: ${resetUrl}`
  );
  return { sentViaEmail: false };
}

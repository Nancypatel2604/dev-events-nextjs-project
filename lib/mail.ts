import nodemailer from "nodemailer";

// Lazy-loaded transporter singleton to prevent connection leaks
let transporterInstance: nodemailer.Transporter | null = null;

function getTransporter(): nodemailer.Transporter {
    if (transporterInstance) {
        return transporterInstance;
    }

    const user = process.env.SMTP_USER || process.env.EMAIL_USER;
    const pass = process.env.SMTP_PASS || process.env.EMAIL_PASS;

    if (!user || !pass) {
        console.warn("WARNING: EMAIL_USER or EMAIL_PASS is missing in .env");
    }

    transporterInstance = nodemailer.createTransport({
        service: "gmail", // 👈 Built-in Gmail transport configuration
        auth: {
            user,
            pass,
        },
    });

    return transporterInstance;
}

const SENDER_ADDRESS =
    process.env.FROM_EMAIL ||
    `"DevEvent" <${process.env.EMAIL_USER || "no-reply@devevent.com"}>`;

/**
 * Basic HTML escaping helper to prevent injection vulnerabilities in email views.
 */
function escapeHtml(str: string): string {
    return str
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

export interface MailResult {
    success: boolean;
    message: string;
}

/**
 * Sends OTP Verification Email for new user signups.
 */
export async function sendVerificationEmail(
    email: string,
    verifyCode: string
): Promise<MailResult> {
    try {
        const safeCode = escapeHtml(verifyCode);
        const transporter = getTransporter();

        await transporter.sendMail({
            from: SENDER_ADDRESS,
            to: email,
            subject: "Verify Your DevEvent Account",
            html: `
        <div style="font-family: Arial, sans-serif; padding: 30px; max-width: 600px; margin: auto; background-color: #ffffff; border: 1px solid #e5e7eb; border-radius: 8px;">
          <h2 style="color: #16a34a; margin-bottom: 16px;">Welcome to DevEvent 🎉</h2>
          <p style="color: #374151; font-size: 16px; line-height: 1.5;">Thank you for signing up for DevEvent.</p>
          <p style="color: #374151; font-size: 16px; line-height: 1.5;">Please use the verification code below to complete your registration:</p>
          
          <div style="font-size: 36px; font-weight: bold; letter-spacing: 8px; text-align: center; background: #f3f4f6; color: #111827; padding: 20px; border-radius: 10px; margin: 30px 0;">
            ${safeCode}
          </div>

          <p style="color: #6b7280; font-size: 14px;">This code expires in <strong>10 minutes</strong>.</p>
          <p style="color: #9ca3af; font-size: 12px; margin-top: 24px;">If you didn't create an account on DevEvent, you can safely ignore this message.</p>
        </div>
      `,
        });

        return { success: true, message: "Verification email sent successfully." };
    } catch (error) {
        console.error("Error sending verification email:", error);
        return { success: false, message: "Failed to send verification email." };
    }
}

/**
 * Sends Password Reset link email.
 */
export async function sendResetPasswordEmail(
    email: string,
    resetLink: string
): Promise<MailResult> {
    try {
        const safeLink = encodeURI(resetLink);
        const transporter = getTransporter();

        await transporter.sendMail({
            from: SENDER_ADDRESS,
            to: email,
            subject: "Reset Your DevEvent Password",
            html: `
        <div style="font-family: Arial, sans-serif; padding: 30px; max-width: 600px; margin: auto; background-color: #ffffff; border: 1px solid #e5e7eb; border-radius: 8px;">
          <h2 style="color: #16a34a; margin-bottom: 16px;">Reset Password</h2>
          <p style="color: #374151; font-size: 16px; line-height: 1.5;">We received a request to reset your password. Click the button below to set a new password:</p>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="${safeLink}" style="display: inline-block; padding: 14px 28px; background: #16a34a; color: #ffffff; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 16px;">
              Reset Password
            </a>
          </div>

          <p style="color: #6b7280; font-size: 14px;">This link will expire in <strong>15 minutes</strong>.</p>
          <p style="color: #9ca3af; font-size: 12px; margin-top: 24px;">If you didn't request a password reset, no further action is required.</p>
        </div>
      `,
        });

        return { success: true, message: "Reset password email sent successfully." };
    } catch (error) {
        console.error("Error sending password reset email:", error);
        return { success: false, message: "Failed to send password reset email." };
    }
}

// Alias to ensure compatibility with app/api/forgot-password/route.ts
export const sendPasswordResetEmail = sendResetPasswordEmail;

/**
 * Sends Event Booking Confirmation email.
 */
export async function sendBookingConfirmationEmail(
    email: string,
    details: {
        eventTitle: string;
        quantity: number;
        totalPrice: number;
        bookingId: string;
        date: string;
        location: string;
    }
): Promise<MailResult> {
    try {
        const transporter = getTransporter();

        await transporter.sendMail({
            from: SENDER_ADDRESS,
            to: email,
            subject: `Booking Confirmed: ${details.eventTitle}`,
            html: `
        <div style="font-family: Arial, sans-serif; padding: 30px; max-width: 600px; margin: auto; background-color: #ffffff; border: 1px solid #e5e7eb; border-radius: 8px;">
          <h2 style="color: #16a34a; margin-bottom: 16px;">Booking Confirmed! 🎟️</h2>
          <p style="color: #374151; font-size: 16px;">Your ticket(s) for <strong>${escapeHtml(details.eventTitle)}</strong> have been successfully issued.</p>
          
          <div style="background: #f9fafb; padding: 20px; border-radius: 8px; margin: 24px 0; border-left: 4px solid #16a34a;">
            <p style="margin: 6px 0; color: #374151;"><strong>Booking Reference:</strong> ${escapeHtml(details.bookingId)}</p>
            <p style="margin: 6px 0; color: #374151;"><strong>Date:</strong> ${escapeHtml(details.date)}</p>
            <p style="margin: 6px 0; color: #374151;"><strong>Location:</strong> ${escapeHtml(details.location)}</p>
            <p style="margin: 6px 0; color: #374151;"><strong>Tickets:</strong> ${details.quantity}</p>
            <p style="margin: 6px 0; color: #374151;"><strong>Total Amount:</strong> $${details.totalPrice}</p>
          </div>

          <p style="color: #6b7280; font-size: 14px;">Please present this email or your booking ID at the event venue entrance.</p>
        </div>
      `,
        });

        return { success: true, message: "Booking confirmation email sent." };
    } catch (error) {
        console.error("Error sending booking confirmation email:", error);
        return { success: false, message: "Failed to send booking confirmation email." };
    }
}
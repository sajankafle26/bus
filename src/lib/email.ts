import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || "smtp.gmail.com",
  port: parseInt(process.env.EMAIL_PORT || "587", 10),
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD,
  },
});

export interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

/**
 * Send an email. Returns true if sent successfully.
 * In development or if SMTP is not configured, logs and returns true (graceful fallback).
 */
export async function sendEmail(options: EmailOptions): Promise<boolean> {
  // Skip sending if SMTP is not configured
  if (!process.env.EMAIL_USER || process.env.EMAIL_PASSWORD === "changeme") {
    console.log(`[Email Skipped] To: ${options.to}, Subject: ${options.subject}`);
    return true;
  }

  try {
    await transporter.sendMail({
      from: `"SabariNepal" <${process.env.EMAIL_USER}>`,
      to: options.to,
      subject: options.subject,
      html: options.html,
      text: options.text,
    });
    return true;
  } catch (error) {
    console.error("Email send error:", error);
    return false;
  }
}

/**
 * Generate booking confirmation HTML email.
 */
export function bookingConfirmationEmail(params: {
  bookingRef: string;
  passengerName: string;
  from: string;
  to: string;
  date: string;
  departureTime: string;
  seats: string[];
  boardingPoint: string;
  droppingPoint: string;
  totalAmount: number;
  paymentMethod: string;
  qrCodeDataUrl?: string;
}): string {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; margin: 0; padding: 0; background: #f8f9fb; }
    .container { max-width: 560px; margin: 0 auto; background: #fff; }
    .header { background: linear-gradient(135deg, #e8400c 0%, #d63a0a 100%); padding: 32px 40px; text-align: center; }
    .header h1 { color: #fff; font-size: 28px; margin: 0; font-weight: 800; }
    .header p { color: rgba(255,255,255,0.8); font-size: 13px; margin: 4px 0 0; }
    .body { padding: 32px 40px; }
    .ticket { background: #f8f9fb; border: 1px solid #e5e7eb; border-radius: 16px; padding: 24px; margin-bottom: 24px; }
    .route { font-size: 24px; font-weight: 800; color: #1a204a; text-align: center; margin-bottom: 16px; }
    .route .arrow { color: #e8400c; margin: 0 12px; }
    .details { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    .detail-label { font-size: 10px; font-weight: 700; text-transform: uppercase; color: #9ca3af; letter-spacing: 0.5px; margin-bottom: 4px; }
    .detail-value { font-size: 15px; font-weight: 700; color: #1a204a; }
    .seats-highlight { color: #e8400c; font-size: 18px; }
    .ref-box { background: #1a204a; color: #fff; padding: 16px 24px; border-radius: 12px; text-align: center; margin: 24px 0; }
    .ref-label { font-size: 10px; font-weight: 700; text-transform: uppercase; color: rgba(255,255,255,0.6); letter-spacing: 0.5px; }
    .ref-value { font-size: 22px; font-weight: 800; color: #e8400c; margin-top: 4px; }
    .amount { font-size: 18px; font-weight: 800; color: #059669; text-align: center; margin: 16px 0; }
    .footer { padding: 24px 40px; background: #f8f9fb; border-top: 1px solid #e5e7eb; text-align: center; }
    .footer p { font-size: 12px; color: #9ca3af; margin: 4px 0; }
    .btn { display: inline-block; background: #e8400c; color: #fff; padding: 12px 32px; border-radius: 12px; text-decoration: none; font-weight: 700; font-size: 14px; margin-top: 16px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>SabariNepal</h1>
      <p>Booking Confirmation</p>
    </div>
    <div class="body">
      <p style="color:#374151;font-size:15px;margin:0 0 20px">Hi <strong>${params.passengerName}</strong>,</p>
      <p style="color:#6b7280;font-size:14px;margin:0 0 24px">Your bus ticket has been booked successfully. Here are your ticket details:</p>
      
      <div class="ticket">
        <div class="route">${params.from} <span class="arrow">→</span> ${params.to}</div>
        <div class="details">
          <div><div class="detail-label">Date</div><div class="detail-value">${params.date}</div></div>
          <div><div class="detail-label">Departure</div><div class="detail-value">${params.departureTime}</div></div>
          <div><div class="detail-label">Seat(s)</div><div class="detail-value seats-highlight">${params.seats.join(", ")}</div></div>
          <div><div class="detail-label">Boarding</div><div class="detail-value">${params.boardingPoint}</div></div>
          <div><div class="detail-label">Dropping</div><div class="detail-value">${params.droppingPoint}</div></div>
          <div><div class="detail-label">Payment</div><div class="detail-value">${params.paymentMethod.toUpperCase()}</div></div>
        </div>
      </div>

      <div class="ref-box">
        <div class="ref-label">Booking Reference</div>
        <div class="ref-value">${params.bookingRef}</div>
      </div>

      <div class="amount">Total: Rs. ${params.totalAmount.toLocaleString()}</div>

      ${params.qrCodeDataUrl ? `<div style="text-align:center;margin:16px 0"><img src="${params.qrCodeDataUrl}" alt="QR Code" width="150" height="150" style="border-radius:8px"></div>` : ""}

      <p style="color:#9ca3af;font-size:12px;text-align:center;margin:24px 0 0">Show this email or your booking reference to the driver at boarding.</p>
    </div>
    <div class="footer">
      <p><strong>SabariNepal</strong> - Nepal's Digital Bus Booking Platform</p>
      <p>This is an automated email. Please do not reply.</p>
    </div>
  </div>
</body>
</html>`;
}

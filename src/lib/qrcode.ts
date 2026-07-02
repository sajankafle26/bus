import QRCode from "qrcode";

/**
 * Generate a QR code as a base64 data URL.
 * Encodes the booking reference for driver boarding scans.
 */
export async function generateBookingQR(bookingRef: string): Promise<string> {
  try {
    const dataUrl = await QRCode.toDataURL(bookingRef, {
      width: 256,
      margin: 2,
      color: {
        dark: "#1a204a", // brand navy
        light: "#ffffff",
      },
      errorCorrectionLevel: "M",
    });
    return dataUrl;
  } catch (error) {
    console.error("QR generation error:", error);
    return "";
  }
}

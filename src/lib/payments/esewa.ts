import crypto from "crypto";

const ESEWA_MERCHANT_CODE = process.env.ESEWA_MERCHANT_CODE || "EPAYTEST";
const ESEWA_SECRET_KEY = process.env.ESEWA_SECRET_KEY || "";
const ESEWA_GATEWAY_URL = process.env.ESEWA_GATEWAY_URL || "https://rc-epay.esewa.com.np";
const ESEWA_VERIFY_URL = process.env.ESEWA_VERIFY_URL || "https://rc.esewa.com.np/api/epay/transaction/status/";

export interface EsewaPaymentInitParams {
  amount: number;
  tax: number;
  serviceCharge: number;
  productDeliveryCharge: number;
  totalAmount: number;
  productId: string;
  productName: string;
  successUrl: string;
  failureUrl: string;
  refundUrl: string;
  refUrl?: string;
}

/**
 * Build the eSewa payment form fields for redirect.
 * Returns an object with fields to POST to the eSewa gateway.
 */
export function buildEsewaPaymentForm(params: EsewaPaymentInitParams) {
  // eSewa signature: HMAC-SHA256 of "total_amount,product_id"
  const signatureInput = `${params.totalAmount},${params.productId}`;
  const signature = crypto
    .createHmac("sha256", ESEWA_SECRET_KEY)
    .update(signatureInput)
    .digest("base64");

  return {
    amt: params.amount,
    psc: params.productDeliveryCharge,
    pdc: params.serviceCharge,
    txAmt: params.tax,
    tAmt: params.totalAmount,
    pid: params.productId,
    scd: ESEWA_MERCHANT_CODE,
    su: params.successUrl,
    fu: params.failureUrl,
    refUrl: params.refUrl,
    signature,
  };
}

export interface EsewaVerificationResult {
  verified: boolean;
  refId?: string;
  amount?: number;
  status?: string;
  message?: string;
}

/**
 * Verify an eSewa transaction after redirect callback.
 */
export async function verifyEsewaTransaction(
  refId: string,
  amount: number
): Promise<EsewaVerificationResult> {
  try {
    const url = `${ESEWA_VERIFY_URL}?refId=${refId}&amt=${amount}&scd=${ESEWA_MERCHANT_CODE}`;

    const response = await fetch(url, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      return { verified: false, message: "Failed to verify with eSewa gateway" };
    }

    const data = await response.json();

    if (data.status === "COMPLETE" || data.status === "success") {
      return {
        verified: true,
        refId: data.refId || refId,
        amount: data.totalAmount || amount,
        status: "COMPLETE",
      };
    }

    return {
      verified: false,
      status: data.status,
      message: data.message || "Transaction not completed",
    };
  } catch (error: unknown) {
    console.error("eSewa verification error:", error);
    return {
      verified: false,
      message: error instanceof Error ? error.message : "Verification failed",
    };
  }
}

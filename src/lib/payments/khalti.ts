const KHALTI_PUBLIC_KEY = process.env.KHALTI_PUBLIC_KEY || "";
const KHALTI_SECRET_KEY = process.env.KHALTI_SECRET_KEY || "";
const KHALTI_GATEWAY_URL = process.env.KHALTI_GATEWAY_URL || "https://a.khalti.com";
const KHALTI_API_URL = `${KHALTI_GATEWAY_URL}/api/v2/`;
const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

export interface KhaltiPaymentInitParams {
  amount: number; // in paisa (NPR * 100)
  productId: string;
  productName: string;
  productUrl: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
}

export interface KhaltiInitResponse {
  success: boolean;
  message: string;
  token?: string;
  paymentUrl?: string;
}

/**
 * Initialize a Khalti payment request.
 * Returns a payment URL to redirect the user to.
 */
export async function initKhaltiPayment(
  params: KhaltiPaymentInitParams
): Promise<KhaltiInitResponse> {
  try {
    const response = await fetch(`${KHALTI_API_URL}epayment/initiate/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Key ${KHALTI_SECRET_KEY}`,
      },
      body: JSON.stringify({
        amount: params.amount, // in paisa
        product_identity: params.productId,
        product_name: params.productName,
        product_url: params.productUrl,
        event_details: {
          eventName: `SabariNepal Booking - ${params.productName}`,
        },
        customer: {
          name: params.customerName,
          email: params.customerEmail,
          phone: params.customerPhone,
        },
        // Return URLs
        returnUrl: `${APP_URL}/payment/khalti/callback`,
        websiteUrl: APP_URL,
      }),
    });

    const data = await response.json();

    if (data.token) {
      return {
        success: true,
        message: "Payment initiated",
        token: data.token,
        paymentUrl: data.payment_url,
      };
    }

    return {
      success: false,
      message: data.detail || data.message || "Failed to initiate Khalti payment",
    };
  } catch (error: unknown) {
    console.error("Khalti payment initiation error:", error);
    return {
      success: false,
      message: error instanceof Error ? error.message : "Payment initiation failed",
    };
  }
}

export interface KhaltiVerificationResult {
  verified: boolean;
  idx?: string;
  amount?: number;
  status?: string;
  message?: string;
}

/**
 * Verify a Khalti transaction after payment.
 */
export async function verifyKhaltiTransaction(
  token: string
): Promise<KhaltiVerificationResult> {
  try {
    const response = await fetch(`${KHALTI_API_URL}epayment/lookup/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Key ${KHALTI_SECRET_KEY}`,
      },
      body: JSON.stringify({ token }),
    });

    if (!response.ok) {
      return { verified: false, message: "Failed to verify with Khalti gateway" };
    }

    const data = await response.json();

    if (data.status === "Completed" || data.status === "success") {
      return {
        verified: true,
        idx: data.idx,
        amount: data.amount,
        status: "Completed",
      };
    }

    return {
      verified: false,
      status: data.status,
      message: data.message || "Transaction not completed",
    };
  } catch (error: unknown) {
    console.error("Khalti verification error:", error);
    return {
      verified: false,
      message: error instanceof Error ? error.message : "Verification failed",
    };
  }
}

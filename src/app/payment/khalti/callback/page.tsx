"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, XCircle, Loader2, ArrowLeft } from "lucide-react";

function KhaltiCallbackContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const bookingId = searchParams.get("bookingId");

  const [verifying, setVerifying] = useState(true);
  const [success, setSuccess] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!token || !bookingId) {
      setVerifying(false);
      setSuccess(false);
      setMessage("Invalid payment callback parameters");
      return;
    }

    async function verify() {
      try {
        const res = await fetch("/api/payment/khalti/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token, bookingId }),
        });
        const data = await res.json();

        setSuccess(data.success);
        setMessage(data.success ? "Payment verified successfully" : data.error || "Verification failed");
      } catch {
        setSuccess(false);
        setMessage("Failed to verify payment");
      } finally {
        setVerifying(false);
      }
    }

    verify();
  }, [token, bookingId]);

  if (verifying) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="animate-spin text-purple-500 mx-auto mb-3" size={40} />
          <h2 className="text-lg font-bold text-gray-900 mb-1">Verifying Payment</h2>
          <p className="text-sm text-gray-500">Please wait while we confirm your Khalti payment...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8 max-w-md w-full text-center">
        {success ? (
          <>
            <CheckCircle2 size={56} className="mx-auto text-emerald-500 mb-4" />
            <h1 className="text-2xl font-extrabold text-gray-900 mb-2">Payment Successful</h1>
            <p className="text-gray-500 mb-6">{message}</p>
            <p className="text-sm text-gray-400 mb-6">
              Booking ID: <span className="font-mono font-bold text-gray-700">{bookingId}</span>
            </p>
          </>
        ) : (
          <>
            <XCircle size={56} className="mx-auto text-red-500 mb-4" />
            <h1 className="text-2xl font-extrabold text-gray-900 mb-2">Payment Failed</h1>
            <p className="text-gray-500 mb-6">{message}</p>
          </>
        )}

        <div className="flex flex-col gap-3">
          {success && (
            <Link
              href="/bookings"
              className="w-full py-3 bg-emerald-500 text-white font-bold rounded-xl hover:bg-emerald-600 transition-colors"
            >
              View My Bookings
            </Link>
          )}
          <Link
            href="/"
            className="w-full py-3 bg-gray-50 text-gray-700 font-bold rounded-xl hover:bg-gray-100 transition-colors flex items-center justify-center gap-2"
          >
            <ArrowLeft size={16} /> Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function KhaltiCallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <Loader2 className="animate-spin text-purple-500" size={32} />
        </div>
      }
    >
      <KhaltiCallbackContent />
    </Suspense>
  );
}

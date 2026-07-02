import { Suspense } from "react";
import { Loader2 } from "lucide-react";
import CheckoutPage from "./CheckoutPage";

export const metadata = {
  title: "Checkout - SabariNepal",
};

function CheckoutLoading() {
  return (
    <div className="bg-gray-50 min-h-[calc(100vh-68px)] flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <Loader2 size={32} className="animate-spin text-brand" />
        <p className="text-gray-500 font-medium text-sm">Loading checkout...</p>
      </div>
    </div>
  );
}

export default function CheckoutPageWrapper() {
  return (
    <Suspense fallback={<CheckoutLoading />}>
      <CheckoutPage />
    </Suspense>
  );
}

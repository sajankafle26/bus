"use client";

import dynamic from "next/dynamic";
import { Loader2 } from "lucide-react";

// All ssr:false dynamic imports must live in a Client Component
const PassengerLiveBusWidget = dynamic(
  () => import("@/components/PassengerLiveBusWidget"),
  {
    ssr: false,
    loading: () => (
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 flex items-center gap-3 mb-10">
        <Loader2 className="animate-spin text-brand" size={20} />
        <span className="text-sm font-medium text-gray-500">Checking for live buses...</span>
      </div>
    ),
  }
);

const PassengerTicketActions = dynamic(
  () => import("@/components/PassengerTicketActions"),
  { ssr: false }
);

export { PassengerLiveBusWidget, PassengerTicketActions };

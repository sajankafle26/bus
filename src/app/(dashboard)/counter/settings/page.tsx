"use client";

import { Settings, User, Store } from "lucide-react";
import { useSession } from "next-auth/react";

export default function CounterSettingsPage() {
  const { data: session } = useSession();
  const user = session?.user as { name?: string; email?: string; role?: string } | undefined;

  return (
    <div className="animate-fade-up">
      <div className="mb-8">
        <h1 className="text-2xl font-extrabold text-gray-900 mb-1">Counter Settings</h1>
        <p className="text-sm font-medium text-gray-500">Your counter agent profile and preferences.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Profile */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-50">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center">
              <User size={20} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">Profile</h2>
              <p className="text-xs text-gray-500">Your counter agent account</p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Name</label>
              <div className="mt-1 text-sm font-medium text-gray-900">{user?.name || "N/A"}</div>
            </div>
            <div>
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Email</label>
              <div className="mt-1 text-sm font-medium text-gray-900">{user?.email || "N/A"}</div>
            </div>
            <div>
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Role</label>
              <div className="mt-1">
                <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold uppercase tracking-wider bg-amber-50 text-amber-600 border border-amber-100">
                  <Store size={12} className="mr-1" /> Counter Agent
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Info */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-50">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center">
              <Settings size={20} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">Counter Info</h2>
              <p className="text-xs text-gray-500">How the counter system works</p>
            </div>
          </div>

          <div className="space-y-4 text-sm text-gray-600">
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">1</div>
              <p>Select a trip from <strong>Today&apos;s Trips</strong> or go to <strong>New Booking</strong>.</p>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">2</div>
              <p>Select seats on the bus layout and enter the passenger&apos;s name.</p>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">3</div>
              <p>Confirm the booking. A <strong>cash booking</strong> is created instantly.</p>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">4</div>
              <p>Collect cash from the passenger. Check your <strong>Sales Report</strong> for daily totals.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

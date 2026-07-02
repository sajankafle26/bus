"use client";

import { useState } from "react";
import { Save, Shield, Mail, Loader2, Check } from "lucide-react";

export default function AdminSettingsPage() {
  const [commissionRate, setCommissionRate] = useState(5);
  const [platformName, setPlatformName] = useState("SabariNepal");
  const [supportEmail, setSupportEmail] = useState("support@sabarinepal.com");
  const [smtpHost, setSmtpHost] = useState(process.env.EMAIL_HOST || "smtp.gmail.com");
  const [smtpPort, setSmtpPort] = useState(process.env.EMAIL_PORT || "587");

  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    setSaved(false);
    try {
      // In production, this would save to a PlatformSettings collection
      // For now, simulate save
      await new Promise((r) => setTimeout(r, 500));
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch {
      // silent
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="animate-fade-up max-w-4xl">
      <div className="mb-8">
        <h1 className="text-2xl font-extrabold text-white mb-1">Platform Settings</h1>
        <p className="text-sm font-medium text-gray-400">Manage global configurations for SabariNepal.</p>
      </div>

      {/* Commission Settings */}
      <div className="bg-[#1C1C1E] border border-white/10 rounded-2xl overflow-hidden shadow-2xl mb-6">
        <div className="p-6 border-b border-white/5 flex items-center gap-3">
          <Shield className="text-brand" size={20} />
          <h2 className="text-lg font-bold text-white">Commission & Fees</h2>
        </div>
        <div className="p-6 space-y-6">
          <div>
            <label className="block text-sm font-bold text-gray-300 mb-2">Platform Commission Rate (%)</label>
            <div className="flex items-center gap-3 max-w-xs">
              <input
                type="range"
                min={0}
                max={20}
                step={0.5}
                value={commissionRate}
                onChange={(e) => setCommissionRate(parseFloat(e.target.value))}
                className="flex-1 accent-orange-500"
              />
              <span className="text-white font-bold text-lg w-12 text-right">{commissionRate}%</span>
            </div>
            <p className="text-xs text-gray-500 mt-2">
              Operators receive {100 - commissionRate}% of each booking. Platform keeps {commissionRate}%.
            </p>
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-300 mb-2">Platform Name</label>
            <input
              type="text"
              value={platformName}
              onChange={(e) => setPlatformName(e.target.value)}
              className="w-full max-w-xs bg-[#2C2C2E] border border-white/10 rounded-lg py-2 px-3 text-white focus:outline-none focus:border-brand transition-colors text-sm"
            />
          </div>
        </div>
      </div>

      {/* Email Settings */}
      <div className="bg-[#1C1C1E] border border-white/10 rounded-2xl overflow-hidden shadow-2xl mb-6">
        <div className="p-6 border-b border-white/5 flex items-center gap-3">
          <Mail className="text-brand" size={20} />
          <h2 className="text-lg font-bold text-white">Email Configuration</h2>
        </div>
        <div className="p-6 space-y-6">
          <div>
            <label className="block text-sm font-bold text-gray-300 mb-2">Support Email</label>
            <input
              type="email"
              value={supportEmail}
              onChange={(e) => setSupportEmail(e.target.value)}
              className="w-full max-w-xs bg-[#2C2C2E] border border-white/10 rounded-lg py-2 px-3 text-white focus:outline-none focus:border-brand transition-colors text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-4 max-w-sm">
            <div>
              <label className="block text-sm font-bold text-gray-300 mb-2">SMTP Host</label>
              <input
                type="text"
                value={smtpHost}
                onChange={(e) => setSmtpHost(e.target.value)}
                className="w-full bg-[#2C2C2E] border border-white/10 rounded-lg py-2 px-3 text-white focus:outline-none focus:border-brand transition-colors text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-300 mb-2">SMTP Port</label>
              <input
                type="text"
                value={smtpPort}
                onChange={(e) => setSmtpPort(e.target.value)}
                className="w-full bg-[#2C2C2E] border border-white/10 rounded-lg py-2 px-3 text-white focus:outline-none focus:border-brand transition-colors text-sm"
              />
            </div>
          </div>
          <div className="bg-[#2C2C2E] rounded-xl p-4 border border-white/5">
            <p className="text-xs text-gray-400">
              Emails are sent via SMTP. In development mode (default password &quot;changeme&quot;), emails are logged to console instead of sent.
            </p>
          </div>
        </div>
      </div>

      {/* Payment Gateways */}
      <div className="bg-[#1C1C1E] border border-white/10 rounded-2xl overflow-hidden shadow-2xl mb-8">
        <div className="p-6 border-b border-white/5">
          <h2 className="text-lg font-bold text-white">Payment Gateways</h2>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-[#2C2C2E] rounded-xl border border-white/5">
              <div className="flex items-center justify-between mb-3">
                <span className="font-bold text-white">eSewa</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 uppercase">
                  {process.env.ESEWA_MERCHANT_CODE ? "Configured" : "Not configured"}
                </span>
              </div>
              <p className="text-xs text-gray-500">Nepal&apos;s leading digital wallet. Test mode: EPAYTEST</p>
            </div>
            <div className="p-4 bg-[#2C2C2E] rounded-xl border border-white/5">
              <div className="flex items-center justify-between mb-3">
                <span className="font-bold text-white">Khalti</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-purple-500/20 text-purple-400 uppercase">
                  {process.env.KHALTI_SECRET_KEY ? "Configured" : "Not configured"}
                </span>
              </div>
              <p className="text-xs text-gray-500">Digital wallet & payment gateway. Test mode enabled.</p>
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-4">Payment gateway keys are configured via environment variables (.env.local).</p>
        </div>
      </div>

      {/* Save Button */}
      <div className="flex justify-end">
        <button
          onClick={handleSave}
          disabled={saving}
          className="inline-flex items-center gap-2 px-6 py-2.5 bg-brand hover:bg-brand-light text-white font-bold rounded-xl transition-colors text-sm shadow-lg shadow-brand/20 disabled:opacity-50"
        >
          {saving ? (
            <Loader2 size={16} className="animate-spin" />
          ) : saved ? (
            <Check size={16} />
          ) : (
            <Save size={16} />
          )}
          {saving ? "Saving..." : saved ? "Saved!" : "Save Changes"}
        </button>
      </div>
    </div>
  );
}

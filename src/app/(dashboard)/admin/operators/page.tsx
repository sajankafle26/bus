import { Percent, Save, CheckCircle2 } from "lucide-react";

export const metadata = {
  title: "Operator Management | Admin",
};

export default function AdminOperatorsPage() {
  return (
    <div className="animate-fade-up">
      <div className="mb-8 flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-extrabold text-white mb-1">Operator Management</h1>
          <p className="text-sm font-medium text-gray-400">Manage operator access and set commission rates.</p>
        </div>
      </div>

      <div className="bg-[#1C1C1E] border border-white/10 rounded-2xl overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-300">
            <thead className="bg-[#2C2C2E] text-gray-400 text-xs uppercase tracking-wider font-bold border-b border-white/5">
              <tr>
                <th className="px-6 py-4">Operator Name</th>
                <th className="px-6 py-4">Contact</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Commission Rate (%)</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              <tr className="hover:bg-white/[0.02] transition-colors">
                <td className="px-6 py-4">
                  <div className="font-bold text-white text-base">Baba Adventure</div>
                  <div className="text-xs text-gray-500">Joined: 12 May 2026</div>
                </td>
                <td className="px-6 py-4">
                  <div>operator@sabarinepal.com</div>
                  <div className="text-gray-500">+977 9811111111</div>
                </td>
                <td className="px-6 py-4">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-bold uppercase tracking-wider bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    <CheckCircle2 size={12} /> Active
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2 max-w-[120px]">
                    <div className="relative w-full">
                      <Percent size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
                      <input 
                        type="number" 
                        defaultValue={5} 
                        className="w-full bg-[#2C2C2E] border border-white/10 rounded-lg py-2 pl-9 pr-3 text-white focus:outline-none focus:border-brand transition-colors text-sm font-bold"
                      />
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 text-right">
                  <button className="inline-flex items-center gap-2 px-4 py-2 bg-brand hover:bg-brand-light text-white font-bold rounded-lg transition-colors text-xs">
                    <Save size={14} /> Update
                  </button>
                </td>
              </tr>

              <tr className="hover:bg-white/[0.02] transition-colors">
                <td className="px-6 py-4">
                  <div className="font-bold text-white text-base">Swoyambhu Yatayat</div>
                  <div className="text-xs text-gray-500">Joined: 10 Apr 2026</div>
                </td>
                <td className="px-6 py-4">
                  <div>swoyambhu@sabarinepal.com</div>
                  <div className="text-gray-500">+977 9800001111</div>
                </td>
                <td className="px-6 py-4">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-bold uppercase tracking-wider bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    <CheckCircle2 size={12} /> Active
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2 max-w-[120px]">
                    <div className="relative w-full">
                      <Percent size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
                      <input 
                        type="number" 
                        defaultValue={7.5} 
                        className="w-full bg-[#2C2C2E] border border-white/10 rounded-lg py-2 pl-9 pr-3 text-white focus:outline-none focus:border-brand transition-colors text-sm font-bold"
                      />
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 text-right">
                  <button className="inline-flex items-center gap-2 px-4 py-2 bg-brand hover:bg-brand-light text-white font-bold rounded-lg transition-colors text-xs">
                    <Save size={14} /> Update
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

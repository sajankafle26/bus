import { Save, UserCircle, UploadCloud, MapPin, Phone, Building2 } from "lucide-react";

export const metadata = {
  title: "Settings | Operator",
};

export default function OperatorSettingsPage() {
  return (
    <div className="animate-fade-up max-w-4xl">
      <div className="mb-8">
        <h1 className="text-2xl font-extrabold text-gray-900 mb-1">Company Profile</h1>
        <p className="text-sm font-medium text-gray-500">Manage your business details and preferences.</p>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden mb-8">
        <div className="p-6 border-b border-gray-100 flex flex-col md:flex-row gap-8 items-start md:items-center">
          <div className="relative group shrink-0">
            <div className="w-24 h-24 rounded-2xl bg-brand/5 border-2 border-dashed border-brand/20 flex flex-col items-center justify-center text-brand cursor-pointer hover:bg-brand/10 hover:border-brand/40 transition-colors overflow-hidden">
              <UploadCloud size={24} className="mb-1" />
              <span className="text-[10px] font-bold uppercase tracking-wider">Logo</span>
            </div>
          </div>
          
          <div className="flex-1 w-full space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5 flex items-center gap-1.5"><Building2 size={12}/> Company Name</label>
                <input type="text" defaultValue="Baba Adventure" className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2.5 px-4 text-gray-900 focus:outline-none focus:border-brand focus:ring-2 focus:ring-brand/10 transition-all font-semibold" />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5 flex items-center gap-1.5"><Phone size={12}/> Contact Number</label>
                <input type="text" defaultValue="+977 9811111111" className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2.5 px-4 text-gray-900 focus:outline-none focus:border-brand focus:ring-2 focus:ring-brand/10 transition-all font-semibold" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5 flex items-center gap-1.5"><MapPin size={12}/> Office Address</label>
              <input type="text" defaultValue="Gongabu Bus Park, Kathmandu" className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2.5 px-4 text-gray-900 focus:outline-none focus:border-brand focus:ring-2 focus:ring-brand/10 transition-all font-semibold" />
            </div>
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <button className="inline-flex items-center gap-2 px-6 py-2.5 bg-brand hover:bg-brand-light text-white font-bold rounded-xl transition-colors text-sm shadow-lg shadow-brand/20">
          <Save size={16} /> Save Profile
        </button>
      </div>
    </div>
  );
}

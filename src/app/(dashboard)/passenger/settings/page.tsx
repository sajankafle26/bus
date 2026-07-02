import { Save, User, Mail, Phone } from "lucide-react";

export const metadata = {
  title: "Settings | Passenger",
};

export default function PassengerSettingsPage() {
  return (
    <div className="animate-fade-up max-w-2xl">
      <div className="mb-8">
        <h1 className="text-2xl font-extrabold text-gray-900 mb-1">Account Settings</h1>
        <p className="text-sm font-medium text-gray-500">Update your personal information and preferences.</p>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden mb-8">
        <div className="p-6 space-y-5">
          <div className="flex items-center gap-4 mb-2">
            <div className="w-16 h-16 rounded-full bg-brand/10 text-brand flex items-center justify-center text-xl font-bold">R</div>
            <div>
              <button className="text-sm font-bold text-brand hover:underline">Change Avatar</button>
              <p className="text-xs text-gray-500 mt-1">JPG, GIF or PNG. Max size of 800K</p>
            </div>
          </div>
          
          <hr className="border-gray-100" />

          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5 flex items-center gap-1.5"><User size={12}/> Full Name</label>
            <input type="text" defaultValue="Ram Passenger" className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2.5 px-4 text-gray-900 focus:outline-none focus:border-brand focus:ring-2 focus:ring-brand/10 transition-all font-semibold" />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5 flex items-center gap-1.5"><Mail size={12}/> Email Address</label>
            <input type="email" defaultValue="passenger@sabarinepal.com" disabled className="w-full bg-gray-100 border border-gray-200 rounded-xl py-2.5 px-4 text-gray-500 cursor-not-allowed font-semibold" />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5 flex items-center gap-1.5"><Phone size={12}/> Phone Number</label>
            <input type="text" defaultValue="+977 9822222222" className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2.5 px-4 text-gray-900 focus:outline-none focus:border-brand focus:ring-2 focus:ring-brand/10 transition-all font-semibold" />
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <button className="inline-flex items-center gap-2 px-6 py-2.5 bg-brand hover:bg-brand-light text-white font-bold rounded-xl transition-colors text-sm shadow-lg shadow-brand/20">
          <Save size={16} /> Save Changes
        </button>
      </div>
    </div>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { LayoutDashboard, Users, Bus, Map, Settings, LogOut, ShieldAlert, Ticket } from "lucide-react";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  
  const navLinks = [
    { name: "Overview", href: "/admin", icon: LayoutDashboard },
    { name: "Manage Users", href: "/admin/users", icon: Users },
    { name: "Operators", href: "/admin/operators", icon: ShieldAlert },
    { name: "Vehicles", href: "/admin/vehicles", icon: Bus },
    { name: "Counter Agents", href: "/admin/counters", icon: Ticket },
    { name: "Financials", href: "/admin/finance", icon: () => <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="group-hover:scale-110 transition-transform"><path d="M21 12V7H5a2 2 0 0 1 0-4h14v4"/><path d="M3 5v14a2 2 0 0 0 2 2h16v-5"/><path d="M18 12a2 2 0 0 0 0 4h4v-4Z"/></svg> },
    { name: "Platform Settings", href: "/admin/settings", icon: Settings },
  ];
  return (
    <div className="flex-1 flex flex-col md:flex-row bg-gray-50/50 min-h-[calc(100vh-68px)]">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-gray-900 text-white flex-shrink-0 relative z-10 shadow-xl">
        <div className="p-6 pb-4 border-b border-gray-800">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-red-500 to-rose-600 text-white flex items-center justify-center text-xl font-bold shadow-md shadow-red-500/20">A</div>
            <div>
              <h3 className="font-bold text-white text-sm">System Admin</h3>
              <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mt-0.5">Superuser</p>
            </div>
          </div>
        </div>
        
        <nav className="p-4 flex flex-col gap-1.5">
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            const Icon = link.icon;
            return (
              <Link
                key={link.name}
                href={link.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all border ${
                  isActive
                    ? "bg-white/10 text-white border-white/5"
                    : "border-transparent text-gray-400 hover:bg-white/5 hover:text-white group"
                }`}
              >
                <Icon size={18} className={isActive ? "" : "group-hover:scale-110 transition-transform"} /> {link.name}
              </Link>
            );
          })}

          <div className="mt-6 mb-2 px-4 text-xs font-bold tracking-wider text-gray-500 uppercase">Portals</div>
          
          <Link href="/operator" className="flex items-center gap-3 px-4 py-3 rounded-xl text-indigo-400 hover:bg-indigo-500/10 hover:text-indigo-300 font-semibold transition-all group">
            <Bus size={18} className="group-hover:scale-110 transition-transform" /> View as Operator
          </Link>
          <Link href="/passenger" className="flex items-center gap-3 px-4 py-3 rounded-xl text-emerald-400 hover:bg-emerald-500/10 hover:text-emerald-300 font-semibold transition-all group">
            <Users size={18} className="group-hover:scale-110 transition-transform" /> View as Passenger
          </Link>
        </nav>
        
        <div className="p-4 mt-auto border-t border-gray-800">
          <button 
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="flex items-center gap-3 px-4 py-3 rounded-xl text-red-400 hover:bg-red-500/10 hover:text-red-300 font-semibold transition-all w-full text-left group"
          >
            <LogOut size={18} className="group-hover:-translate-x-1 transition-transform" /> Log out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 md:p-8 lg:p-10 relative overflow-hidden">
        {/* Subtle background decoration */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-red-500/5 rounded-full blur-[120px] pointer-events-none" />
        
        <div className="relative z-10 max-w-6xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}

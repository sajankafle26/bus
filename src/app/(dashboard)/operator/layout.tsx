"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { LayoutDashboard, Bus, CalendarRange, Users, Settings, LogOut, BarChart3 } from "lucide-react";

export default function OperatorLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  
  const navLinks = [
    { name: "Dashboard", href: "/operator", icon: LayoutDashboard },
    { name: "My Vehicles", href: "/operator/vehicles", icon: Bus },
    { name: "Manage Trips", href: "/operator/trips", icon: CalendarRange },
    { name: "Bookings", href: "/operator/bookings", icon: Users },
    { name: "Analytics", href: "/operator/analytics", icon: BarChart3 },
    { name: "Financials", href: "/operator/finance", icon: () => <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="group-hover:scale-110 transition-transform"><path d="M21 12V7H5a2 2 0 0 1 0-4h14v4"/><path d="M3 5v14a2 2 0 0 0 2 2h16v-5"/><path d="M18 12a2 2 0 0 0 0 4h4v-4Z"/></svg> },
    { name: "Settings", href: "/operator/settings", icon: Settings },
  ];
  return (
    <div className="flex-1 flex flex-col md:flex-row bg-gray-50/50 min-h-[calc(100vh-68px)]">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-white border-r border-gray-100 flex-shrink-0 relative z-10 shadow-[4px_0_24px_rgba(0,0,0,0.02)]">
        <div className="p-6 pb-4 border-b border-gray-50">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-indigo-700 text-white flex items-center justify-center text-xl font-bold shadow-md shadow-indigo-500/20">O</div>
            <div>
              <h3 className="font-bold text-gray-900 text-sm">Baba Adventure</h3>
              <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mt-0.5">Operator</p>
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
                    ? "bg-indigo-50 text-indigo-700 border-indigo-100"
                    : "border-transparent text-gray-600 hover:bg-gray-50 hover:text-gray-900 group"
                }`}
              >
                <Icon size={18} className={isActive ? "" : "group-hover:scale-110 transition-transform"} /> {link.name}
              </Link>
            );
          })}
        </nav>
        
        <div className="p-4 mt-auto">
          <button 
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="flex items-center gap-3 px-4 py-3 rounded-xl text-red-600 hover:bg-red-50 hover:text-red-700 font-semibold transition-all w-full text-left group"
          >
            <LogOut size={18} className="group-hover:-translate-x-1 transition-transform" /> Log out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 md:p-8 lg:p-10 relative overflow-hidden">
        {/* Subtle background decoration */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-500/5 rounded-full blur-[120px] pointer-events-none" />
        
        <div className="relative z-10 max-w-6xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}

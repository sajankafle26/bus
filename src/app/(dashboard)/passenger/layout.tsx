"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { LayoutDashboard, Ticket, User, Settings, LogOut, Bell } from "lucide-react";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  
  const navLinks = [
    { name: "Dashboard", href: "/passenger", icon: LayoutDashboard },
    { name: "My Bookings", href: "/passenger/tickets", icon: Ticket },
    { name: "Notifications", href: "/passenger/notifications", icon: Bell },
    { name: "Settings", href: "/passenger/settings", icon: Settings },
  ];
  return (
    <div className="flex-1 flex flex-col md:flex-row bg-gray-50/50 min-h-[calc(100vh-68px)]">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-white border-r border-gray-100 flex-shrink-0 relative z-10 shadow-[4px_0_24px_rgba(0,0,0,0.02)]">
        <div className="p-6 pb-4 border-b border-gray-50">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-brand to-brand-dark text-white flex items-center justify-center text-xl font-bold shadow-md shadow-brand/20">R</div>
            <div>
              <h3 className="font-bold text-gray-900 text-sm">Ram Bahadur</h3>
              <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mt-0.5">Passenger</p>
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
                    ? "bg-brand/5 text-brand border-brand/10"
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
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-brand/5 rounded-full blur-[120px] pointer-events-none" />
        
        <div className="relative z-10 max-w-5xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}

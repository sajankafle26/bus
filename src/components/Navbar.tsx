"use client";

import Link from 'next/link';
import { useSession, signOut } from 'next-auth/react';
import { LogOut, LayoutDashboard } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';

export default function Navbar() {
  const { data: session, status } = useSession();
  const user = session?.user;

  // Map user role to readable label and dashboard path
  const getRoleDetails = (role?: string) => {
    switch (role) {
      case 'admin':
        return { label: 'Admin', path: '/admin', color: 'from-red-500 to-red-600' };
      case 'operator':
        return { label: 'Operator', path: '/operator', color: 'from-indigo-500 to-indigo-600' };
      case 'driver':
        return { label: 'Driver', path: '/driver', color: 'from-emerald-500 to-emerald-600' };
      case 'counter':
        return { label: 'Counter', path: '/counter', color: 'from-amber-500 to-orange-500' };
      default:
        return { label: 'Passenger', path: '/passenger', color: 'from-brand to-brand-light' };
    }
  };

  const roleDetails = getRoleDetails((user as any)?.role);

  return (
    <header className="sticky top-0 z-50 bg-bg-primary/80 backdrop-blur-xl border-b border-border-subtle h-[68px] shadow-sm shadow-border-subtle/50 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 bg-gradient-to-br from-brand to-brand-light text-white flex items-center justify-center font-extrabold text-lg tracking-tighter rounded-lg shadow-sm shadow-brand/20 group-hover:shadow-md group-hover:shadow-brand/30 transition-shadow">
            S
          </div>
          <span className="font-bold text-lg tracking-tight text-text-primary transition-colors">
            Sabari<span className="text-brand">Nepal</span>
          </span>
        </Link>
        
        <nav className="hidden md:flex items-center gap-1 font-medium text-sm">
          <Link href="/search" className="px-4 py-2 rounded-lg text-text-secondary hover:text-brand hover:bg-black/5 dark:hover:bg-white/5 transition-all duration-200">Find Tickets</Link>
          <Link href="/operators" className="px-4 py-2 rounded-lg text-text-secondary hover:text-brand hover:bg-black/5 dark:hover:bg-white/5 transition-all duration-200">Operators</Link>
          <Link href="/passenger/tickets" className="px-4 py-2 rounded-lg text-text-secondary hover:text-brand hover:bg-black/5 dark:hover:bg-white/5 transition-all duration-200">My Bookings</Link>
        </nav>

        <div className="flex items-center gap-3">
          <ThemeToggle />
          {status === 'loading' ? (
            <div className="h-9 w-24 bg-bg-secondary rounded-lg animate-pulse" />
          ) : user ? (
            <div className="flex items-center gap-4">
              {/* Dashboard Link */}
              <Link 
                href={roleDetails.path}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-text-secondary hover:text-text-primary transition-colors px-3 py-2 rounded-lg hover:bg-black/5 dark:hover:bg-white/5"
              >
                <LayoutDashboard size={16} />
                <span className="hidden sm:inline">Dashboard</span>
              </Link>

              {/* User profile / badge */}
              <div className="flex items-center gap-2.5 pl-2 border-l border-border-subtle">
                <div className={`w-8 h-8 rounded-full bg-gradient-to-br ${roleDetails.color} text-white flex items-center justify-center font-bold text-sm shadow-sm`}>
                  {user.name ? user.name[0].toUpperCase() : 'U'}
                </div>
                <div className="hidden lg:flex flex-col text-left">
                  <span className="text-xs font-bold text-text-primary line-clamp-1 max-w-[120px]">{user.name}</span>
                  <span className="text-[10px] font-bold text-text-muted uppercase tracking-wider">{roleDetails.label}</span>
                </div>
              </div>

              {/* Logout button */}
              <button
                onClick={() => signOut({ callbackUrl: '/login' })}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-bg-secondary hover:bg-red-500/10 text-text-secondary hover:text-red-500 shadow-sm border border-border-subtle hover:border-red-500/50 px-4 py-2 font-semibold text-sm active:scale-[0.98] transition-all duration-200 group"
              >
                <LogOut size={15} className="group-hover:translate-x-0.5 transition-transform" />
                <span>Sign out</span>
              </button>
            </div>
          ) : (
            <>
              <Link href="/login" className="hidden md:inline-flex text-sm font-semibold text-text-secondary hover:text-text-primary transition-colors px-4 py-2">
                Sign in
              </Link>
              <Link href="/register" className="inline-flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-brand to-brand-light text-white shadow-sm shadow-brand/20 px-5 py-2 font-semibold text-sm hover:shadow-md hover:shadow-brand/30 active:scale-[0.98] transition-all duration-200">
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

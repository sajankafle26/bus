"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { Mail, Lock, ArrowRight, Shield, ChevronRight } from "lucide-react";

const roleRedirects: Record<string, string> = {
  admin: "/admin",
  operator: "/operator",
  driver: "/driver",
  counter: "/counter",
  passenger: "/passenger",
};

export default function LoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const fillTestAccount = (e: string) => {
    setEmail(e);
    setPassword("password123");
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const formData = new FormData(e.currentTarget);
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    try {
      const res = await signIn("credentials", {
        redirect: false,
        email,
        password,
      });

      if (res?.error) {
        setError("Invalid credentials. Please try again.");
      } else {
        // Wait briefly for session cookie to propagate, then fetch role
        await new Promise((r) => setTimeout(r, 200));
        const sessionRes = await fetch("/api/auth/session");
        const session = await sessionRes.json();
        const role = session?.user?.role || "passenger";
        const redirectPath = roleRedirects[role] || "/passenger";
        window.location.href = redirectPath;
      }
    } catch (err) {
      setError("An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-68px)] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 hero-gradient hero-grid" />
      <div className="absolute top-20 left-[10%] w-72 h-72 bg-brand-accent/8 rounded-full blur-3xl animate-float" />
      <div className="absolute bottom-10 right-[15%] w-80 h-80 bg-brand/5 rounded-full blur-3xl animate-float" style={{ animationDelay: "3s" }} />

      <div className="relative w-full max-w-md mx-auto">
        {/* Logo & Header */}
        <div className="text-center mb-8 animate-fade-up">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-gradient-to-br from-brand to-brand-light text-white font-extrabold text-2xl tracking-tighter rounded-2xl shadow-lg shadow-brand/20 mb-5">
            S
          </div>
          <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">
            Welcome back
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Sign in to manage your bookings and trips
          </p>
        </div>

        {/* Form Card */}
        <div className="animate-fade-up-delay-1 glass-card rounded-2xl p-7 sm:p-8">
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-100 text-red-600 rounded-xl text-sm font-medium text-center">
              {error}
            </div>
          )}

          <form className="space-y-5" onSubmit={handleSubmit}>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="email" className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                Email address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <Mail className="h-[18px] w-[18px] text-gray-400" />
                </div>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  className="w-full pl-10 px-4 py-3 border border-gray-200 rounded-xl text-gray-900 bg-white/80 focus:border-brand focus:ring-2 focus:ring-brand/10 outline-none transition-all text-sm font-medium placeholder:text-gray-400 placeholder:font-normal"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="password" className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                  Password
                </label>
                <a href="#" className="text-xs font-semibold text-brand hover:text-brand-light transition-colors">
                  Forgot password?
                </a>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <Lock className="h-[18px] w-[18px] text-gray-400" />
                </div>
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  className="w-full pl-10 px-4 py-3 border border-gray-200 rounded-xl text-gray-900 bg-white/80 focus:border-brand focus:ring-2 focus:ring-brand/10 outline-none transition-all text-sm font-medium placeholder:text-gray-400 placeholder:font-normal"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2.5 cursor-pointer group">
                <input
                  id="remember-me"
                  name="remember-me"
                  type="checkbox"
                  className="h-4 w-4 rounded border-gray-300 text-brand focus:ring-brand accent-brand"
                />
                <span className="text-sm text-gray-600 group-hover:text-gray-900 transition-colors">Remember me</span>
              </label>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex justify-center items-center gap-2.5 py-3 px-4 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-brand to-brand-light hover:shadow-lg hover:shadow-brand/25 active:scale-[0.98] transition-all duration-200 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {loading ? "Signing in..." : "Sign in"}
              {!loading && <ArrowRight size={16} />}
            </button>
          </form>

          {/* Divider */}
          <div className="relative mt-7 mb-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-200" />
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="bg-white px-3 text-gray-400 font-medium uppercase tracking-wider">Or continue with</span>
            </div>
          </div>

          {/* Social buttons */}
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => signIn("google")}
              className="inline-flex items-center justify-center gap-2.5 py-2.5 px-4 border border-gray-200 rounded-xl bg-white text-sm font-semibold text-gray-700 hover:bg-gray-50 hover:border-gray-300 transition-all"
            >
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z" />
              </svg>
              Google
            </button>
            <button
              className="inline-flex items-center justify-center gap-2.5 py-2.5 px-4 border border-gray-200 rounded-xl bg-white text-sm font-semibold text-gray-700 hover:bg-gray-50 hover:border-gray-300 transition-all cursor-not-allowed opacity-50"
            >
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
                <path fillRule="evenodd" d="M20 10c0-5.523-4.477-10-10-10S0 4.477 0 10c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V10h2.54V7.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V10h2.773l-.443 2.89h-2.33v6.988C16.343 19.128 20 14.991 20 10z" clipRule="evenodd" />
              </svg>
              Facebook
            </button>
          </div>
        </div>

        {/* Bottom link */}
        <p className="animate-fade-up-delay-2 mt-6 text-center text-sm text-gray-500">
          Don&apos;t have an account?{" "}
          <Link href="/register" className="font-semibold text-brand hover:text-brand-light transition-colors">
            Create one free →
          </Link>
        </p>

        {/* Trust line */}
        <div className="animate-fade-up-delay-3 mt-4 flex flex-col items-center justify-center gap-3">
          <div className="flex items-center gap-1.5 text-[11px] text-gray-400">
            <Shield size={12} className="text-emerald-accent" />
            <span>256-bit SSL encrypted · Your data is safe</span>
          </div>

          {/* Demo Credentials Box */}
          <div className="mt-4 p-4 w-full bg-white/60 backdrop-blur-sm border border-brand/20 rounded-xl shadow-sm text-xs">
            <h3 className="font-bold text-gray-800 mb-2 text-center uppercase tracking-wider text-[10px]">Test Accounts (Password: password123)</h3>
            <div className="grid grid-cols-1 gap-1.5">
              {[
                { label: "Admin", email: "admin@sabarinepal.com", color: "text-red-500", bg: "hover:bg-red-50" },
                { label: "Operator", email: "operator@sabarinepal.com", color: "text-indigo-500", bg: "hover:bg-indigo-50" },
                { label: "Driver", email: "driver@sabarinepal.com", color: "text-amber-500", bg: "hover:bg-amber-50" },
                { label: "Counter", email: "counter@sabarinepal.com", color: "text-orange-500", bg: "hover:bg-orange-50" },
                { label: "Passenger", email: "passenger@sabarinepal.com", color: "text-emerald-500", bg: "hover:bg-emerald-50" },
              ].map((acc) => (
                <button
                  key={acc.label}
                  type="button"
                  onClick={() => fillTestAccount(acc.email)}
                  className={`flex justify-between items-center w-full py-1.5 px-3 bg-white rounded-lg border border-gray-100 ${acc.bg} transition-colors group cursor-pointer`}
                >
                  <span className={`font-bold ${acc.color}`}>{acc.label}</span>
                  <span className="flex items-center gap-1.5">
                    <code className="text-gray-500 bg-gray-50 px-2 py-0.5 rounded font-mono text-[10px]">{acc.email}</code>
                    <ChevronRight size={12} className="text-gray-300 group-hover:text-gray-500 transition-colors" />
                  </span>
                </button>
              ))}
            </div>
            <p className="text-center text-gray-400 mt-2 text-[10px]">Click any account to auto-fill</p>
          </div>
        </div>
      </div>
    </div>
  );
}

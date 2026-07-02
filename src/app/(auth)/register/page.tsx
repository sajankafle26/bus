"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { User, Mail, Lock, ArrowRight, Phone, Shield, Briefcase, Bus } from "lucide-react";

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
      <RegisterForm />
    </Suspense>
  );
}

function RegisterForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [role, setRole] = useState("passenger");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const formData = new FormData(e.currentTarget);
    const name = formData.get("name") as string;
    const phone = formData.get("phone") as string;
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;
    const selectedRole = formData.get("role") as string || "passenger";
    const vehiclePlate = formData.get("vehiclePlate") as string;

    try {
      const body: Record<string, string> = { name, email, phone, password, role: selectedRole };
      if (selectedRole === "driver" && vehiclePlate) {
        body.vehiclePlate = vehiclePlate;
      }
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Failed to register");
      } else {
        router.push("/login?registered=true");
      }
    } catch (err) {
      setError("An unexpected error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-68px)] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 hero-gradient hero-grid" />
      <div className="absolute top-32 right-[10%] w-64 h-64 bg-brand-accent/8 rounded-full blur-3xl animate-float" />
      <div className="absolute bottom-20 left-[12%] w-72 h-72 bg-brand/5 rounded-full blur-3xl animate-float" style={{ animationDelay: "2s" }} />

      <div className="relative w-full max-w-md mx-auto">
        {/* Logo & Header */}
        <div className="text-center mb-8 animate-fade-up">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-gradient-to-br from-brand to-brand-light text-white font-extrabold text-2xl tracking-tighter rounded-2xl shadow-lg shadow-brand/20 mb-5">
            S
          </div>
          <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">
            Create your account
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Join over a million travelers across Nepal
          </p>
        </div>

        {/* Form Card */}
        <div className="animate-fade-up-delay-1 glass-card rounded-2xl p-7 sm:p-8">
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-100 text-red-600 rounded-xl text-sm font-medium text-center">
              {error}
            </div>
          )}
          
          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="name" className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                Full Name
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <User className="h-[18px] w-[18px] text-gray-400" />
                </div>
                <input
                  id="name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  required
                  className="w-full pl-10 px-4 py-3 border border-gray-200 rounded-xl text-gray-900 bg-white/80 focus:border-brand focus:ring-2 focus:ring-brand/10 outline-none transition-all text-sm font-medium placeholder:text-gray-400 placeholder:font-normal"
                  placeholder="Ram Bahadur"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="phone" className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                Phone Number
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <Phone className="h-[18px] w-[18px] text-gray-400" />
                </div>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  required
                  className="w-full pl-10 px-4 py-3 border border-gray-200 rounded-xl text-gray-900 bg-white/80 focus:border-brand focus:ring-2 focus:ring-brand/10 outline-none transition-all text-sm font-medium placeholder:text-gray-400 placeholder:font-normal"
                  placeholder="98XXXXXXXX"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="email" className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                Email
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
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="password" className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <Lock className="h-[18px] w-[18px] text-gray-400" />
                </div>
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="new-password"
                  required
                  className="w-full pl-10 px-4 py-3 border border-gray-200 rounded-xl text-gray-900 bg-white/80 focus:border-brand focus:ring-2 focus:ring-brand/10 outline-none transition-all text-sm font-medium placeholder:text-gray-400 placeholder:font-normal"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="role" className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                Account Type
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <Briefcase className="h-[18px] w-[18px] text-gray-400" />
                </div>
                <select
                  id="role"
                  name="role"
                  required
                  defaultValue="passenger"
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full pl-10 px-4 py-3 border border-gray-200 rounded-xl text-gray-900 bg-white/80 focus:border-brand focus:ring-2 focus:ring-brand/10 outline-none transition-all text-sm font-medium appearance-none"
                >
                  <option value="passenger">Passenger</option>
                  <option value="operator">Bus Operator</option>
                  <option value="driver">Driver</option>
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-gray-500">
                  <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                </div>
              </div>
            </div>

            {role === "driver" && (
              <div className="flex flex-col gap-1.5 animate-fade-up">
                <label htmlFor="vehiclePlate" className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                  Bus Number (Plate)
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <Bus className="h-[18px] w-[18px] text-gray-400" />
                  </div>
                  <input
                    id="vehiclePlate"
                    name="vehiclePlate"
                    type="text"
                    required
                    className="w-full pl-10 px-4 py-3 border border-gray-200 rounded-xl text-gray-900 bg-white/80 focus:border-brand focus:ring-2 focus:ring-brand/10 outline-none transition-all text-sm font-medium placeholder:text-gray-400 placeholder:font-normal"
                    placeholder="Ba 1 KHA 1234"
                  />
                </div>
                <p className="text-[11px] text-gray-400">Enter your assigned bus plate number</p>
              </div>
            )}


            <label className="flex items-start gap-2.5 cursor-pointer group pt-1">
              <input
                id="terms"
                name="terms"
                type="checkbox"
                required
                className="h-4 w-4 rounded border-gray-300 text-brand focus:ring-brand accent-brand mt-0.5"
              />
              <span className="text-xs text-gray-500 leading-relaxed">
                I agree to the <a href="#" className="text-brand font-semibold hover:underline">Terms of Service</a> and <a href="#" className="text-brand font-semibold hover:underline">Privacy Policy</a>
              </span>
            </label>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex justify-center items-center gap-2.5 py-3 px-4 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-brand to-brand-light hover:shadow-lg hover:shadow-brand/25 active:scale-[0.98] transition-all duration-200 mt-2 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {loading ? "Creating account..." : "Create Account"}
              {!loading && <ArrowRight size={16} />}
            </button>
          </form>
        </div>

        {/* Bottom link */}
        <p className="animate-fade-up-delay-2 mt-6 text-center text-sm text-gray-500">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-brand hover:text-brand-light transition-colors">
            Sign in →
          </Link>
        </p>

        <div className="animate-fade-up-delay-3 mt-4 flex items-center justify-center gap-1.5 text-[11px] text-gray-400">
          <Shield size={12} className="text-emerald-accent" />
          <span>256-bit SSL encrypted · Your data is safe</span>
        </div>
      </div>
    </div>
  );
}

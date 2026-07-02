import Link from "next/link";
import { Bus, TrendingUp, ShieldCheck, HeadphonesIcon, ArrowRight, CheckCircle2 } from "lucide-react";

export const metadata = {
  title: "SabariNepal for Operators - Partner With Us",
};

export default function OperatorsLandingPage() {
  return (
    <div className="min-h-screen bg-gray-50/50">
      {/* Hero Section */}
      <section className="relative pt-24 pb-32 overflow-hidden">
        <div className="absolute inset-0 hero-gradient hero-grid opacity-80" />
        
        {/* Decorative blobs */}
        <div className="absolute top-20 right-[10%] w-96 h-96 bg-brand-accent/10 rounded-full blur-[100px] pointer-events-none animate-float" />
        <div className="absolute bottom-10 left-[5%] w-[30rem] h-[30rem] bg-brand/5 rounded-full blur-[120px] pointer-events-none animate-float" style={{ animationDelay: "2s" }} />

        <div className="container max-w-7xl mx-auto px-4 relative z-10 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/60 border border-brand/10 backdrop-blur-md mb-8 shadow-sm animate-fade-up">
            <span className="flex h-2 w-2 rounded-full bg-brand"></span>
            <span className="text-xs font-bold text-gray-700 uppercase tracking-wider">SabariNepal Operators</span>
          </div>
          
          <h1 className="text-5xl md:text-6xl font-extrabold text-gray-900 tracking-tight leading-tight max-w-4xl mx-auto mb-6 animate-fade-up-delay-1">
            Grow your transport business with <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand to-brand-light">SabariNepal</span>
          </h1>
          
          <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-10 leading-relaxed animate-fade-up-delay-2">
            Join Nepal's fastest growing digital ticketing platform. Manage your fleet, maximize seat occupancy, and get paid instantly.
          </p>
          
          <div className="flex flex-col sm:flex-row justify-center items-center gap-4 animate-fade-up-delay-3">
            <Link 
              href="/register?role=operator" 
              className="w-full sm:w-auto flex items-center justify-center gap-2.5 px-8 py-4 bg-gradient-to-r from-brand to-brand-light text-white font-bold rounded-2xl shadow-lg shadow-brand/25 hover:shadow-xl hover:shadow-brand/30 active:scale-[0.98] transition-all text-lg"
            >
              Become a Partner <ArrowRight size={20} />
            </Link>
            <Link 
              href="/login" 
              className="w-full sm:w-auto flex items-center justify-center gap-2.5 px-8 py-4 bg-white text-gray-800 border border-gray-200 font-bold rounded-2xl shadow-sm hover:bg-gray-50 active:scale-[0.98] transition-all text-lg"
            >
              Operator Login
            </Link>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-24 bg-white relative">
        <div className="container max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-extrabold text-gray-900 mb-4">Why Partner With Us?</h2>
            <p className="text-gray-500 max-w-2xl mx-auto text-lg">We provide the tools you need to digitize your operations and increase your revenue.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="bg-gray-50 rounded-3xl p-8 border border-gray-100 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group">
              <div className="w-14 h-14 rounded-2xl bg-white border border-gray-200 flex items-center justify-center text-brand mb-6 shadow-sm group-hover:scale-110 transition-transform">
                <TrendingUp size={28} />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Maximize Revenue</h3>
              <p className="text-gray-600 leading-relaxed">Reach thousands of daily travelers across Nepal and ensure your buses run at full capacity.</p>
            </div>

            <div className="bg-gray-50 rounded-3xl p-8 border border-gray-100 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group">
              <div className="w-14 h-14 rounded-2xl bg-white border border-gray-200 flex items-center justify-center text-emerald-500 mb-6 shadow-sm group-hover:scale-110 transition-transform">
                <ShieldCheck size={28} />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Secure Payments</h3>
              <p className="text-gray-600 leading-relaxed">Instant and secure settlements directly to your bank account with complete transparency.</p>
            </div>

            <div className="bg-gray-50 rounded-3xl p-8 border border-gray-100 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group">
              <div className="w-14 h-14 rounded-2xl bg-white border border-gray-200 flex items-center justify-center text-purple-500 mb-6 shadow-sm group-hover:scale-110 transition-transform">
                <Bus size={28} />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Easy Fleet Management</h3>
              <p className="text-gray-600 leading-relaxed">Manage your routes, schedules, seat layouts, and staff from a single powerful dashboard.</p>
            </div>

            <div className="bg-gray-50 rounded-3xl p-8 border border-gray-100 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group">
              <div className="w-14 h-14 rounded-2xl bg-white border border-gray-200 flex items-center justify-center text-blue-500 mb-6 shadow-sm group-hover:scale-110 transition-transform">
                <HeadphonesIcon size={28} />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">24/7 Support</h3>
              <p className="text-gray-600 leading-relaxed">Dedicated account managers and 24/7 technical support to ensure smooth operations.</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gray-900" />
        <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-brand/20 to-transparent pointer-events-none" />
        
        <div className="container max-w-5xl mx-auto px-4 relative z-10">
          <div className="glass-card bg-white/5 border-white/10 rounded-3xl p-10 md:p-16 text-center backdrop-blur-xl">
            <h2 className="text-3xl md:text-4xl font-extrabold text-white mb-6">Ready to digitize your transport business?</h2>
            <p className="text-gray-300 max-w-2xl mx-auto text-lg mb-10">
              Join the network of top transport operators in Nepal. Set up your account in less than 5 minutes.
            </p>
            
            <div className="flex flex-col sm:flex-row justify-center items-center gap-6 mb-10">
              <div className="flex items-center gap-2 text-white font-medium">
                <CheckCircle2 className="text-brand-light" size={20} /> Zero setup fees
              </div>
              <div className="flex items-center gap-2 text-white font-medium">
                <CheckCircle2 className="text-brand-light" size={20} /> Quick onboarding
              </div>
              <div className="flex items-center gap-2 text-white font-medium">
                <CheckCircle2 className="text-brand-light" size={20} /> Payouts in 24 hrs
              </div>
            </div>

            <Link 
              href="/register?role=operator" 
              className="inline-flex items-center justify-center gap-2.5 px-8 py-4 bg-brand text-white font-bold rounded-2xl shadow-lg hover:bg-brand-light active:scale-[0.98] transition-all text-lg"
            >
              Start Free Today
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

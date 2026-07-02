import Image from "next/image";
import HeroSearchForm from "@/components/HeroSearchForm";
import { ShieldCheck, Clock, CreditCard, Headphones, Bus, MapPin, ChevronRight, Users, Ticket, Smartphone, MapPinned, Star, ArrowRight } from "lucide-react";
import Link from "next/link";

const featuredRoutes = [
  { from: "Kathmandu", to: "Pokhara", price: 1000, duration: "7h", departures: 12, img: "https://images.unsplash.com/photo-1544735716-392fe2489ffa?q=80&w=2070&auto=format&fit=crop" },
  { from: "Kathmandu", to: "Janakpur", price: 1100, duration: "12h", departures: 20, img: "https://images.unsplash.com/photo-1587595431973-160d0d94add1?q=80&w=2076&auto=format&fit=crop" },
  { from: "Kathmandu", to: "Chitwan", price: 800, duration: "5h", departures: 18, img: "https://images.unsplash.com/photo-1544735716-392fe2489ffa?q=80&w=2070&auto=format&fit=crop" },
  { from: "Kathmandu", to: "Biratnagar", price: 1400, duration: "11h", departures: 8, img: "https://images.unsplash.com/photo-1526716173434-a1b560f2065d?q=80&w=2070&auto=format&fit=crop" },
];

const steps = [
  { num: "01", title: "Search Your Route", desc: "Enter departure, destination, and travel date to find available buses." },
  { num: "02", title: "Pick Your Seat", desc: "Choose your preferred seat from the interactive seat map." },
  { num: "03", title: "Book & Pay", desc: "Confirm your booking with eSewa, Khalti, or pay cash at counter." },
  { num: "04", title: "Travel with QR", desc: "Show your QR ticket to the driver and enjoy your trip." },
];

const operators = [
  { name: "Baba Adventure", trips: 45, rating: 4.8, img: "https://images.unsplash.com/photo-1570125909232-eb263c188f7e?q=80&w=2071&auto=format&fit=crop" },
  { name: "Sajha Yatayat", trips: 38, rating: 4.6, img: "https://images.unsplash.com/photo-1544735716-392fe2489ffa?q=80&w=2070&auto=format&fit=crop" },
];

const testimonials = [
  { name: "Aarav Sharma", role: "Frequent Traveler", text: "Booked my Pokhara trip in 30 seconds. The QR boarding is so smooth — no more paper tickets!", stars: 5 },
  { name: "Sunita Rai", role: "Student", text: "Best prices I've found. I always use SabariNepal for my回家 trips to Biratnagar.", stars: 5 },
  { name: "Prakash Gurung", role: "Business Traveler", text: "Counter booking system is a game changer for our office travel arrangements.", stars: 5 },
];

const stats = [
  { value: "10,000+", label: "Happy Passengers" },
  { value: "50+", label: "Bus Operators" },
  { value: "100+", label: "Daily Trips" },
  { value: "20+", label: "Routes" },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-white">

      {/* ═══════════════ HERO ═══════════════ */}
      <section className="relative bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <Image
            alt="Nepal mountains"
            src="https://images.unsplash.com/photo-1570125909232-eb263c188f7e?q=80&w=2071&auto=format&fit=crop"
            fill
            className="object-cover"
            priority
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-slate-900/60 to-slate-900/90" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16 md:pt-32 md:pb-24">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/10 rounded-full px-4 py-1.5 mb-6">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-sm text-white/80 font-medium">Nepal&apos;s Smartest Bus Platform</span>
            </div>

            <h1 className="text-4xl md:text-6xl font-extrabold text-white leading-tight mb-6">
              Book Bus Tickets{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-300">
                Instantly
              </span>
              <br />
              Travel Across Nepal
            </h1>

            <p className="text-lg text-slate-300 mb-8 max-w-lg">
              Skip the counter lines. Search routes, pick your seat, pay online or cash, and board with a QR code.
            </p>

            <div className="flex items-center gap-4 mb-10 text-sm text-slate-400">
              <span className="flex items-center gap-1.5"><ShieldCheck className="w-4 h-4 text-emerald-400" /> Verified Operators</span>
              <span className="flex items-center gap-1.5"><CreditCard className="w-4 h-4 text-emerald-400" /> Secure Payment</span>
              <span className="flex items-center gap-1.5"><Ticket className="w-4 h-4 text-emerald-400" /> QR Boarding</span>
            </div>
          </div>

          {/* Search Box */}
          <div className="bg-white rounded-2xl shadow-2xl shadow-black/20 p-3 max-w-4xl">
            <HeroSearchForm />
          </div>
        </div>
      </section>

      {/* ═══════════════ HOW IT WORKS ═══════════════ */}
      <section className="py-16 md:py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <span className="text-emerald-600 font-bold text-sm uppercase tracking-wider">Simple Process</span>
            <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 mt-2">
              How It <span className="text-emerald-600">Works</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {steps.map((step, i) => (
              <div key={step.num} className="relative">
                {i < 3 && (
                  <div className="hidden md:block absolute top-8 left-[60%] w-[80%] h-px bg-gradient-to-r from-emerald-300 to-transparent" />
                )}
                <div className="bg-white rounded-2xl p-6 border border-slate-100 hover:border-emerald-200 hover:shadow-lg hover:shadow-emerald-50 transition-all duration-300 relative">
                  <span className="text-5xl font-extrabold text-emerald-50 absolute -top-2 -left-1 select-none">{step.num}</span>
                  <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center font-bold text-sm mb-4 relative">
                    {step.num}
                  </div>
                  <h3 className="font-bold text-slate-900 mb-2">{step.title}</h3>
                  <p className="text-sm text-slate-500 leading-relaxed">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════ FEATURED ROUTES ═══════════════ */}
      <section className="py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-10">
            <div>
              <span className="text-emerald-600 font-bold text-sm uppercase tracking-wider">Top Picks</span>
              <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 mt-2">
                Featured <span className="text-emerald-600">Routes</span>
              </h2>
            </div>
            <Link href="/search" className="hidden md:inline-flex items-center gap-1.5 text-sm font-bold text-emerald-600 hover:text-emerald-700 transition-colors">
              View All <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {featuredRoutes.map((route) => (
              <Link
                key={`${route.from}-${route.to}`}
                href={`/search?from=${route.from}&to=${route.to}&date=`}
                className="group block bg-white rounded-2xl border border-slate-100 overflow-hidden hover:shadow-xl hover:shadow-slate-200/50 hover:border-emerald-200 transition-all duration-300"
              >
                <div className="relative h-40 overflow-hidden">
                  <Image
                    src={route.img}
                    alt={`${route.from} to ${route.to}`}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                  <div className="absolute bottom-3 left-3 right-3">
                    <div className="text-white font-bold text-lg">{route.from} → {route.to}</div>
                  </div>
                  <div className="absolute top-3 right-3 bg-emerald-500 text-white text-xs font-bold px-2.5 py-1 rounded-lg">
                    {route.departures} trips/day
                  </div>
                </div>
                <div className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-xs text-slate-400 mb-0.5">Starting from</div>
                      <div className="text-xl font-extrabold text-slate-900">Rs. {route.price}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-slate-400 mb-0.5">Duration</div>
                      <div className="text-sm font-bold text-slate-700 flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        {route.duration}
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          <div className="mt-6 text-center md:hidden">
            <Link href="/search" className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-600">
              View All Routes <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ═══════════════ STATS ═══════════════ */}
      <section className="py-16 bg-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="text-3xl md:text-4xl font-extrabold text-white mb-1">{stat.value}</div>
                <div className="text-sm text-slate-400 font-medium">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════ WHY US ═══════════════ */}
      <section className="py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <span className="text-emerald-600 font-bold text-sm uppercase tracking-wider">Why Choose Us</span>
            <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 mt-2">
              Built for <span className="text-emerald-600">Nepali Travelers</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { icon: ShieldCheck, title: "Verified & Safe", desc: "Every bus operator is verified. Travel with confidence knowing your safety is our priority.", color: "bg-blue-50 text-blue-600" },
              { icon: Ticket, title: "QR Code Boarding", desc: "No paper tickets. Get instant QR codes and board your bus with a simple scan.", color: "bg-emerald-50 text-emerald-600" },
              { icon: Smartphone, title: "Counter + Online", desc: "Book online or at any counter agent. Hybrid booking for every type of traveler.", color: "bg-violet-50 text-violet-600" },
              { icon: CreditCard, title: "Flexible Payment", desc: "Pay with eSewa, Khalti, or cash at counter. Your money, your choice.", color: "bg-amber-50 text-amber-600" },
              { icon: MapPinned, title: "Live Tracking", desc: "Track your bus in real-time. Know exactly when it will arrive.", color: "bg-rose-50 text-rose-600" },
              { icon: Headphones, title: "24/7 Support", desc: "Got a question? Our support team is always ready to help you.", color: "bg-teal-50 text-teal-600" },
            ].map((item) => (
              <div key={item.title} className="group p-6 rounded-2xl border border-slate-100 hover:border-emerald-200 hover:shadow-lg hover:shadow-emerald-50 transition-all duration-300">
                <div className={`w-12 h-12 rounded-xl ${item.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  <item.icon className="w-6 h-6" />
                </div>
                <h3 className="font-bold text-slate-900 mb-2 text-lg">{item.title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════ TESTIMONIALS ═══════════════ */}
      <section className="py-16 md:py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <span className="text-emerald-600 font-bold text-sm uppercase tracking-wider">Testimonials</span>
            <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 mt-2">
              Loved by <span className="text-emerald-600">Travelers</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t) => (
              <div key={t.name} className="bg-white rounded-2xl p-6 border border-slate-100 hover:shadow-lg transition-shadow duration-300">
                <div className="flex gap-0.5 mb-4">
                  {Array.from({ length: t.stars }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="text-slate-600 text-sm leading-relaxed mb-6">&quot;{t.text}&quot;</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center text-white font-bold text-sm">
                    {t.name[0]}
                  </div>
                  <div>
                    <div className="font-bold text-slate-900 text-sm">{t.name}</div>
                    <div className="text-xs text-slate-400">{t.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════ CTA BANNER ═══════════════ */}
      <section className="py-16 md:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-gradient-to-r from-emerald-600 to-teal-500 rounded-3xl p-8 md:p-14 text-center relative overflow-hidden">
            <div className="absolute inset-0 opacity-10">
              <div className="absolute top-0 right-0 w-64 h-64 bg-white rounded-full -translate-y-1/2 translate-x-1/2" />
              <div className="absolute bottom-0 left-0 w-48 h-48 bg-white rounded-full translate-y-1/2 -translate-x-1/2" />
            </div>
            <div className="relative">
              <h2 className="text-3xl md:text-4xl font-extrabold text-white mb-4">
                Ready for Your Next Trip?
              </h2>
              <p className="text-emerald-100 text-lg mb-8 max-w-xl mx-auto">
                Join thousands of travelers who book smarter with SabariNepal. Fast, reliable, and always affordable.
              </p>
              <Link
                href="/search"
                className="inline-flex items-center gap-2 bg-white text-emerald-600 font-bold px-8 py-3.5 rounded-xl hover:bg-emerald-50 hover:shadow-lg transition-all duration-200"
              >
                Search Trips <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════ FAQ ═══════════════ */}
      <section className="py-16 md:py-24 bg-slate-50">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <span className="text-emerald-600 font-bold text-sm uppercase tracking-wider">FAQ</span>
            <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 mt-2">
              Got <span className="text-emerald-600">Questions?</span>
            </h2>
          </div>

          <div className="space-y-3">
            {[
              { q: "How do I book a bus ticket?", a: "Search your route, select a bus and seat, enter passenger details, and pay. You'll get a QR code instantly for boarding." },
              { q: "Can I cancel my booking?", a: "Yes, you can cancel depending on the operator's policy. Refunds are processed to your original payment method." },
              { q: "What payment methods are accepted?", a: "We accept eSewa, Khalti, and cash payments at the counter. All digital payments are securely processed." },
              { q: "How do I get my ticket?", a: "After booking, you'll receive a QR code on your dashboard and via email. Show it to the driver when boarding." },
              { q: "Can I select my seat?", a: "Yes! Our interactive seat map lets you choose your preferred seat before confirming your booking." },
              { q: "Is SabariNepal safe to use?", a: "Absolutely. All operators are verified, payments are encrypted, and your data is protected with 256-bit SSL." },
            ].map((faq, i) => (
              <details key={i} className="group bg-white rounded-xl border border-slate-100 overflow-hidden">
                <summary className="flex items-center justify-between p-5 cursor-pointer font-bold text-slate-900 text-sm list-none hover:text-emerald-600 transition-colors">
                  {faq.q}
                  <ChevronRight size={16} className="text-slate-300 group-open:rotate-90 transition-transform shrink-0 ml-4" />
                </summary>
                <div className="px-5 pb-5 text-slate-500 text-sm leading-relaxed">
                  {faq.a}
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>

    </div>
  );
}

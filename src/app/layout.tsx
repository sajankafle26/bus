import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { SocketProvider } from "@/components/providers/SocketProvider";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { SessionProvider } from "next-auth/react";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "SabariNepal — Book Bus, Sumo & Travel Tickets Online",
    template: "%s | SabariNepal",
  },
  description:
    "Book bus, sumo, microbus tickets online across Nepal. Real-time tracking, eSewa & Khalti payments. KTM to Janakpur, Pokhara, Chitwan and more.",
  keywords: ["bus ticket Nepal", "online bus booking", "KTM Janakpur", "eSewa", "Khalti", "SabariNepal"],
  authors: [{ name: "SabariNepal" }],
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "SabariNepal",
    title: "SabariNepal — Book Bus Tickets Online in Nepal",
    description: "Nepal's fastest growing online bus ticketing platform.",
  },
  twitter: {
    card: "summary_large_image",
    title: "SabariNepal — Book Bus Tickets Online",
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
};

export const themeColor = "#e8400c";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="flex flex-col min-h-screen bg-bg-primary text-text-primary transition-colors duration-300">
        <SessionProvider>
          <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
            <SocketProvider>
              <Navbar />
              <main className="flex-1 flex flex-col">
                {children}
              </main>
              <Footer />
            </SocketProvider>
          </ThemeProvider>
        </SessionProvider>
      </body>
    </html>
  );
}

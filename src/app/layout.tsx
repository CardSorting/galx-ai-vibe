import type { Metadata } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import { Navbar } from "@/components/Vibecoding/Navbar";
import { AuthProvider } from "@/components/auth/AuthProvider";
import "./globals.css";

const jakartaSans = Plus_Jakarta_Sans({
  variable: "--font-jakarta-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "GALX AI — Instant Voice-to-Web App Builder",
  description: "Generate, evolve, and deploy full-stack web applications in seconds using natural voice dialogue and instant browser WebContainers.",
  keywords: ["GALX", "Voice AI", "Web App Builder", "bolt.new alternative", "Lovable.dev alternative", "Vibecoding", "WebContainer", "React", "Next.js"],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${jakartaSans.variable} ${jetbrainsMono.variable} h-full antialiased dark`}
    >
      <body className="min-h-full flex flex-col font-sans bg-[#08090C] text-slate-100 selection:bg-amber-500/20 selection:text-amber-200">
        <AuthProvider>
          <Navbar />
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}


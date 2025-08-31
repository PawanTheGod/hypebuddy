import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import ParticlesBackground from "./ParticlesBackground"; // 👈 import your particles

// Fonts
const geistSans = Geist({ subsets: ["latin"] });
const geistMono = Geist_Mono({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "HypeBuddy Chatbot",
  description: "A friendly chatting AI app",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${geistSans.className} ${geistMono.className} antialiased bg-gray-900 text-white`}>
        {/* Particles background */}
        <ParticlesBackground />

        {/* Page content (z-10 so it stays above particles) */}
        <div className="relative z-10 min-h-screen flex flex-col px-4 sm:px-6 lg:px-8">
          {children}
        </div>
      </body>
    </html>
  );
}

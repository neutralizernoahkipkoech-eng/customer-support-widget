import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Customer Support Widget - AI-Powered Chat",
  description:
    "A professional, embeddable AI-powered customer support widget built with Next.js, TypeScript, Tailwind CSS, and Claude AI.",
  keywords: [
    "customer support",
    "chat widget",
    "AI chat",
    "Claude AI",
    "Next.js",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} antialiased`}
    >
      <body className="min-h-screen bg-white text-gray-900">
        {children}
      </body>
    </html>
  );
}
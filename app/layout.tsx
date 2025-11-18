import type { Metadata } from "next";
import { Geist, Geist_Mono } from 'next/font/google';
import Script from "next/script";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { TelegramInit } from "@/components/telegram-init";

const geistSans = Geist({ subsets: ["latin"] });
const geistMono = Geist_Mono({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Prayer Debt Calculator | Qaза Namaz",
  description: "Islamic prayer debt calculator - Track and manage missed obligatory prayers with AI-powered repayment schedules",
  keywords: "prayer, islam, qaza namaz, missed prayers, islamic calculator",
  viewport: {
    width: "device-width",
    initialScale: 1,
    maximumScale: 1,
    userScalable: false,
  },
    generator: 'v0.app'
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <Script
          src="https://telegram.org/js/telegram-web-app.js"
          strategy="afterInteractive"
        />
      </head>
      <body className={`${geistSans.className} font-sans bg-background text-foreground`}>
        <TelegramInit />
        {children}
        <Toaster />
      </body>
    </html>
  );
}

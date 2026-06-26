import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Nagaland State Lottery | Official Results & Booking",
  description:
    "Official Nagaland State Lottery results for Dear Morning, Dear Day and Dear Evening draws. Book your lottery with a registered phone number and name.",
  keywords: [
    "Nagaland State Lottery",
    "Dear Morning",
    "Dear Day",
    "Dear Evening",
    "Lottery Results",
    "Nagaland Lottery",
  ],
  authors: [{ name: "Government of Nagaland" }],
  icons: {
    icon: "/lottery-emblem.png",
  },
  openGraph: {
    title: "Nagaland State Lottery",
    description: "Official lottery results & booking portal.",
    siteName: "Nagaland State Lottery",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}

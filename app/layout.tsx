import type { Metadata } from "next";
import { Inter, Geist_Mono } from "next/font/google";
import "./globals.css";
import StoreProvider from "@/app/store/StoreProvider";
import AlertProvider from "@/app/context/AlertContext";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "ARIES Admin",
  description: "Operations console for the ARIES card marketplace",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col bg-canvas text-zinc-100">
        <StoreProvider>
          <AlertProvider>{children}</AlertProvider>
        </StoreProvider>
      </body>
    </html>
  );
}

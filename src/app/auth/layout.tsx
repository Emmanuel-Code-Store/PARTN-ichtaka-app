// /app/auth/layout.tsx
import type { ReactNode } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import "../globals.css";
import { Toaster } from "sonner";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className="h-full"
    >
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased h-full flex items-center justify-center bg-background`}
      >
        <div className="w-full max-w-md p-6">{children}</div>

        <Toaster
          position="top-right"
          richColors
        />
      </body>
    </html>
  );
}

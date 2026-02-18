import ConvexClientProvider from "@/components/providers/ConvexClientProvider";
import GlobalLoadingProvider from "@/components/providers/GlobalLoadingProvider";
import ToastProvider from "@/components/providers/ToastProvider";
import UserSyncProvider from "@/components/providers/UserSyncProvider";
import { ClerkProvider } from "@clerk/nextjs";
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
  title: "NextWave",
  description: "The Terminal for Modern Publishing.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistMono.variable} ${geistSans.variable} antialiased`}
      >
        <ClerkProvider>
          <ConvexClientProvider>
            <UserSyncProvider />
            <ToastProvider>
              <GlobalLoadingProvider>{children}</GlobalLoadingProvider>
            </ToastProvider>
          </ConvexClientProvider>
        </ClerkProvider>
      </body>
    </html>
  );
}

import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Suspense } from "react";
import { AppShell } from "@/components/app-shell/app-shell";
import { HeaderActions } from "@/components/app-shell/header-actions";
import { MenuRail } from "@/components/app-shell/menu-rail";
import { SideMenu } from "@/components/app-shell/side-menu";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin", "latin-ext"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin", "latin-ext"] });

export const metadata: Metadata = {
  title: "HyperTube",
  description: "Kendini geliştirmeye odaklı kişisel YouTube.",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="tr" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full font-sans">
        <AppShell
          actions={
            <Suspense>
              <HeaderActions />
            </Suspense>
          }
          rail={
            <Suspense>
              <MenuRail />
            </Suspense>
          }
          menu={
            <Suspense>
              <SideMenu />
            </Suspense>
          }
        >
          {children}
        </AppShell>
      </body>
    </html>
  );
}

import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Modo Guerra",
  description: "Personal transformation dashboard for discipline, weight loss, mindset, and execution.",
  applicationName: "Modo Guerra",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Modo Guerra"
  },
  manifest: "/manifest.json",
  icons: {
    icon: "/icon.svg",
    apple: "/icon-192.png"
  }
};

export const viewport: Viewport = {
  themeColor: "#070707",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="dark">
      <body>{children}</body>
    </html>
  );
}

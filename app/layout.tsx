import type { Metadata, Viewport } from "next";
import { getAppIdentity, themeColor } from "@/lib/app-identity";
import "./globals.css";

const { name, description } = getAppIdentity();

export const metadata: Metadata = {
  title: name,
  applicationName: name,
  description,
  appleWebApp: { capable: true, title: name, statusBarStyle: "default" },
  icons: {
    icon: { url: "/icon.svg", sizes: "any", type: "image/svg+xml" },
    apple: {
      url: "/apple-touch-icon.png",
      sizes: "180x180",
      type: "image/png",
    },
  },
};

export const viewport: Viewport = {
  themeColor,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

import type { Metadata, Viewport } from "next";
import "./globals.css";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL && process.env.NEXT_PUBLIC_SITE_URL.length > 0
    ? process.env.NEXT_PUBLIC_SITE_URL
    : undefined;

export const metadata: Metadata = {
  metadataBase: siteUrl ? new URL(siteUrl) : undefined,
  title: "AI 空间镜头",
  description: "手机端可用的仿 3D / 空间照片 PWA 相机工具。",
  manifest: "/manifest.json",
  applicationName: "AI 空间镜头",
  keywords: ["PWA", "camera", "spatial photo", "3D photo", "mobile camera"],
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "AI 空间镜头"
  },
  openGraph: {
    title: "AI 空间镜头",
    description: "手机端可用的仿 3D / 空间照片 PWA 相机工具。",
    url: siteUrl,
    siteName: "AI 空间镜头",
    locale: "zh_CN",
    type: "website"
  },
  formatDetection: {
    telephone: false
  },
  icons: {
    icon: "/icons/icon-192.svg",
    apple: "/icons/icon-192.svg"
  }
};

export const viewport: Viewport = {
  themeColor: "#05070b",
  viewportFit: "cover",
  initialScale: 1,
  width: "device-width",
  maximumScale: 1
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}

import type { Metadata, Viewport } from "next";
import "./globals.css";
import { ServiceWorkerRegister } from "@/components/ServiceWorkerRegister";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "LoteriasCol — Resultados de loterías, chances y Baloto de Colombia",
    template: "%s | LoteriasCol",
  },
  description:
    "Resultados reales y actualizados de todas las loterías, chances y el Baloto de Colombia. Búsqueda por voz y asistente de voz que lee los resultados en voz alta.",
  manifest: "/manifest.webmanifest",
  applicationName: "LoteriasCol",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "LoteriasCol",
  },
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#ea580c",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es-CO">
      <body>
        <ServiceWorkerRegister />
        <div className="min-h-screen flex flex-col">{children}</div>
      </body>
    </html>
  );
}

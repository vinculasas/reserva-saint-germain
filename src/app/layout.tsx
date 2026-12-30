
import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Reserva de Saint-Germain | Tibacuy",
  description:
    "Explora Reserva de Saint-Germain en Tibacuy, Cundinamarca. Conoce nuestro proyecto inmobiliario y solicita información de los lotes.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}

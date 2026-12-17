import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Advent — Regalá momentos especiales",
  description:
    "Creá calendarios de Adviento digitales, personalizados y llenos de sorpresas para las personas que más querés.",
  applicationName: "Advent",
  keywords: [
    "calendario de adviento",
    "regalos digitales",
    "calendario personalizado",
    "sorpresas",
  ],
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

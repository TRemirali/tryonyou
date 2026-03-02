import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "TryOnYou - Sanal Kıyafet Deneme Platformu",
  description:
    "Kıyafetleri satın almadan önce üzerinizde deneyin. Yapay zeka destekli sanal deneme teknolojisi ile online alışverişte beden hatası artık yok!",
  keywords: [
    "sanal deneme",
    "virtual try-on",
    "online kıyafet deneme",
    "beden tavsiyesi",
    "AI fashion",
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="tr">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased noise-bg">{children}</body>
    </html>
  );
}

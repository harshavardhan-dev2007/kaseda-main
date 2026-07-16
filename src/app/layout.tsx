import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "KASEDA — From Kalam to Kapada",
  description:
    "Premium streetwear crafted with intention. KASEDA blends art, culture, and fashion into wearable statements.",
  keywords: ["streetwear", "premium fashion", "Indian streetwear", "KASEDA", "oversized tees", "hoodies"],
  openGraph: {
    title: "KASEDA — From Kalam to Kapada",
    description: "Premium streetwear crafted with intention.",
    type: "website",
    locale: "en_IN",
    siteName: "KASEDA",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        {children}
        {/* Film grain overlay */}
        <div className="film-grain" aria-hidden="true" />
      </body>
    </html>
  );
}

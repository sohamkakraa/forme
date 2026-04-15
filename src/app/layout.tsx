import type { Metadata } from "next";
import { FormeProvider } from "@/context/FormeContext";
import Nav from "@/components/Nav";
import "./globals.css";

export const metadata: Metadata = {
  title: "FORME — Bespoke Wardrobe Builder",
  description: "Design every piece to your exact measurements. AI-powered bespoke wardrobe builder.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="font-body text-forme-ink bg-forme-snow antialiased">
        <FormeProvider>
          <Nav />
          {children}
        </FormeProvider>
      </body>
    </html>
  );
}

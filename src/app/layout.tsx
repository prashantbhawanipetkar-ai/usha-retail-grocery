import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "USHA RETAIL | The Grocery Store",
  description: "A premium pure-vegetarian Indian grocery store.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CinemaKu — Selagi Kau Disini",
  description: "Pemesanan tiket film Selagi Kau Disini."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="id"><body>{children}</body></html>;
}

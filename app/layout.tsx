import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Er leiekontrakten din urimelig? – Rettsregel Sjekk",
  description: "Lim inn leiekontrakten og få en AI-vurdering mot husleieloven. Finn ulovlige eller urimelige vilkår før du signerer."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="no">
      <body>{children}</body>
    </html>
  );
}

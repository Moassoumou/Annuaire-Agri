import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { SITE } from "@/lib/site";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: {
    default: "Annuaire-Agri — la plateforme B2B des professionnels agricoles",
    template: "%s · Annuaire-Agri",
  },
  description:
    "Publiez vos besoins agricoles au Cameroun, en Afrique et en Europe, recevez des propositions de professionnels et trouvez des partenaires dans l'annuaire : tout est centralisé au même endroit.",
  metadataBase: new URL(SITE.url),
  openGraph: { siteName: SITE.name, locale: "fr_FR", type: "website" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}

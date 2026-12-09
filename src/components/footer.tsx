import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-16 border-t border-stone-200 bg-white">
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 text-sm text-stone-600 sm:grid-cols-[2fr_1fr_1fr]">
        <p>
          <span className="font-semibold text-brand-700">Annuaire-Agri</span> — besoins, offres et contacts
          du monde agricole, au Cameroun, en Afrique et en Europe.
        </p>
        <div className="flex flex-col gap-1.5">
          <Link href="/demandes/nouvelle" className="hover:text-brand-700">Publier un besoin</Link>
          <Link href="/annuaire/inscription" className="hover:text-brand-700">Rejoindre l&apos;annuaire</Link>
          <Link href="/acces" className="hover:text-brand-700">Retrouver mes accès</Link>
        </div>
        <div className="flex flex-col gap-1.5">
          <Link href="/mentions-legales" className="hover:text-brand-700">Mentions légales</Link>
          <Link href="/cgu" className="hover:text-brand-700">Conditions d&apos;utilisation</Link>
          <Link href="/confidentialite" className="hover:text-brand-700">Confidentialité</Link>
        </div>
      </div>
    </footer>
  );
}

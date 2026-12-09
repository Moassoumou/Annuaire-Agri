import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-16 border-t border-stone-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-8 text-sm text-stone-600 sm:flex-row sm:items-center sm:justify-between">
        <p>
          <span className="font-semibold text-brand-700">Annuaire-Agri</span> — besoins, offres et
          contacts du monde agricole, centralisés.
        </p>
        <div className="flex gap-4">
          <Link href="/demandes/nouvelle" className="hover:text-brand-700">Publier un besoin</Link>
          <Link href="/annuaire/inscription" className="hover:text-brand-700">Rejoindre l&apos;annuaire</Link>
        </div>
      </div>
    </footer>
  );
}

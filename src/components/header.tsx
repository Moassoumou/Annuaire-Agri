import Link from "next/link";

const links = [
  { href: "/demandes", label: "Demandes" },
  { href: "/annuaire", label: "Annuaire" },
];

export function Header() {
  return (
    <header className="sticky top-0 z-20 border-b border-stone-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
        <Link href="/" className="flex items-center gap-2 font-bold text-brand-700">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-brand-600 text-lg text-white">🌾</span>
          <span className="text-lg tracking-tight">Annuaire-Agri</span>
        </Link>
        <nav className="flex items-center gap-1 text-sm font-medium sm:gap-2">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="rounded-md px-3 py-2 text-stone-700 hover:bg-brand-50 hover:text-brand-700">
              {l.label}
            </Link>
          ))}
          <Link href="/demandes/nouvelle" className="btn-primary ml-1 hidden sm:inline-flex">
            Publier un besoin
          </Link>
        </nav>
      </div>
    </header>
  );
}

import Link from "next/link";
import type { Acteur } from "@/lib/queries";
import { categorieEmoji, categorieLabel, paysLabel, profilLabel } from "@/lib/constants";
import { ContactReveal } from "./contact-reveal";

export function ActeurCard({ a }: { a: Acteur }) {
  const initials = a.entreprise
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");
  return (
    <article className="card flex flex-col gap-3 p-5">
      <div className="flex items-start gap-3">
        <div className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-brand-100 font-bold text-brand-700">
          {initials}
        </div>
        <div className="min-w-0">
          <h3 className="truncate font-semibold text-stone-900">{a.entreprise}</h3>
          <p className="text-xs text-stone-500">{profilLabel(a.profil)}</p>
          <p className="text-xs text-stone-500">{paysLabel(a.pays)} · {a.localisation}</p>
        </div>
      </div>
      <p className="line-clamp-3 text-sm text-stone-600">{a.description}</p>
      <div className="flex flex-wrap gap-1.5">
        {a.categories.map((c) => (
          <span key={c} className="rounded-full bg-earth-100 px-2 py-0.5 text-xs text-stone-700">
            {categorieEmoji(c)} {categorieLabel(c)}
          </span>
        ))}
      </div>
      <div className="mt-auto space-y-2 border-t border-stone-100 pt-3 text-sm">
        <p className="text-stone-700">👤 {a.nom}</p>
        {a.site_web && (
          <a href={a.site_web} target="_blank" rel="noopener noreferrer nofollow ugc" className="block truncate text-brand-700 hover:underline">
            🌐 {a.site_web.replace(/^https?:\/\//, "")}
          </a>
        )}
        <ContactReveal acteurId={a.id} />
        <Link href={`/signaler?type=acteur&id=${a.id}`} className="block text-right text-xs text-stone-400 hover:text-red-600">
          Signaler cette fiche
        </Link>
      </div>
    </article>
  );
}

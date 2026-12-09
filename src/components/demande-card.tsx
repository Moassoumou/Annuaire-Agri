import Link from "next/link";
import type { Demande } from "@/lib/queries";
import { categorieEmoji, categorieLabel, paysLabel, typeLabel } from "@/lib/constants";
import { StatutBadge, formatDate } from "./ui";

export function DemandeCard({ d }: { d: Demande }) {
  return (
    <Link
      href={`/demandes/${d.id}`}
      className="card group flex flex-col gap-3 p-5 transition hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-md"
    >
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="rounded-full bg-brand-50 px-2.5 py-0.5 font-medium text-brand-700">
          {categorieEmoji(d.categorie)} {categorieLabel(d.categorie)}
        </span>
        <StatutBadge statut={d.statut} />
      </div>
      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-stone-500">{typeLabel(d.type)}</p>
        <h3 className="mt-1 line-clamp-2 font-semibold text-stone-900 group-hover:text-brand-700">{d.titre}</h3>
      </div>
      <p className="line-clamp-2 text-sm text-stone-600">{d.description}</p>
      <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-stone-100 pt-3 text-xs text-stone-500">
        <span>{paysLabel(d.pays)} · {d.localisation}</span>
        {d.budget && <span>💰 {d.budget}</span>}
        <span>🗓 {formatDate(d.created_at)}</span>
        <span className="ml-auto font-medium text-brand-700">
          {d.nb_propositions} proposition{d.nb_propositions > 1 ? "s" : ""}
        </span>
      </div>
    </Link>
  );
}

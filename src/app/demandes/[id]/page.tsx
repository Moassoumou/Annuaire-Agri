import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { categorieEmoji, categorieLabel, paysLabel, typeLabel } from "@/lib/constants";
import { isDbConfigured } from "@/lib/db";
import { getDemande } from "@/lib/queries";
import { PropositionForm } from "@/components/proposition-form";
import { DbMissing, Notice, StatutBadge, formatDate } from "@/components/ui";

export async function generateMetadata({ params }: PageProps<"/demandes/[id]">) {
  const n = Number((await params).id);
  if (!isDbConfigured || !Number.isInteger(n) || n <= 0) return { title: "Demande" };
  const d = await getDemande(n);
  return d
    ? { title: d.titre, description: d.description.slice(0, 160) }
    : { title: "Demande introuvable" };
}

export default function DemandePage({ params }: PageProps<"/demandes/[id]">) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Link href="/demandes" className="text-sm font-medium text-brand-700 hover:underline">← Toutes les demandes</Link>
      <Suspense fallback={<div className="card mt-6 h-96 animate-pulse bg-stone-100" />}>
        <Detail params={params} />
      </Suspense>
    </div>
  );
}

async function Detail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isDbConfigured) return <div className="mt-6"><DbMissing /></div>;
  const n = Number(id);
  if (!Number.isInteger(n) || n <= 0) notFound();
  const d = await getDemande(n);
  if (!d) notFound();

  const facts = [
    ["Type", typeLabel(d.type)],
    ["Quantité", d.quantite],
    ["Budget indicatif", d.budget],
    ["Pays", paysLabel(d.pays)],
    ["Ville / région", d.localisation],
    ["Date limite", d.date_limite ? formatDate(d.date_limite) : null],
    ["Publiée le", formatDate(d.created_at)],
  ].filter(([, v]) => v) as [string, string][];

  return (
    <div className="mt-6 grid gap-8 lg:grid-cols-[1.6fr_1fr]">
      <article className="card p-6 md:p-8">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-full bg-brand-50 px-2.5 py-0.5 font-medium text-brand-700">
            {categorieEmoji(d.categorie)} {categorieLabel(d.categorie)}
          </span>
          <StatutBadge statut={d.statut} />
        </div>
        <h1 className="mt-4 text-2xl font-bold tracking-tight md:text-3xl">{d.titre}</h1>
        <p className="mt-2 text-sm text-stone-500">
          Par <strong className="text-stone-700">{d.contact_nom}</strong>
          {d.entreprise && <> · {d.entreprise}</>}
        </p>
        <dl className="mt-6 grid grid-cols-2 gap-4 rounded-lg bg-earth-50 p-4 sm:grid-cols-3">
          {facts.map(([k, v]) => (
            <div key={k}>
              <dt className="text-xs uppercase tracking-wide text-stone-500">{k}</dt>
              <dd className="mt-0.5 text-sm font-medium text-stone-900">{v}</dd>
            </div>
          ))}
        </dl>
        <h2 className="mt-8 font-semibold">Description</h2>
        <p className="mt-2 whitespace-pre-line leading-relaxed text-stone-700">{d.description}</p>
        <p className="mt-8 text-sm text-stone-500">
          {d.nb_propositions} proposition{d.nb_propositions > 1 ? "s" : ""} reçue{d.nb_propositions > 1 ? "s" : ""} à ce jour.
        </p>
        <div className="mt-6 flex justify-between border-t border-stone-100 pt-4 text-xs text-stone-400">
          <span>C&apos;est votre demande ? <Link href="/acces" className="underline hover:text-brand-700">Retrouver mon accès</Link></span>
          <Link href={`/signaler?type=demande&id=${d.id}`} className="hover:text-red-600">Signaler cette demande</Link>
        </div>
      </article>

      <aside className="card h-fit p-6 lg:sticky lg:top-24">
        <h2 className="text-lg font-semibold">Faire une proposition</h2>
        <p className="mb-5 mt-1 text-sm text-stone-500">Vous pouvez répondre à ce besoin ? Envoyez votre offre au demandeur.</p>
        {d.statut === "ouverte" ? (
          <PropositionForm demandeId={d.id} />
        ) : (
          <Notice>
            Cette demande est {d.statut === "pourvue" ? "pourvue" : d.statut === "expiree" ? "expirée" : "fermée"} et
            n&apos;accepte plus de propositions.
          </Notice>
        )}
      </aside>
    </div>
  );
}

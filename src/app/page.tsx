import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { CATEGORIES } from "@/lib/constants";
import { isDbConfigured } from "@/lib/db";
import { getStats, listDemandes } from "@/lib/queries";
import { DemandeCard } from "@/components/demande-card";
import { DbMissing, SkeletonList } from "@/components/ui";

export default function Home() {
  return (
    <>
      <section className="relative overflow-hidden bg-gradient-to-br from-brand-700 via-brand-600 to-brand-500 text-white">
        <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-wheat/20 blur-3xl" />
        <div className="relative mx-auto grid max-w-6xl gap-10 px-4 py-16 md:grid-cols-[1.3fr_1fr] md:py-24">
          <div>
            <p className="mb-4 inline-block rounded-full bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider">
              Plateforme B2B agricole · Cameroun, Afrique & Europe
            </p>
            <h1 className="text-4xl font-bold leading-tight tracking-tight md:text-5xl">
              Tous les besoins agricoles,<br />au même endroit.
            </h1>
            <p className="mt-5 max-w-xl text-lg text-brand-50/90">
              Publiez ce dont votre exploitation a besoin. Fournisseurs, coopératives (GIC), transporteurs,
              acheteurs et agriculteurs vous répondent directement. Un seul lieu pour l&apos;offre et la demande.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/demandes/nouvelle" className="btn bg-white px-5 py-3 text-base text-brand-700 hover:bg-brand-50">
                Publier un besoin
              </Link>
              <Link href="/demandes" className="btn border border-white/40 px-5 py-3 text-base text-white hover:bg-white/10">
                Répondre aux demandes
              </Link>
            </div>
          </div>
          <Suspense fallback={<StatsGrid />}>
            <Stats />
          </Suspense>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14">
        <h2 className="text-2xl font-bold tracking-tight">Comment ça marche</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {[
            ["1", "Publiez votre besoin", "Semences, engrais, matériel, main-d'œuvre, transport, acheteurs pour votre cacao ou votre café… Décrivez ce que vous cherchez en 2 minutes, sans inscription."],
            ["2", "Recevez des propositions", "Les professionnels de l'annuaire consultent les demandes et vous envoient leurs offres."],
            ["3", "Choisissez et échangez", "Depuis votre lien privé, comparez les propositions, contactez les meilleures et clôturez la demande."],
          ].map(([n, t, d]) => (
            <div key={n} className="card p-6">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-brand-100 font-bold text-brand-700">{n}</span>
              <h3 className="mt-4 font-semibold">{t}</h3>
              <p className="mt-2 text-sm text-stone-600">{d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4">
        <h2 className="text-2xl font-bold tracking-tight">Parcourir par catégorie</h2>
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {CATEGORIES.map((c) => (
            <Link key={c.value} href={`/demandes?categorie=${c.value}`}
              className="card flex items-center gap-3 p-4 text-sm font-medium transition hover:border-brand-200 hover:bg-brand-50">
              <span className="text-2xl">{c.emoji}</span>
              {c.label}
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14">
        <div className="flex items-end justify-between gap-4">
          <h2 className="text-2xl font-bold tracking-tight">Dernières demandes</h2>
          <Link href="/demandes" className="text-sm font-semibold text-brand-700 hover:underline">Tout voir →</Link>
        </div>
        <div className="mt-6">
          <Suspense fallback={<SkeletonList />}>
            <LatestDemandes />
          </Suspense>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4">
        <div className="card flex flex-col items-start gap-4 bg-earth-100 p-8 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-xl font-bold">Vous êtes fournisseur, coopérative ou prestataire ?</h2>
            <p className="mt-1 text-stone-600">Inscrivez votre structure dans l&apos;annuaire pour être trouvé par les agriculteurs.</p>
          </div>
          <Link href="/annuaire/inscription" className="btn-primary px-5 py-3">Rejoindre l&apos;annuaire</Link>
        </div>
      </section>
    </>
  );
}

function StatsGrid({ values }: { values?: (number | string)[] }) {
  const labels = ["demandes ouvertes", "propositions envoyées", "acteurs dans l'annuaire", "besoins satisfaits"];
  return (
    <div className="grid grid-cols-2 gap-3 self-center">
      {labels.map((l, i) => (
        <div key={l} className="rounded-xl bg-white/10 p-5 backdrop-blur">
          <p className="text-3xl font-bold">{values?.[i] ?? "–"}</p>
          <p className="mt-1 text-sm text-brand-50/80">{l}</p>
        </div>
      ))}
    </div>
  );
}

async function Stats() {
  await connection();
  if (!isDbConfigured) return <StatsGrid />;
  const s = await getStats();
  return <StatsGrid values={[s.demandes_ouvertes, s.propositions, s.acteurs, s.pourvues]} />;
}

async function LatestDemandes() {
  await connection();
  if (!isDbConfigured) return <DbMissing />;
  const demandes = await listDemandes({}, 6);
  if (!demandes.length) {
    return (
      <div className="card p-10 text-center text-stone-600">
        Aucune demande pour l&apos;instant.{" "}
        <Link href="/demandes/nouvelle" className="font-semibold text-brand-700 hover:underline">Publiez la première !</Link>
      </div>
    );
  }
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {demandes.map((d) => <DemandeCard key={d.id} d={d} />)}
    </div>
  );
}

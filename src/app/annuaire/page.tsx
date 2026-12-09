import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CATEGORIES, PROFILS } from "@/lib/constants";
import { isDbConfigured } from "@/lib/db";
import { listActeurs } from "@/lib/queries";
import { ActeurCard } from "@/components/acteur-card";
import { DbMissing, Notice, SkeletonList } from "@/components/ui";
import { PaysOptions } from "@/components/pays-select";

export const metadata: Metadata = { title: "Annuaire des professionnels" };

const str = (v: string | string[] | undefined) => (typeof v === "string" ? v.trim() : "");

export default function AnnuairePage({ searchParams }: PageProps<"/annuaire">) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Annuaire</h1>
          <p className="mt-1 text-stone-600">Agriculteurs, coopératives, fournisseurs, transporteurs et prestataires.</p>
        </div>
        <Link href="/annuaire/inscription" className="btn-primary">+ Inscrire ma structure</Link>
      </div>
      <Suspense fallback={<div className="mt-8"><SkeletonList count={6} /></div>}>
        <Results searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Results({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const f = {
    q: str(sp.q).slice(0, 100),
    profil: str(sp.profil),
    categorie: str(sp.categorie),
    pays: str(sp.pays),
    lieu: str(sp.lieu).slice(0, 100),
  };
  return (
    <>
      {sp.supprime === "1" && <div className="mt-6"><Notice tone="success">Votre fiche a été supprimée.</Notice></div>}
      <form className="card mt-8 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-3">
        <input name="q" defaultValue={f.q} placeholder="Nom, activité…" className="input" />
        <select name="profil" defaultValue={f.profil} className="input">
          <option value="">Tous profils</option>
          {PROFILS.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
        </select>
        <select name="categorie" defaultValue={f.categorie} className="input">
          <option value="">Tous domaines</option>
          {CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
        </select>
        <select name="pays" defaultValue={f.pays} className="input">
          <option value="">Tous pays</option>
          <PaysOptions />
        </select>
        <input name="lieu" defaultValue={f.lieu} placeholder="Ville / région" className="input" />
        <button className="btn-primary">Filtrer</button>
      </form>
      <div className="mt-6">{isDbConfigured ? <List f={f} /> : <DbMissing />}</div>
    </>
  );
}

async function List({ f }: { f: Parameters<typeof listActeurs>[0] }) {
  const acteurs = await listActeurs(f);
  if (!acteurs.length) {
    return <div className="card p-10 text-center text-stone-600">Aucun professionnel ne correspond à ces critères.</div>;
  }
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {acteurs.map((a) => <ActeurCard key={a.id} a={a} />)}
    </div>
  );
}

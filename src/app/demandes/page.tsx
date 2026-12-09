import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CATEGORIES, TYPES_DEMANDE } from "@/lib/constants";
import { isDbConfigured } from "@/lib/db";
import { listDemandes } from "@/lib/queries";
import { DemandeCard } from "@/components/demande-card";
import { DbMissing, Notice, SkeletonList } from "@/components/ui";
import { PaysOptions } from "@/components/pays-select";

export const metadata: Metadata = { title: "Demandes" };

type SP = Record<string, string | string[] | undefined>;
const str = (v: string | string[] | undefined) => (typeof v === "string" ? v.trim() : "");

export default function DemandesPage({ searchParams }: PageProps<"/demandes">) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Demandes</h1>
          <p className="mt-1 text-stone-600">Les besoins publiés par les professionnels. Pouvez-vous y répondre ?</p>
        </div>
        <Link href="/demandes/nouvelle" className="btn-primary">+ Publier un besoin</Link>
      </div>
      <Suspense fallback={<div className="mt-8"><SkeletonList count={6} /></div>}>
        <Results searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Results({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const f = {
    q: str(sp.q).slice(0, 100),
    categorie: str(sp.categorie),
    type: str(sp.type),
    pays: str(sp.pays),
    lieu: str(sp.lieu).slice(0, 100),
    statut: str(sp.statut) || "ouverte",
  };
  return (
    <>
      {sp.supprimee === "1" && <div className="mt-6"><Notice tone="success">Votre demande a été supprimée.</Notice></div>}
      <form className="card mt-8 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4">
        <input name="q" defaultValue={f.q} placeholder="Rechercher (ex. : moissonneuse, blé…)" className="input" />
        <select name="categorie" defaultValue={f.categorie} className="input">
          <option value="">Toutes catégories</option>
          {CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
        </select>
        <select name="type" defaultValue={f.type} className="input">
          <option value="">Tous types</option>
          {TYPES_DEMANDE.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
        </select>
        <select name="pays" defaultValue={f.pays} className="input">
          <option value="">Tous pays</option>
          <PaysOptions />
        </select>
        <input name="lieu" defaultValue={f.lieu} placeholder="Ville / région" className="input" />
        <select name="statut" defaultValue={f.statut} className="input">
          <option value="ouverte">Ouvertes</option>
          <option value="pourvue">Pourvues</option>
          <option value="expiree">Expirées</option>
          <option value="toutes">Toutes</option>
        </select>
        <button className="btn-primary">Filtrer</button>
      </form>
      <div className="mt-6">
        {isDbConfigured ? <List f={f} /> : <DbMissing />}
      </div>
    </>
  );
}

async function List({ f }: { f: Parameters<typeof listDemandes>[0] }) {
  const demandes = await listDemandes(f);
  if (!demandes.length) {
    return (
      <div className="card p-10 text-center text-stone-600">
        Aucune demande ne correspond à ces critères.
      </div>
    );
  }
  return (
    <>
      <p className="mb-4 text-sm text-stone-500">{demandes.length} demande{demandes.length > 1 ? "s" : ""}</p>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {demandes.map((d) => <DemandeCard key={d.id} d={d} />)}
      </div>
    </>
  );
}

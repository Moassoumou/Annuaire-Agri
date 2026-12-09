import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { deleteActeur, updateActeur } from "@/app/actions";
import { isDbConfigured } from "@/lib/db";
import { getActeurPrive } from "@/lib/queries";
import { tokenMatches } from "@/lib/security";
import { emailConfigured } from "@/lib/email";
import { ActeurForm } from "@/components/acteur-form";
import { DbMissing, Notice } from "@/components/ui";

export const metadata: Metadata = { title: "Gérer ma fiche", robots: { index: false, follow: false } };

export default function GererFichePage({ params, searchParams }: PageProps<"/annuaire/[id]/gerer">) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Suspense fallback={<div className="card h-96 animate-pulse bg-stone-100" />}>
        <Manage params={params} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Manage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  if (!isDbConfigured) return <DbMissing />;
  const token = typeof sp.t === "string" ? sp.t : "";
  const n = Number(id);
  if (!Number.isInteger(n) || n <= 0 || !token) notFound();
  const a = await getActeurPrive(n);
  if (!a || !tokenMatches(token, a.token_hash)) notFound();
  const initial: Record<string, string> = {
    nom: a.nom, entreprise: a.entreprise, profil: a.profil, pays: a.pays, localisation: a.localisation,
    description: a.description, email: a.email, telephone: a.telephone ?? "", site_web: a.site_web ?? "",
  };
  return (
    <div className="space-y-6">
      {sp.nouveau === "1" && (
        <Notice tone="success">
          <p className="font-semibold">Votre fiche est en ligne ! 🎉</p>
          <p className="mt-1">
            Cette page est votre <strong>accès privé</strong> pour modifier ou supprimer votre fiche.
            <strong> Enregistrez-la dans vos favoris</strong>
            {emailConfigured ? " — le lien vous a aussi été envoyé par email." : "."} Ne la partagez pas.
          </p>
        </Notice>
      )}
      {sp.maj === "1" && <Notice tone="success">Modifications enregistrées.</Notice>}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold tracking-tight">Ma fiche : {a.entreprise}</h1>
        <Link href="/annuaire" className="btn-secondary">Voir l&apos;annuaire</Link>
      </div>
      <ActeurForm
        action={updateActeur.bind(null, a.id, token)}
        initial={initial}
        initialCategories={a.categories}
        submitLabel="Enregistrer les modifications"
        creation={false}
      />
      <details className="card border-red-200 p-6">
        <summary className="cursor-pointer text-lg font-semibold text-red-700">🗑 Supprimer ma fiche</summary>
        <form action={deleteActeur.bind(null, a.id, token)} className="mt-4 space-y-4">
          <p className="text-sm text-stone-600">Votre fiche et vos coordonnées seront définitivement effacées.</p>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="confirmer" required className="accent-red-600" /> Je confirme la suppression définitive
          </label>
          <button className="btn bg-red-600 text-white hover:bg-red-700">Supprimer définitivement</button>
        </form>
      </details>
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { deleteDemande, setStatutDemande, updateDemande } from "@/app/actions";
import { isDbConfigured } from "@/lib/db";
import { paysLabel } from "@/lib/constants";
import { getDemandePrivee, listPropositions } from "@/lib/queries";
import { tokenMatches } from "@/lib/security";
import { emailConfigured } from "@/lib/email";
import { DemandeForm } from "@/components/demande-form";
import { DbMissing, Notice, StatutBadge, formatDate } from "@/components/ui";

export const metadata: Metadata = { title: "Gérer ma demande", robots: { index: false, follow: false } };

export default function GererPage({ params, searchParams }: PageProps<"/demandes/[id]/gerer">) {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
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
  const d = await getDemandePrivee(n);
  if (!d || !tokenMatches(token, d.token_hash)) notFound();
  const propositions = await listPropositions(n);
  const statutAction = setStatutDemande.bind(null, d.id, token);
  const supprimer = deleteDemande.bind(null, d.id, token);
  const modifier = updateDemande.bind(null, d.id, token);
  const initial: Record<string, string> = {
    titre: d.titre, description: d.description, categorie: d.categorie, type: d.type,
    quantite: d.quantite ?? "", budget: d.budget ?? "", pays: d.pays, localisation: d.localisation,
    date_limite: d.date_limite ?? "", contact_nom: d.contact_nom, entreprise: d.entreprise ?? "",
    email: d.email, telephone: d.telephone ?? "",
  };

  return (
    <div className="space-y-6">
      {sp.nouvelle === "1" && (
        <Notice tone="success">
          <p className="font-semibold">Votre demande est publiée ! 🎉</p>
          <p className="mt-1">
            Cette page est votre <strong>espace privé</strong> : vous y verrez les propositions reçues et leurs
            coordonnées. <strong>Enregistrez-la dans vos favoris</strong>
            {emailConfigured ? " — le lien vous a aussi été envoyé par email." : " ou copiez son adresse."}
            {" "}Ne la partagez pas : toute personne qui a ce lien peut gérer votre demande.
          </p>
        </Notice>
      )}
      {sp.maj === "1" && <Notice tone="success">Modifications enregistrées.</Notice>}

      <div className="card p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">Gérer ma demande</p>
            <h1 className="mt-1 text-2xl font-bold">{d.titre}</h1>
            <p className="mt-1 text-sm text-stone-500">
              Publiée le {formatDate(d.created_at)} · {paysLabel(d.pays)} · {d.localisation}
            </p>
          </div>
          <StatutBadge statut={d.statut} />
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          <Link href={`/demandes/${d.id}`} className="btn-secondary">Voir la page publique</Link>
          <form action={statutAction} className="flex flex-wrap gap-2">
            {d.statut !== "pourvue" && <button name="statut" value="pourvue" className="btn-primary">✓ Marquer comme pourvue</button>}
            {d.statut !== "fermee" && <button name="statut" value="fermee" className="btn-secondary">Fermer la demande</button>}
            {d.statut !== "ouverte" && <button name="statut" value="ouverte" className="btn-secondary">Rouvrir</button>}
          </form>
        </div>
      </div>

      <section>
        <h2 className="text-xl font-bold">
          Propositions reçues <span className="text-stone-400">({propositions.length})</span>
        </h2>
        {propositions.length === 0 ? (
          <div className="card mt-4 p-8 text-center text-stone-600">
            Aucune proposition pour le moment.{emailConfigured ? " Vous serez prévenu par email." : " Revenez sur cette page un peu plus tard."}
          </div>
        ) : (
          <ul className="mt-4 space-y-4">
            {propositions.map((p) => (
              <li key={p.id} className="card p-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="font-semibold">
                    {p.nom}
                    {p.entreprise && <span className="font-normal text-stone-500"> · {p.entreprise}</span>}
                  </p>
                  <p className="text-xs text-stone-500">{formatDate(p.created_at)}</p>
                </div>
                {p.prix && <p className="mt-2 text-sm font-medium text-brand-700">💰 {p.prix}</p>}
                <p className="mt-2 whitespace-pre-line text-sm text-stone-700">{p.message}</p>
                <div className="mt-4 flex flex-wrap gap-2 border-t border-stone-100 pt-3 text-sm">
                  <a href={`mailto:${p.email}?subject=${encodeURIComponent("Votre proposition : " + d.titre)}`} className="btn-secondary">✉️ {p.email}</a>
                  {p.telephone && (
                    <>
                      <a href={`tel:${p.telephone.replace(/[^+0-9]/g, "")}`} className="btn-secondary">📞 {p.telephone}</a>
                      <a href={`https://wa.me/${p.telephone.replace(/[^0-9]/g, "")}`} target="_blank" rel="noopener noreferrer" className="btn-secondary">💬 WhatsApp</a>
                    </>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <details className="card p-6">
        <summary className="cursor-pointer text-lg font-semibold">✏️ Modifier ma demande</summary>
        <div className="mt-6">
          <DemandeForm action={modifier} initial={initial} submitLabel="Enregistrer les modifications" creation={false} />
        </div>
      </details>

      <details className="card border-red-200 p-6">
        <summary className="cursor-pointer text-lg font-semibold text-red-700">🗑 Supprimer ma demande</summary>
        <form action={supprimer} className="mt-4 space-y-4">
          <p className="text-sm text-stone-600">
            La demande et toutes les propositions reçues seront définitivement effacées. Cette action est irréversible.
          </p>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="confirmer" required className="accent-red-600" /> Je confirme la suppression définitive
          </label>
          <button className="btn bg-red-600 text-white hover:bg-red-700">Supprimer définitivement</button>
        </form>
      </details>
    </div>
  );
}

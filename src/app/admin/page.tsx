import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { adminDelete, adminLogout, adminResolve } from "@/app/actions";
import { isDbConfigured } from "@/lib/db";
import { RAISONS_SIGNALEMENT, paysLabel } from "@/lib/constants";
import {
  adminDernieresDemandes,
  adminDernieresPropositions,
  adminDerniersActeurs,
  listSignalementsOuverts,
} from "@/lib/queries";
import { ADMIN_COOKIE, verifyAdminSession } from "@/lib/security";
import { DbMissing, Notice, StatutBadge, formatDate } from "@/components/ui";

export const metadata: Metadata = { title: "Administration", robots: { index: false, follow: false } };

export default function AdminPage({ searchParams }: PageProps<"/admin">) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Suspense fallback={<div className="card h-96 animate-pulse bg-stone-100" />}>
        <Dashboard searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

function DeleteButton({ type, id }: { type: string; id: number }) {
  return (
    <form action={adminDelete}>
      <input type="hidden" name="type" value={type} />
      <input type="hidden" name="id" value={id} />
      <button className="rounded-md px-2 py-1 text-xs font-semibold text-red-700 hover:bg-red-50">Supprimer</button>
    </form>
  );
}

async function Dashboard({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await connection();
  const store = await cookies();
  if (!verifyAdminSession(store.get(ADMIN_COOKIE)?.value)) redirect("/admin/connexion");
  const sp = await searchParams;
  if (!isDbConfigured) return <DbMissing />;
  const [signalements, demandes, propositions, acteurs] = await Promise.all([
    listSignalementsOuverts(),
    adminDernieresDemandes(),
    adminDernieresPropositions(),
    adminDerniersActeurs(),
  ]);
  const raison = (v: string) => RAISONS_SIGNALEMENT.find((r) => r.value === v)?.label ?? v;

  return (
    <div className="space-y-10">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Administration</h1>
        <form action={adminLogout}><button className="btn-secondary">Se déconnecter</button></form>
      </div>
      {sp.ok === "1" && <Notice tone="success">Contenu supprimé.</Notice>}

      <section>
        <h2 className="text-xl font-bold">Signalements à traiter ({signalements.length})</h2>
        {signalements.length === 0 ? (
          <p className="mt-3 text-sm text-stone-500">Aucun signalement en attente. 👍</p>
        ) : (
          <ul className="mt-4 space-y-3">
            {signalements.map((s) => (
              <li key={s.id} className="card flex flex-wrap items-start justify-between gap-3 p-4">
                <div className="min-w-0 text-sm">
                  <p className="font-semibold">
                    {raison(s.raison)} ·{" "}
                    {s.cible_titre ? (
                      <Link className="text-brand-700 underline" href={s.cible_type === "demande" ? `/demandes/${s.cible_id}` : `/annuaire?q=${encodeURIComponent(s.cible_titre)}`}>
                        {s.cible_type} « {s.cible_titre} »
                      </Link>
                    ) : (
                      <span className="text-stone-400">contenu déjà supprimé</span>
                    )}
                  </p>
                  {s.details && <p className="mt-1 whitespace-pre-line text-stone-600">{s.details}</p>}
                  <p className="mt-1 text-xs text-stone-400">{formatDate(s.created_at)}{s.email && ` · ${s.email}`}</p>
                </div>
                <div className="flex gap-2">
                  {s.cible_titre && <DeleteButton type={s.cible_type} id={s.cible_id} />}
                  <form action={adminResolve}>
                    <input type="hidden" name="id" value={s.id} />
                    <button className="rounded-md px-2 py-1 text-xs font-semibold text-stone-600 hover:bg-stone-100">Ignorer</button>
                  </form>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="text-xl font-bold">Dernières demandes ({demandes.length})</h2>
        <div className="card mt-4 divide-y divide-stone-100">
          {demandes.map((d) => (
            <div key={d.id} className="flex items-center justify-between gap-3 px-4 py-2 text-sm">
              <div className="min-w-0">
                <Link href={`/demandes/${d.id}`} className="font-medium hover:text-brand-700">{d.titre}</Link>
                <p className="truncate text-xs text-stone-500">
                  {d.contact_nom} · {d.email} · {paysLabel(d.pays)} · {formatDate(d.created_at)}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2"><StatutBadge statut={d.statut} /><DeleteButton type="demande" id={d.id} /></div>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-xl font-bold">Dernières propositions ({propositions.length})</h2>
        <div className="card mt-4 divide-y divide-stone-100">
          {propositions.map((p) => (
            <div key={p.id} className="flex items-center justify-between gap-3 px-4 py-2 text-sm">
              <div className="min-w-0">
                <p className="truncate"><strong>{p.nom}</strong> → {p.demande_titre}</p>
                <p className="truncate text-xs text-stone-500">{p.email} · {p.message}</p>
              </div>
              <DeleteButton type="proposition" id={p.id} />
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-xl font-bold">Dernières fiches de l&apos;annuaire ({acteurs.length})</h2>
        <div className="card mt-4 divide-y divide-stone-100">
          {acteurs.map((a) => (
            <div key={a.id} className="flex items-center justify-between gap-3 px-4 py-2 text-sm">
              <div className="min-w-0">
                <p className="font-medium">{a.entreprise}</p>
                <p className="truncate text-xs text-stone-500">{a.nom} · {a.email} · {paysLabel(a.pays)}</p>
              </div>
              <DeleteButton type="acteur" id={a.id} />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

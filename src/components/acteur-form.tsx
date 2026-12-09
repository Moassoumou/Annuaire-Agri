"use client";

import { useActionState } from "react";
import type { FormState } from "@/app/actions";
import { CATEGORIES, PROFILS } from "@/lib/constants";
import { Consent, Field, Honeypot, Notice } from "./ui";
import { PaysOptions } from "./pays-select";

type Action = (state: FormState, formData: FormData) => Promise<FormState>;

export function ActeurForm({
  action: serverAction,
  initial,
  initialCategories,
  submitLabel = "Rejoindre l'annuaire",
  creation = true,
}: {
  action: Action;
  initial?: Record<string, string>;
  initialCategories?: string[];
  submitLabel?: string;
  creation?: boolean;
}) {
  const [state, action, pending] = useActionState<FormState, FormData>(serverAction, {});
  const e = state.errors ?? {};
  const v = (k: string) => (state.values?.[k] as string | undefined) ?? initial?.[k] ?? "";
  const cats = (state.values?.categories as string[] | undefined) ?? initialCategories ?? [];
  return (
    <form key={JSON.stringify(state.values ?? {})} action={action} className="relative space-y-8">
      <Honeypot />
      {state.message && <Notice tone="error">{state.message}</Notice>}
      <section className="card space-y-5 p-6">
        <h2 className="text-lg font-semibold">Votre structure</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Nom de l'exploitation / entreprise" name="entreprise" required errors={e.entreprise}>
            <input id="entreprise" name="entreprise" defaultValue={v("entreprise")} className="input" required autoComplete="organization" />
          </Field>
          <Field label="Profil" name="profil" required errors={e.profil}>
            <select id="profil" name="profil" className="input" required defaultValue={v("profil")}>
              <option value="" disabled>Choisir…</option>
              {PROFILS.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
            </select>
          </Field>
          <Field label="Pays" name="pays" required errors={e.pays}>
            <select id="pays" name="pays" className="input" required defaultValue={v("pays") || "CM"}>
              <PaysOptions />
            </select>
          </Field>
          <Field label="Ville / région" name="localisation" required errors={e.localisation} hint="Ex. : Douala, Littoral">
            <input id="localisation" name="localisation" defaultValue={v("localisation")} className="input" required />
          </Field>
        </div>
        <Field label="Présentation de l'activité" name="description" required errors={e.description}
          hint="Productions, services, capacités, zone d'intervention…">
          <textarea id="description" name="description" defaultValue={v("description")} rows={5} className="input" required minLength={20} maxLength={3000} />
        </Field>
        <fieldset className="space-y-2">
          <legend className="text-sm font-medium text-stone-800">
            Domaines d&apos;activité <span className="text-red-600">*</span>
          </legend>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {CATEGORIES.map((c) => (
              <label key={c.value} className="flex cursor-pointer items-center gap-2 rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm hover:border-brand-200 has-[:checked]:border-brand-500 has-[:checked]:bg-brand-50">
                <input type="checkbox" name="categories" value={c.value} defaultChecked={cats.includes(c.value)} className="accent-brand-600" />
                {c.emoji} {c.label}
              </label>
            ))}
          </div>
          {e.categories?.map((m) => <p key={m} className="text-xs font-medium text-red-600">{m}</p>)}
        </fieldset>
      </section>
      <section className="card space-y-5 p-6">
        <div>
          <h2 className="text-lg font-semibold">Coordonnées</h2>
          <p className="text-sm text-stone-500">
            Votre email et votre téléphone sont communiqués aux visiteurs qui cliquent sur « Afficher les
            coordonnées » (protégé contre les robots). Votre site web est affiché directement.
          </p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Nom du contact" name="nom" required errors={e.nom}>
            <input id="nom" name="nom" defaultValue={v("nom")} className="input" required autoComplete="name" />
          </Field>
          <Field label="Email" name="email" required errors={e.email}>
            <input id="email" name="email" defaultValue={v("email")} type="email" className="input" required autoComplete="email" />
          </Field>
          <Field label="Téléphone / WhatsApp" name="telephone" errors={e.telephone}>
            <input id="telephone" name="telephone" defaultValue={v("telephone")} type="tel" className="input" placeholder="+237 6XX XX XX XX" autoComplete="tel" />
          </Field>
          <Field label="Site web" name="site_web" errors={e.site_web}>
            <input id="site_web" name="site_web" defaultValue={v("site_web")} className="input" placeholder="www.mon-exploitation.cm" />
          </Field>
        </div>
        {creation && <Consent errors={e.consentement} />}
      </section>
      <div className="flex justify-end">
        <button className="btn-primary px-6 py-3 text-base" disabled={pending}>
          {pending ? "Enregistrement…" : submitLabel}
        </button>
      </div>
    </form>
  );
}

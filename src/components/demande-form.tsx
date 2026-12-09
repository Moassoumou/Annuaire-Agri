"use client";

import { useActionState } from "react";
import type { FormState } from "@/app/actions";
import { CATEGORIES, TYPES_DEMANDE } from "@/lib/constants";
import { Consent, Field, Honeypot, Notice } from "./ui";
import { PaysOptions } from "./pays-select";

type Action = (state: FormState, formData: FormData) => Promise<FormState>;

export function DemandeForm({
  action: serverAction,
  initial,
  submitLabel = "Publier ma demande",
  creation = true,
}: {
  action: Action;
  initial?: Record<string, string>;
  submitLabel?: string;
  creation?: boolean;
}) {
  const [state, action, pending] = useActionState<FormState, FormData>(serverAction, {});
  const e = state.errors ?? {};
  const v = (k: string) => (state.values?.[k] as string | undefined) ?? initial?.[k] ?? "";
  return (
    <form key={JSON.stringify(state.values ?? {})} action={action} className="relative space-y-8">
      <Honeypot />
      {state.message && <Notice tone="error">{state.message}</Notice>}

      <section className="card space-y-5 p-6">
        <h2 className="text-lg font-semibold">Votre besoin</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Type de demande" name="type" required errors={e.type}>
            <select id="type" name="type" className="input" required defaultValue={v("type")}>
              <option value="" disabled>Choisir…</option>
              {TYPES_DEMANDE.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
          </Field>
          <Field label="Catégorie" name="categorie" required errors={e.categorie}>
            <select id="categorie" name="categorie" className="input" required defaultValue={v("categorie")}>
              <option value="" disabled>Choisir…</option>
              {CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.emoji} {c.label}</option>)}
            </select>
          </Field>
        </div>
        <Field label="Titre" name="titre" required errors={e.titre} hint="Ex. : Recherche 10 tonnes de fèves de cacao grade 1">
          <input id="titre" name="titre" defaultValue={v("titre")} className="input" required minLength={5} maxLength={120} />
        </Field>
        <Field label="Description détaillée" name="description" required errors={e.description}
          hint="Qualité attendue, conditions de livraison, contraintes… Plus c'est précis, meilleures sont les réponses.">
          <textarea id="description" name="description" defaultValue={v("description")} rows={6} className="input" required minLength={20} maxLength={4000} />
        </Field>
        <div className="grid gap-5 sm:grid-cols-3">
          <Field label="Quantité / volume" name="quantite" errors={e.quantite}>
            <input id="quantite" name="quantite" defaultValue={v("quantite")} className="input" placeholder="Ex. : 10 tonnes" maxLength={200} />
          </Field>
          <Field label="Budget indicatif" name="budget" errors={e.budget}>
            <input id="budget" name="budget" defaultValue={v("budget")} className="input" placeholder="Ex. : 1 500 FCFA/kg" maxLength={200} />
          </Field>
          <Field label="Date limite" name="date_limite" errors={e.date_limite} hint="Après cette date, la demande expire.">
            <input id="date_limite" name="date_limite" defaultValue={v("date_limite")} type="date" className="input" />
          </Field>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Pays" name="pays" required errors={e.pays}>
            <select id="pays" name="pays" className="input" required defaultValue={v("pays") || "CM"}>
              <PaysOptions />
            </select>
          </Field>
          <Field label="Ville / région" name="localisation" required errors={e.localisation} hint="Ex. : Bafoussam, Ouest">
            <input id="localisation" name="localisation" defaultValue={v("localisation")} className="input" required maxLength={120} />
          </Field>
        </div>
      </section>

      <section className="card space-y-5 p-6">
        <div>
          <h2 className="text-lg font-semibold">Vos coordonnées</h2>
          <p className="text-sm text-stone-500">
            Votre email et votre téléphone ne sont jamais affichés publiquement. Vous recevez les propositions
            dans votre espace privé et par email.
          </p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Nom et prénom" name="contact_nom" required errors={e.contact_nom}>
            <input id="contact_nom" name="contact_nom" defaultValue={v("contact_nom")} className="input" required autoComplete="name" />
          </Field>
          <Field label="Exploitation / entreprise" name="entreprise" errors={e.entreprise}>
            <input id="entreprise" name="entreprise" defaultValue={v("entreprise")} className="input" autoComplete="organization" />
          </Field>
          <Field label="Email" name="email" required errors={e.email}>
            <input id="email" name="email" defaultValue={v("email")} type="email" className="input" required autoComplete="email" />
          </Field>
          <Field label="Téléphone / WhatsApp" name="telephone" errors={e.telephone}>
            <input id="telephone" name="telephone" defaultValue={v("telephone")} type="tel" className="input" placeholder="+237 6XX XX XX XX" autoComplete="tel" />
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

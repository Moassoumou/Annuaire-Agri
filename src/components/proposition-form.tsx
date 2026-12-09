"use client";

import { useActionState } from "react";
import { createProposition, type FormState } from "@/app/actions";
import { Consent, Field, Honeypot, Notice } from "./ui";

export function PropositionForm({ demandeId }: { demandeId: number }) {
  const [state, action, pending] = useActionState<FormState, FormData>(
    createProposition.bind(null, demandeId),
    {},
  );
  const e = state.errors ?? {};
  const v = (k: string) => (state.values?.[k] as string | undefined) ?? "";
  if (state.ok) return <Notice tone="success">{state.message}</Notice>;
  return (
    <form key={JSON.stringify(state.values ?? {})} action={action} className="relative space-y-4">
      <Honeypot />
      {state.message && <Notice tone="error">{state.message}</Notice>}
      <Field label="Votre proposition" name="message" required errors={e.message}
        hint="Ce que vous proposez, disponibilité, conditions…">
        <textarea id="message" name="message" defaultValue={v("message")} rows={5} className="input" required minLength={10} maxLength={4000} />
      </Field>
      <Field label="Prix / conditions tarifaires" name="prix" errors={e.prix}>
        <input id="prix" name="prix" defaultValue={v("prix")} className="input" placeholder="Ex. : 1 450 FCFA/kg rendu Douala" maxLength={200} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Nom et prénom" name="nom" required errors={e.nom}>
          <input id="nom" name="nom" defaultValue={v("nom")} className="input" required autoComplete="name" />
        </Field>
        <Field label="Entreprise" name="entreprise" errors={e.entreprise}>
          <input id="entreprise" name="entreprise" defaultValue={v("entreprise")} className="input" autoComplete="organization" />
        </Field>
        <Field label="Email" name="email" required errors={e.email}>
          <input id="email" name="email" defaultValue={v("email")} type="email" className="input" required autoComplete="email" />
        </Field>
        <Field label="Téléphone / WhatsApp" name="telephone" errors={e.telephone}>
          <input id="telephone" name="telephone" defaultValue={v("telephone")} type="tel" className="input" placeholder="+237 6XX XX XX XX" autoComplete="tel" />
        </Field>
      </div>
      <p className="text-xs text-stone-500">Vos coordonnées ne sont transmises qu&apos;à l&apos;auteur de la demande.</p>
      <Consent errors={e.consentement} />
      <button className="btn-primary w-full" disabled={pending}>
        {pending ? "Envoi…" : "Envoyer ma proposition"}
      </button>
    </form>
  );
}

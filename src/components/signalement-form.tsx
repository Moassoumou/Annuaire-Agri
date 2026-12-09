"use client";

import { useActionState } from "react";
import { createSignalement, type FormState } from "@/app/actions";
import { RAISONS_SIGNALEMENT } from "@/lib/constants";
import { Field, Honeypot, Notice } from "./ui";

export function SignalementForm({ type, id }: { type: "demande" | "acteur"; id: number }) {
  const [state, action, pending] = useActionState<FormState, FormData>(createSignalement, {});
  const e = state.errors ?? {};
  if (state.ok) return <Notice tone="success">{state.message}</Notice>;
  return (
    <form action={action} className="relative space-y-4">
      <Honeypot />
      <input type="hidden" name="cible_type" value={type} />
      <input type="hidden" name="cible_id" value={id} />
      {state.message && <Notice tone="error">{state.message}</Notice>}
      <Field label="Motif" name="raison" required errors={e.raison}>
        <select id="raison" name="raison" className="input" required defaultValue="">
          <option value="" disabled>Choisir…</option>
          {RAISONS_SIGNALEMENT.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
        </select>
      </Field>
      <Field label="Précisions" name="details" errors={e.details}>
        <textarea id="details" name="details" rows={4} maxLength={2000} className="input" />
      </Field>
      <Field label="Votre email (facultatif, pour être tenu informé)" name="email" errors={e.email}>
        <input id="email" name="email" type="email" className="input" />
      </Field>
      <button className="btn-primary" disabled={pending}>{pending ? "Envoi…" : "Envoyer le signalement"}</button>
    </form>
  );
}

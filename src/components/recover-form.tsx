"use client";

import { useActionState } from "react";
import { recoverAccess, type FormState } from "@/app/actions";
import { Field, Honeypot, Notice } from "./ui";

export function RecoverForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(recoverAccess, {});
  if (state.ok) return <Notice tone="success">{state.message}</Notice>;
  return (
    <form action={action} className="relative space-y-4">
      <Honeypot />
      {state.message && <Notice tone="error">{state.message}</Notice>}
      <Field label="Adresse email utilisée lors de la publication" name="email" required errors={state.errors?.email}>
        <input id="email" name="email" type="email" required className="input" autoComplete="email" />
      </Field>
      <button className="btn-primary" disabled={pending}>{pending ? "Envoi…" : "Recevoir mes liens d'accès"}</button>
    </form>
  );
}

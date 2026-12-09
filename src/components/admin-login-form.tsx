"use client";

import { useActionState } from "react";
import { adminLogin, type FormState } from "@/app/actions";
import { Field, Notice } from "./ui";

export function AdminLoginForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(adminLogin, {});
  return (
    <form action={action} className="space-y-4">
      {state.message && <Notice tone="error">{state.message}</Notice>}
      <Field label="Mot de passe administrateur" name="password" required>
        <input id="password" name="password" type="password" required className="input" autoComplete="current-password" />
      </Field>
      <button className="btn-primary w-full" disabled={pending}>{pending ? "Connexion…" : "Se connecter"}</button>
    </form>
  );
}

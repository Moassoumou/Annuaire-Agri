import type { ReactNode } from "react";
import { legalComplete } from "@/lib/site";
import { Notice } from "./ui";

export const LEGAL_VERSION = "9 décembre 2026";

export function LegalPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
      <p className="mt-1 text-sm text-stone-500">Dernière mise à jour : {LEGAL_VERSION}</p>
      {!legalComplete && (
        <div className="mt-6">
          <Notice>Les informations légales de l&apos;éditeur sont en cours de finalisation.</Notice>
        </div>
      )}
      <div className="legal mt-8 space-y-4 leading-relaxed text-stone-700">{children}</div>
    </div>
  );
}

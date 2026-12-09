import type { ReactNode } from "react";
import { STATUTS, type Statut } from "@/lib/constants";

export function Field({
  label,
  name,
  hint,
  required,
  errors,
  children,
}: {
  label: string;
  name: string;
  hint?: string;
  required?: boolean;
  errors?: string[];
  children: ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={name} className="block text-sm font-medium text-stone-800">
        {label} {required && <span className="text-red-600">*</span>}
      </label>
      {children}
      {hint && !errors?.length && <p className="text-xs text-stone-500">{hint}</p>}
      {errors?.map((e) => (
        <p key={e} className="text-xs font-medium text-red-600">{e}</p>
      ))}
    </div>
  );
}

/** Invisible field used as a spam trap. */
export function Honeypot() {
  return (
    <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
      <label>
        Ne pas remplir
        <input type="text" name="site_entreprise" tabIndex={-1} autoComplete="off" />
      </label>
    </div>
  );
}

export function StatutBadge({ statut }: { statut: string }) {
  const s = STATUTS[statut as Statut] ?? STATUTS.fermee;
  return <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${s.className}`}>{s.label}</span>;
}

export function Notice({ tone = "info", children }: { tone?: "info" | "success" | "error"; children: ReactNode }) {
  const tones = {
    info: "border-amber-200 bg-amber-50 text-amber-900",
    success: "border-emerald-200 bg-emerald-50 text-emerald-900",
    error: "border-red-200 bg-red-50 text-red-900",
  };
  return <div className={`rounded-lg border px-4 py-3 text-sm ${tones[tone]}`}>{children}</div>;
}

export function DbMissing() {
  return (
    <Notice>
      <strong>Service momentanément indisponible.</strong> La base de données n&apos;est pas encore
      connectée. Merci de réessayer plus tard.
    </Notice>
  );
}

export function SkeletonList({ count = 3 }: { count?: number }) {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="card h-40 animate-pulse bg-stone-100" />
      ))}
    </div>
  );
}

export function formatDate(d: Date | string) {
  return new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", year: "numeric" }).format(
    typeof d === "string" ? new Date(d) : d,
  );
}

export function Consent({ errors }: { errors?: string[] }) {
  return (
    <div className="space-y-1">
      <label className="flex items-start gap-2 text-sm text-stone-700">
        <input type="checkbox" name="consentement" required className="mt-1 accent-brand-600" />
        <span>
          J&apos;accepte les <a href="/cgu" target="_blank" className="font-medium text-brand-700 underline">conditions
          d&apos;utilisation</a> et la <a href="/confidentialite" target="_blank" className="font-medium text-brand-700 underline">politique
          de confidentialité</a>. Je certifie agir dans un cadre professionnel.
        </span>
      </label>
      {errors?.map((e) => <p key={e} className="text-xs font-medium text-red-600">{e}</p>)}
    </div>
  );
}

import type { Metadata } from "next";
import { RecoverForm } from "@/components/recover-form";

export const metadata: Metadata = { title: "Retrouver mes accès", robots: { index: false } };

export default function AccesPage() {
  return (
    <div className="mx-auto max-w-xl px-4 py-12">
      <h1 className="text-3xl font-bold tracking-tight">Retrouver mes accès</h1>
      <p className="mt-2 text-stone-600">
        Vous avez perdu le lien privé de votre demande ou de votre fiche ? Indiquez l&apos;adresse email
        utilisée : nous vous enverrons de nouveaux liens d&apos;accès.
      </p>
      <div className="card mt-8 p-6"><RecoverForm /></div>
    </div>
  );
}

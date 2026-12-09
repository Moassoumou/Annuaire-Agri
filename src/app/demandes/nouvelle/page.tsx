import type { Metadata } from "next";
import { createDemande } from "@/app/actions";
import { DemandeForm } from "@/components/demande-form";

export const metadata: Metadata = { title: "Publier un besoin" };

export default function NouvelleDemandePage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-bold tracking-tight">Publier un besoin</h1>
      <p className="mt-2 text-stone-600">
        Décrivez ce que vous recherchez. Votre demande sera visible par tous les professionnels de la
        plateforme, qui pourront vous faire une proposition. Aucune inscription n&apos;est nécessaire.
      </p>
      <div className="mt-8">
        <DemandeForm action={createDemande} />
      </div>
    </div>
  );
}

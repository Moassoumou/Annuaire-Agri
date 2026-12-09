import type { Metadata } from "next";
import { createActeur } from "@/app/actions";
import { ActeurForm } from "@/components/acteur-form";

export const metadata: Metadata = { title: "Rejoindre l'annuaire" };

export default function InscriptionPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-bold tracking-tight">Rejoindre l&apos;annuaire</h1>
      <p className="mt-2 text-stone-600">
        Présentez votre structure pour être trouvé par les professionnels agricoles qui recherchent vos
        produits ou services.
      </p>
      <div className="mt-8"><ActeurForm action={createActeur} /></div>
    </div>
  );
}

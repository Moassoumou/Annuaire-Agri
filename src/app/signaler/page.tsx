import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { SignalementForm } from "@/components/signalement-form";

export const metadata: Metadata = { title: "Signaler un contenu", robots: { index: false } };

export default function SignalerPage({ searchParams }: PageProps<"/signaler">) {
  return (
    <div className="mx-auto max-w-xl px-4 py-12">
      <h1 className="text-3xl font-bold tracking-tight">Signaler un contenu</h1>
      <p className="mt-2 text-stone-600">
        Arnaque, contenu illicite, fausses informations… Votre signalement est examiné par notre équipe de
        modération, qui peut retirer le contenu.
      </p>
      <div className="card mt-8 p-6">
        <Suspense>
          <Form searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}

async function Form({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const type = sp.type === "demande" || sp.type === "acteur" ? sp.type : null;
  const id = Number(sp.id);
  if (!type || !Number.isInteger(id) || id <= 0) notFound();
  return <SignalementForm type={type} id={id} />;
}

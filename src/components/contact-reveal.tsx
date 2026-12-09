"use client";

import { useState, useTransition } from "react";
import { revealContact } from "@/app/actions";

export function ContactReveal({ acteurId }: { acteurId: number }) {
  const [data, setData] = useState<Awaited<ReturnType<typeof revealContact>> | null>(null);
  const [pending, start] = useTransition();
  if (data?.email) {
    return (
      <div className="space-y-1">
        <a href={`mailto:${data.email}`} className="block truncate text-brand-700 hover:underline">✉️ {data.email}</a>
        {data.telephone && (
          <>
            <a href={`tel:${data.telephone.replace(/[^+0-9]/g, "")}`} className="block text-brand-700 hover:underline">📞 {data.telephone}</a>
            <a href={`https://wa.me/${data.telephone.replace(/[^0-9]/g, "")}`} target="_blank" rel="noopener noreferrer" className="block text-brand-700 hover:underline">💬 WhatsApp</a>
          </>
        )}
      </div>
    );
  }
  return (
    <div>
      <button
        type="button"
        className="btn-secondary w-full"
        disabled={pending}
        onClick={() => start(async () => setData(await revealContact(acteurId)))}
      >
        {pending ? "…" : "Afficher les coordonnées"}
      </button>
      {data?.error && <p className="mt-1 text-xs text-red-600">{data.error}</p>}
    </div>
  );
}

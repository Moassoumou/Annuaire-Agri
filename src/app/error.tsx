"use client";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <p className="text-5xl">🌧️</p>
      <h1 className="mt-4 text-2xl font-bold">Une erreur est survenue</h1>
      <p className="mt-2 text-stone-600">Le service rencontre un problème momentané. Merci de réessayer.</p>
      <button onClick={reset} className="btn-primary mt-6">Réessayer</button>
    </div>
  );
}

import type { Metadata } from "next";
import { AdminLoginForm } from "@/components/admin-login-form";
import { Notice } from "@/components/ui";
import { adminConfigured } from "@/lib/security";

export const metadata: Metadata = { title: "Administration", robots: { index: false, follow: false } };

export default function AdminConnexionPage() {
  return (
    <div className="mx-auto max-w-sm px-4 py-16">
      <h1 className="text-2xl font-bold">Administration</h1>
      <div className="card mt-6 p-6">
        {adminConfigured() ? (
          <AdminLoginForm />
        ) : (
          <Notice>
            L&apos;administration est désactivée : définissez la variable d&apos;environnement
            <code> ADMIN_PASSWORD</code> (12 caractères minimum) puis redéployez.
          </Notice>
        )}
      </div>
    </div>
  );
}

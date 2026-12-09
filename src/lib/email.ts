import "server-only";
import { SITE } from "./site";

/**
 * Envoi d'emails transactionnels via l'API Resend (https://resend.com).
 * Nécessite RESEND_API_KEY et EMAIL_FROM. Sans configuration, rien n'est envoyé.
 */
export const emailConfigured = Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);

export function escapeHtml(s: string) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

type Mail = { to: string; subject: string; paragraphs: string[]; link?: { href: string; label: string } };

export async function sendEmail({ to, subject, paragraphs, link }: Mail): Promise<boolean> {
  if (!emailConfigured) return false;
  const cleanSubject = subject.replace(/[\r\n]+/g, " ").slice(0, 180);
  const html = `<!doctype html><html lang="fr"><body style="font-family:Arial,sans-serif;color:#1c1917;max-width:560px;margin:auto;padding:24px">
<p style="font-size:18px;font-weight:bold;color:#2f5826">🌾 ${SITE.name}</p>
${paragraphs.map((p) => `<p style="line-height:1.5">${escapeHtml(p)}</p>`).join("\n")}
${link ? `<p><a href="${escapeHtml(link.href)}" style="display:inline-block;background:#3d7030;color:#fff;padding:12px 18px;border-radius:8px;text-decoration:none;font-weight:bold">${escapeHtml(link.label)}</a></p><p style="font-size:12px;color:#78716c">Ou copiez ce lien : ${escapeHtml(link.href)}</p>` : ""}
<hr style="border:none;border-top:1px solid #e7e5e4;margin:24px 0"><p style="font-size:12px;color:#78716c">Cet email vous a été envoyé suite à une action sur ${escapeHtml(SITE.url)}. Ne transférez pas les liens privés qu'il contient.</p>
</body></html>`;
  const text = [...paragraphs, link ? `${link.label} : ${link.href}` : ""].join("\n\n");
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ from: process.env.EMAIL_FROM, to: [to], subject: cleanSubject, html, text }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) console.error("Envoi email échoué", res.status, await res.text().catch(() => ""));
    return res.ok;
  } catch (err) {
    console.error("Envoi email échoué", err);
    return false;
  }
}

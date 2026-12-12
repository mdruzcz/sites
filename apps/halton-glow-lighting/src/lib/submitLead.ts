/** Posts a lead to the site's existing /api/contact route (→ forms worker → halton_glow_quote_requests). */
export async function submitLead(fd: FormData): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    const res = await fetch("/api/contact", { method: "POST", body: fd });
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    if (!res.ok) return { ok: false, error: data.error || "Something went wrong. Please call us directly." };
    return { ok: true };
  } catch {
    return { ok: false, error: "Network error. Please try again or call us directly." };
  }
}

export const LEAD_SUBMITTED_KEY = "hg_lead_submitted_at";

export function rememberLeadSubmitted() {
  try {
    localStorage.setItem(LEAD_SUBMITTED_KEY, String(Date.now()));
  } catch {
    /* private mode */
  }
}

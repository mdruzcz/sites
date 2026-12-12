/* Tiny localStorage memory so we stop pitching people who already sent a lead. */

const LEAD_KEY = "cl_lead_sent";

export function markLeadSent() {
  try {
    localStorage.setItem(LEAD_KEY, String(Date.now()));
  } catch {
    /* storage blocked */
  }
}

export function hasSentLead(days = 30): boolean {
  try {
    const raw = localStorage.getItem(LEAD_KEY);
    return raw ? Date.now() - Number(raw) < days * 86400000 : false;
  } catch {
    return false;
  }
}

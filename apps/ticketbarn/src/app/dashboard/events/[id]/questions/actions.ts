"use server";
import { revalidatePath } from "next/cache";
import { q } from "@/lib/db";
import { actionEvent } from "@/lib/organizer";
import { randomCode } from "@/lib/util";
import type { ActionState } from "@/components/dashboard/action-form";
import type { Question } from "@/lib/types";

const NOT_YOURS: ActionState = { error: "Please sign in again. We could not find that event on your account." };
const MAX_QUESTIONS = 8;
const TYPES = ["text", "select", "checkbox"] as const;

export async function saveQuestionsAction(_p: ActionState, fd: FormData): Promise<ActionState> {
  const event = await actionEvent(String(fd.get("event_id") ?? ""));
  if (!event) return NOT_YOURS;
  let raw: unknown;
  try { raw = JSON.parse(String(fd.get("questions") ?? "[]")); } catch { return { error: "Something went wrong reading your questions. Refresh the page and try again." }; }
  if (!Array.isArray(raw)) return { error: "Something went wrong reading your questions. Refresh the page and try again." };
  if (raw.length > MAX_QUESTIONS) return { error: `You can ask up to ${MAX_QUESTIONS} questions.` };

  const out: Question[] = [];
  const used = new Set<string>();
  for (let i = 0; i < raw.length; i++) {
    const r = (raw[i] ?? {}) as Record<string, unknown>;
    const n = i + 1;
    const label = String(r.label ?? "").trim().replace(/\s+/g, " ").slice(0, 120);
    if (!label) return { error: `Question ${n} needs its wording.` };
    const type = TYPES.find((t) => t === r.type);
    if (!type) return { error: `Question ${n} needs a type.` };
    let options: string[] = [];
    if (type === "select") {
      const lines = Array.isArray(r.options) ? r.options : String(r.options ?? "").split("\n");
      options = [...new Set(lines.map((o) => String(o).trim().slice(0, 80)).filter(Boolean))].slice(0, 20);
      if (options.length < 2) return { error: `Question ${n} needs at least two choices, one per line.` };
    }
    // An id is kept forever once a question has it, so answers already collected stay matched to it.
    let id = String(r.id ?? "");
    if (!/^[A-Z0-9]{6}$/.test(id) || used.has(id)) id = randomCode(6);
    while (used.has(id)) id = randomCode(6);
    used.add(id);
    out.push({ id, label, type, required: r.required === true, options });
  }
  await q("update ticketbarn_events set questions = $2::jsonb where id = $1", [event.id, JSON.stringify(out)]);
  revalidatePath(`/dashboard/events/${event.id}`, "layout");
  return { ok: out.length ? `Saved. Buyers will be asked ${out.length} question${out.length === 1 ? "" : "s"} at checkout.` : "Saved. Buyers will not be asked any extra questions." };
}

export async function saveWaiverAction(_p: ActionState, fd: FormData): Promise<ActionState> {
  const event = await actionEvent(String(fd.get("event_id") ?? ""));
  if (!event) return NOT_YOURS;
  const text = String(fd.get("waiver_text") ?? "").replace(/\r\n/g, "\n").trim();
  if (text.length > 6000) return { error: "Keep the waiver under 6,000 characters. Link to the full version from your event page if you need more." };
  await q("update ticketbarn_events set waiver_text = $2 where id = $1", [event.id, text]);
  revalidatePath(`/dashboard/events/${event.id}`, "layout");
  return { ok: text ? "Saved. Buyers must agree to this before they pay." : "Saved. There is no waiver on this event." };
}

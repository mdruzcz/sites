import type { Metadata } from "next";
import { ownedEvent } from "@/lib/organizer";
import { isTicked, paidAnswers } from "@/lib/comms";
import { fmtDateTime } from "@/lib/util";
import { ActionForm } from "@/components/dashboard/action-form";
import { QuestionsEditor } from "@/components/dashboard/questions-editor";
import type { Question } from "@/lib/types";
import { saveQuestionsAction, saveWaiverAction } from "./actions";

export const metadata: Metadata = { title: "Checkout questions", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function QuestionsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { event } = await ownedEvent(id);
  const questions: Question[] = Array.isArray(event.questions) ? event.questions : [];
  const rows = await paidAnswers(event.id);
  const tz = event.timezone;

  return (
    <div className="grid max-w-3xl gap-6">
      <section className="card p-5">
        <h2 className="text-lg font-bold">Questions at checkout</h2>
        <p className="mb-4 mt-1 text-sm text-muted">Asked once per order, right before payment. Keep it short: every extra question costs you a few sales. Up to 8.</p>
        <QuestionsEditor action={saveQuestionsAction} eventId={event.id} initial={questions.map((x) => ({ id: x.id, label: x.label, type: x.type, required: !!x.required, options: x.options ?? [] }))} />
      </section>

      <section className="card p-5">
        <h2 className="mb-4 text-lg font-bold">Waiver</h2>
        <ActionForm action={saveWaiverAction} submit="Save waiver">
          <input type="hidden" name="event_id" value={event.id} />
          <div>
            <label className="label" htmlFor="waiver_text">Waiver wording</label>
            <textarea className="field min-h-[180px]" id="waiver_text" name="waiver_text" maxLength={6000} defaultValue={event.waiver_text ?? ""} />
            <p className="mt-1 text-xs text-muted">Buyers must tick a box agreeing to this before paying. Leave empty for none. Ticketbarn records that they agreed, but the wording is yours, so have your insurer or lawyer look it over.</p>
          </div>
        </ActionForm>
      </section>

      <section>
        <h2 className="text-lg font-bold">Answers so far</h2>
        {questions.length === 0 ? (
          <p className="mt-2 text-muted">Add a question above and the answers will be counted here.</p>
        ) : rows.length === 0 ? (
          <p className="mt-2 text-muted">No paid orders have answered yet. Every answer is also on the order itself and in the attendee spreadsheet.</p>
        ) : (
          <div className="mt-3 grid gap-3">
            <p className="text-sm text-muted">From {rows.length} paid order{rows.length === 1 ? "" : "s"}. Every answer is also on the order itself and in the attendee spreadsheet.</p>
            {questions.map((qn) => {
              const given = rows.filter((r) => qn.id in r.answers);
              if (qn.type === "text") {
                const texts = given.map((r) => ({ text: String(r.answers[qn.id] ?? "").trim(), at: r.paid_at })).filter((a) => a.text);
                return (
                  <div key={qn.id} className="card p-4">
                    <h3 className="font-bold">{qn.label}</h3>
                    <p className="text-sm text-muted">{texts.length} answer{texts.length === 1 ? "" : "s"}{texts.length > 20 ? ", showing the latest 20" : ""}</p>
                    {texts.length > 0 && (
                      <ul className="mt-2">
                        {texts.slice(0, 20).map((a, i) => (
                          <li key={i} className="border-t border-line py-2 text-sm">
                            <span className="break-words">{a.text}</span>
                            {a.at && <span className="block text-xs text-muted">{fmtDateTime(a.at, tz)}</span>}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              }
              let counts: [string, number][];
              if (qn.type === "checkbox") {
                const yes = given.filter((r) => isTicked(r.answers[qn.id])).length;
                counts = [["Ticked", yes], ["Not ticked", given.length - yes]];
              } else {
                const tally = new Map<string, number>((qn.options ?? []).map((o) => [o, 0]));
                let blank = 0;
                for (const r of given) {
                  const v = String(r.answers[qn.id] ?? "").trim();
                  if (!v) blank++;
                  else tally.set(v, (tally.get(v) ?? 0) + 1);
                }
                counts = [...tally.entries()];
                if (blank) counts.push(["No answer", blank]);
              }
              const most = Math.max(1, ...counts.map(([, n]) => n));
              return (
                <div key={qn.id} className="card p-4">
                  <h3 className="font-bold">{qn.label}</h3>
                  <ul className="mt-2 grid gap-2">
                    {counts.map(([label, n]) => (
                      <li key={label} className="text-sm">
                        <div className="flex justify-between gap-3"><span className="break-words">{label}</span><span className="font-bold">{n}</span></div>
                        <div className="mt-1 h-2 rounded-full bg-page" aria-hidden="true"><div className="h-2 rounded-full bg-accent" style={{ width: `${Math.round((n / most) * 100)}%` }} /></div>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

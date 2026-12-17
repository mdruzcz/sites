"use client";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { dayKey, fmtDateTime, fmtTime } from "@/lib/util";

/**
 * The gate scanner, used by the event's scanning link (/scan/[token]) and by signed-in team members
 * (/staff/events/[id]/scan). Both talk to the same API contract; only `endpoint` and `auth` differ.
 *
 * Offline: the phone keeps today's ticket list (today's times plus every season pass) in localStorage
 * and refreshes it every minute while it has signal. Without signal it checks tickets against that list
 * with the same rules as the server, admits them, and keeps a queue that survives a reload. The queue is
 * sent when the signal comes back; anything the server says was already used shows as a conflict.
 */

export interface ScannerStats { checkedToday: number; expected: number; expectedIn: number; sessions: { id: string; starts_at: string; label: string }[] }
interface ScanTicket { code: string; type: string; admits: number; kind: string; buyer: string; ref: string; sessionAt: string | null; lastAt: string | null; count: number }
type Outcome = "ok" | "already" | "wrong_day" | "void" | "not_found" | "error";
interface Result { result: Outcome; message: string; ticket?: ScanTicket; code: string; offline?: boolean }
interface Found { code: string; type: string; admits: number; kind: string; buyer: string; ref: string; session_at: string | null; checkin_count: number; last_checkin_at: string | null }
interface ManifestTicket { code: string; type: string; admits: number; kind: string; buyer: string; ref: string; sessionId: string | null; sessionAt: string | null; status: "valid" | "void"; count: number; lastAt: string | null }
interface QueueItem { code: string; at: string; force: boolean }
interface Conflict { code: string; result: string; message: string; label: string }
type Cam = "idle" | "starting" | "on" | "denied" | "unsupported";
interface Detector { detect(src: HTMLVideoElement): Promise<{ rawValue: string }[]> }

const TONE: Record<Outcome, { bg: string; head: string }> = {
  ok: { bg: "bg-[#1f7a4d]", head: "" },
  already: { bg: "bg-[#b26a00]", head: "Already used" },
  wrong_day: { bg: "bg-[#b26a00]", head: "Wrong day" },
  void: { bg: "bg-[#a3271c]", head: "Do not admit" },
  not_found: { bg: "bg-[#a3271c]", head: "Not found" },
  error: { bg: "bg-[#a3271c]", head: "Could not check" },
};

const MANIFEST_EVERY = 60000;
const FLUSH_EVERY = 15000;
const MAX_BATCH = 500;

function normalise(raw: string): string {
  return raw.trim().toUpperCase().split("/").pop()!.split("?")[0].split("#")[0].slice(0, 64);
}
function plural(n: number, one: string, many = one + "s"): string {
  return `${n} ${n === 1 ? one : many}`;
}
function asTicket(t: ManifestTicket): ScanTicket {
  return { code: t.code, type: t.type, admits: t.admits, kind: t.kind, buyer: t.buyer, ref: t.ref, sessionAt: t.sessionAt, lastAt: t.lastAt, count: t.count };
}

/** The server's check-in rules, run against the phone's list. */
function localCheck(t: ManifestTicket | undefined, code: string, force: boolean, tz: string, now: Date): Result {
  if (!t) {
    if (force) return { result: "ok", message: "Admit", code, offline: true };
    return { result: "not_found", message: "Not on this phone's list for today. It may be for another day, or bought in the last minute.", code, offline: true };
  }
  const ticket = asTicket(t);
  if (t.status !== "valid") return { result: "void", message: "This ticket is not valid.", ticket, code, offline: true };
  const today = dayKey(now, tz);
  if (!force) {
    if (t.kind === "pass") {
      if (t.lastAt && dayKey(t.lastAt, tz) === today) return { result: "already", message: "This pass was already scanned today.", ticket, code, offline: true };
    } else if (t.count > 0) {
      return { result: "already", message: "This ticket has already been used.", ticket, code, offline: true };
    } else if (t.sessionAt && dayKey(t.sessionAt, tz) !== today) {
      return { result: "wrong_day", message: "This ticket is for a different day.", ticket, code, offline: true };
    }
  }
  return { result: "ok", message: t.admits > 1 ? `Admit ${t.admits}` : "Admit one", ticket: { ...ticket, count: t.count + 1, lastAt: now.toISOString() }, code, offline: true };
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
function writeJson(key: string, value: unknown): void {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage full or blocked: the list still works in memory */ }
}

export function Scanner({ endpoint, auth, title, timezone, initial, backHref, staffName }: {
  endpoint: string; auth: Record<string, string>; title: string; timezone: string; initial: ScannerStats; backHref?: string; staffName?: string;
}) {
  const authJson = JSON.stringify(auth);
  const authObj = useMemo(() => JSON.parse(authJson) as Record<string, string>, [authJson]);
  const storeKey = useMemo(() => `tb-scan:${endpoint}:${Object.values(authObj).join(":")}`, [endpoint, authObj]);

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const busyRef = useRef(false);
  const lastRef = useRef({ code: "", at: 0 });
  const sessionRef = useRef("");
  const manifestRef = useRef<Map<string, ManifestTicket>>(new Map());
  const queueRef = useRef<QueueItem[]>([]);
  const flushingRef = useRef(false);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [cam, setCam] = useState<Cam>("idle");
  const [result, setResult] = useState<Result | null>(null);
  const [busy, setBusy] = useState(false);
  const [stats, setStats] = useState<ScannerStats>(initial);
  const [session, setSession] = useState("");
  const [manual, setManual] = useState("");
  const [search, setSearch] = useState("");
  const [found, setFound] = useState<Found[] | null>(null);
  const [searching, setSearching] = useState(false);
  const [online, setOnline] = useState(true);
  const [reachable, setReachable] = useState(true);
  const [queued, setQueued] = useState(0);
  const [list, setList] = useState<{ count: number; at: string | null }>({ count: 0, at: null });
  const [conflicts, setConflicts] = useState<Conflict[]>([]);
  const [syncProblem, setSyncProblem] = useState("");
  const offline = !online || !reachable;

  const post = useCallback(async (body: Record<string, unknown>) => {
    const signal = typeof AbortSignal !== "undefined" && "timeout" in AbortSignal ? AbortSignal.timeout(8000) : undefined;
    return fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...authObj, ...body, session: sessionRef.current || null }), signal });
  }, [endpoint, authObj]);
  const getUrl = useCallback((extra: Record<string, string>) => `${endpoint}?${new URLSearchParams({ ...authObj, ...extra }).toString()}`, [endpoint, authObj]);

  // ---- local storage: the list, the queue and the conflicts survive a reload
  const saveManifestSoon = useCallback((generatedAt: string | null) => {
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => writeJson(`${storeKey}:manifest`, { generatedAt, tickets: [...manifestRef.current.values()] }), 1500);
  }, [storeKey]);
  const setQueue = useCallback((next: QueueItem[]) => {
    queueRef.current = next;
    writeJson(`${storeKey}:queue`, next);
    setQueued(next.length);
  }, [storeKey]);
  const markUsed = useCallback((code: string, at: string) => {
    const t = manifestRef.current.get(code);
    if (t) manifestRef.current.set(code, { ...t, count: t.count + 1, lastAt: at });
  }, []);
  const addConflicts = useCallback((items: Conflict[]) => {
    if (!items.length) return;
    setConflicts((prev) => {
      const next = [...prev, ...items].slice(-100);
      writeJson(`${storeKey}:conflicts`, next);
      return next;
    });
  }, [storeKey]);

  const loadManifest = useCallback(async () => {
    try {
      const res = await fetch(getUrl({ manifest: "1" }), { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as { generatedAt: string; tickets: ManifestTicket[] };
      const map = new Map<string, ManifestTicket>();
      for (const t of data.tickets ?? []) map.set(t.code, t);
      manifestRef.current = map;
      // Scans still waiting to sync are not on the server yet: keep them marked as used here.
      for (const q of queueRef.current) markUsed(normalise(q.code), q.at);
      setList({ count: map.size, at: data.generatedAt });
      setReachable(true);
      saveManifestSoon(data.generatedAt);
    } catch { /* keep the list we have */ }
  }, [getUrl, markUsed, saveManifestSoon]);

  const flush = useCallback(async () => {
    if (flushingRef.current || !queueRef.current.length || !navigator.onLine) return;
    flushingRef.current = true;
    const batch = queueRef.current.slice(0, MAX_BATCH);
    try {
      const res = await post({ sync: batch });
      const data = await res.json().catch(() => ({}));
      if (res.ok && Array.isArray(data.results)) {
        setQueue(queueRef.current.slice(batch.length));
        if (data.stats) setStats(data.stats);
        setReachable(true);
        setSyncProblem("");
        addConflicts((data.results as { code: string; result: string; message: string }[]).filter((r) => r.result !== "ok").map((r) => {
          const t = manifestRef.current.get(r.code);
          return { code: r.code, result: r.result, message: r.message, label: t ? `${t.buyer || "Guest"}, ${t.type}` : r.code };
        }));
      } else if (res.status === 400) {
        // A batch the server cannot read would block the queue for good: set it aside as conflicts.
        setQueue(queueRef.current.slice(batch.length));
        addConflicts(batch.map((b) => ({ code: normalise(b.code), result: "error", message: "This saved scan could not be sent.", label: normalise(b.code) })));
      } else if (res.status === 401 || res.status === 404) {
        setSyncProblem(data.error || "These scans cannot be sent from here. Sign in again or ask the organizer.");
      }
    } catch {
      setReachable(false);
    }
    flushingRef.current = false;
  }, [post, setQueue, addConflicts]);

  // Open: restore what this phone saved, then refresh from the server.
  useEffect(() => {
    const saved = readJson<{ generatedAt: string | null; tickets: ManifestTicket[] }>(`${storeKey}:manifest`, { generatedAt: null, tickets: [] });
    const map = new Map<string, ManifestTicket>();
    for (const t of saved.tickets ?? []) map.set(t.code, t);
    manifestRef.current = map;
    const q = readJson<QueueItem[]>(`${storeKey}:queue`, []);
    queueRef.current = Array.isArray(q) ? q : [];
    for (const item of queueRef.current) markUsed(normalise(item.code), item.at);
    // Restoring saved state once on open; these land after the first paint on purpose.
    setQueued(queueRef.current.length);
    setList({ count: map.size, at: saved.generatedAt });
    setConflicts(readJson<Conflict[]>(`${storeKey}:conflicts`, []));
    setOnline(navigator.onLine);
    void loadManifest().then(() => flush());
    const up = () => { setOnline(true); setReachable(true); void flush(); void loadManifest(); };
    const down = () => setOnline(false);
    window.addEventListener("online", up);
    window.addEventListener("offline", down);
    const m = setInterval(() => { if (navigator.onLine) void loadManifest(); }, MANIFEST_EVERY);
    const f = setInterval(() => void flush(), FLUSH_EVERY);
    return () => { window.removeEventListener("online", up); window.removeEventListener("offline", down); clearInterval(m); clearInterval(f); };
  }, [storeKey, loadManifest, flush, markUsed]);

  // ---- scanning
  const checkOffline = useCallback((code: string, force: boolean): Result => {
    const now = new Date();
    const r = localCheck(manifestRef.current.get(code), code, force, timezone, now);
    if (r.result === "ok") {
      const at = now.toISOString();
      markUsed(code, at);
      setQueue([...queueRef.current, { code, at, force }]);
      setStats((s) => ({ ...s, checkedToday: s.checkedToday + 1 }));
      saveManifestSoon(null);
    }
    return r;
  }, [timezone, markUsed, setQueue, saveManifestSoon]);

  const submit = useCallback(async (raw: string, force = false) => {
    if (busyRef.current) return;
    const code = normalise(raw);
    if (!code) return;
    busyRef.current = true;
    setBusy(true);
    let r: Result;
    if (!navigator.onLine) {
      r = checkOffline(code, force);
    } else {
      try {
        const res = await post({ code, force });
        if (res.status >= 500) throw new Error("server");
        const data = await res.json();
        if (!res.ok || !data.result) r = { result: "error", message: data.error || "Something went wrong. Try again.", code };
        else {
          r = { result: data.result, message: data.message, ticket: data.ticket, code };
          if (data.stats) setStats(data.stats);
          if (data.result === "ok") markUsed(data.ticket?.code ?? code, new Date().toISOString());
          setReachable(true);
          if (queueRef.current.length) void flush();
        }
      } catch {
        setReachable(false);
        r = checkOffline(code, force);
      }
    }
    setResult(r);
    try { navigator.vibrate?.(r.result === "ok" ? 80 : [120, 80, 120]); } catch { /* not supported */ }
    if (r.result === "ok") setFound((f) => f?.map((t) => (t.code === (r.ticket?.code ?? r.code) ? { ...t, checkin_count: t.checkin_count + 1 } : t)) ?? null);
    busyRef.current = false;
    setBusy(false);
  }, [post, checkOffline, markUsed, flush]);

  const onCode = useCallback((text: string) => {
    const now = Date.now();
    if (text === lastRef.current.code && now - lastRef.current.at < 3000) { lastRef.current.at = now; return; }
    lastRef.current = { code: text, at: now };
    void submit(text);
  }, [submit]);

  const startCamera = useCallback(async () => {
    if (!navigator.mediaDevices?.getUserMedia) { setCam("unsupported"); return; }
    setCam("starting");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } }, audio: false });
      streamRef.current = stream;
      const v = videoRef.current;
      if (v) { v.srcObject = stream; await v.play().catch(() => {}); }
      setCam("on");
    } catch {
      setCam("denied");
    }
  }, []);

  useEffect(() => {
    // Ask for the camera once when the scanner opens; state updates land after the permission prompt.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void startCamera();
    return () => streamRef.current?.getTracks().forEach((t) => t.stop());
  }, [startCamera]);

  // Read frames: the browser's built-in detector when it exists, jsQR on a canvas otherwise.
  useEffect(() => {
    if (cam !== "on") return;
    let stopped = false;
    let timer: ReturnType<typeof setTimeout>;
    let detector: Detector | null = null;
    const BD = (window as unknown as { BarcodeDetector?: new (o: { formats: string[] }) => Detector }).BarcodeDetector;
    if (BD) { try { detector = new BD({ formats: ["qr_code"] }); } catch { detector = null; } }
    let jsqr: typeof import("jsqr").default | null = null;
    const canvas = document.createElement("canvas");
    const tick = async () => {
      if (stopped) return;
      const v = videoRef.current;
      if (v && v.readyState >= 2 && v.videoWidth && !busyRef.current) {
        let text: string | null = null;
        try {
          if (detector) text = (await detector.detect(v))[0]?.rawValue ?? null;
          else {
            if (!jsqr) jsqr = (await import("jsqr")).default;
            const scale = Math.min(1, 640 / v.videoWidth);
            canvas.width = Math.round(v.videoWidth * scale);
            canvas.height = Math.round(v.videoHeight * scale);
            const ctx = canvas.getContext("2d", { willReadFrequently: true });
            if (ctx) {
              ctx.drawImage(v, 0, 0, canvas.width, canvas.height);
              const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
              text = jsqr(img.data, img.width, img.height, { inversionAttempts: "dontInvert" })?.data || null;
            }
          }
        } catch {
          detector = null; // fall back to jsQR on the next frame
        }
        if (text && !stopped) onCode(text);
      }
      timer = setTimeout(tick, 200);
    };
    void tick();
    return () => { stopped = true; clearTimeout(timer); };
  }, [cam, onCode]);

  const refreshStats = useCallback(async (sid: string) => {
    if (!navigator.onLine) return;
    try {
      const res = await fetch(getUrl(sid ? { session: sid } : {}), { cache: "no-store" });
      const data = await res.json();
      if (data.stats) { setStats(data.stats); setReachable(true); }
    } catch { /* keep the last numbers */ }
  }, [getUrl]);

  useEffect(() => {
    const t = setInterval(() => void refreshStats(sessionRef.current), 30000);
    return () => clearInterval(t);
  }, [refreshStats]);

  const searchLocal = (s: string): Found[] => {
    const needle = s.toLowerCase();
    return [...manifestRef.current.values()]
      .filter((t) => t.status === "valid" && (t.buyer.toLowerCase().includes(needle) || t.ref.toLowerCase().includes(needle)))
      .slice(0, 40)
      .map((t) => ({ code: t.code, type: t.type, admits: t.admits, kind: t.kind, buyer: t.buyer, ref: t.ref, session_at: t.sessionAt, checkin_count: t.count, last_checkin_at: t.lastAt }));
  };

  const runSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const s = search.trim();
    if (s.length < 2) return;
    setSearching(true);
    if (!navigator.onLine) setFound(searchLocal(s));
    else {
      try {
        const res = await fetch(getUrl({ q: s }), { cache: "no-store" });
        const data = await res.json();
        setFound(res.ok ? data.tickets ?? [] : searchLocal(s));
      } catch {
        setFound(searchLocal(s));
      }
    }
    setSearching(false);
  };

  const dismissConflicts = () => {
    setConflicts([]);
    writeJson(`${storeKey}:conflicts`, []);
  };

  const tone = result ? TONE[result.result] : null;
  const tk = result?.ticket;
  const canForce = result && (result.result === "already" || result.result === "wrong_day" || (result.result === "not_found" && result.offline));
  const alreadyConflicts = conflicts.filter((c) => c.result === "already").length;
  const otherConflicts = conflicts.length - alreadyConflicts;
  const input = "block w-full min-h-[52px] rounded-xl border-2 border-white/20 bg-white px-4 text-lg text-ink";
  const btn = "inline-flex min-h-[52px] items-center justify-center rounded-xl bg-gold px-5 text-lg font-extrabold text-ink disabled:opacity-60";

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-ink text-white">
      <div className="mx-auto flex min-h-full max-w-xl flex-col gap-4 p-4">
        {(backHref || staffName) && (
          <div className="flex items-center justify-between gap-3 text-sm">
            {backHref ? <Link href={backHref} className="inline-flex min-h-[44px] items-center font-semibold text-gold">&larr; My events</Link> : <span />}
            {staffName && <span className="text-white/70">Signed in as {staffName}</span>}
          </div>
        )}
        <header className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-gold">Ticketbarn gate</p>
            <h1 className="text-xl font-extrabold leading-tight">{title}</h1>
          </div>
          <div className="text-right" aria-live="polite">
            <p className="font-display text-3xl font-extrabold leading-none">{session ? stats.expectedIn : stats.checkedToday}<span className="text-lg text-white/60"> / {stats.expected}</span></p>
            <p className="text-xs text-white/70">{session ? "in for this time" : "in today / expected"}</p>
          </div>
        </header>

        {(offline || queued > 0) && (
          <div role="status" className={`rounded-xl p-3 text-sm font-semibold ${offline ? "bg-[#b26a00]" : "bg-white/10"}`}>
            {offline
              ? queued > 0
                ? `Offline. ${plural(queued, "scan")} saved on this phone, they will sync when you have signal.`
                : "Offline. Tickets are checked against this phone's list for today."
              : `Sending ${plural(queued, "saved scan")}...`}
            {offline && list.at && <span className="block font-normal text-white/85">List of {plural(list.count, "ticket")} from {fmtTime(list.at, timezone)}.</span>}
            {offline && !list.at && <span className="block font-normal text-white/85">This phone has no ticket list yet. Open the scanner once with signal so it can save one.</span>}
          </div>
        )}
        {syncProblem && <p role="alert" className="rounded-xl bg-[#a3271c] p-3 text-sm font-semibold">{syncProblem} {plural(queued, "scan")} still saved on this phone.</p>}

        {conflicts.length > 0 && (
          <section className="rounded-xl border-2 border-[#b26a00] bg-white/5 p-3" aria-label="Problems found when saved scans were sent">
            {alreadyConflicts > 0 && <p className="font-bold">{plural(alreadyConflicts, "ticket")} scanned offline had already been used at another gate</p>}
            {otherConflicts > 0 && <p className="font-bold">{plural(otherConflicts, "ticket")} scanned offline turned out not to be valid</p>}
            <ul className="mt-2 grid gap-1 text-sm text-white/85">
              {conflicts.slice(-10).map((c, i) => <li key={`${c.code}-${i}`}><span className="font-mono">{c.code}</span> {c.label !== c.code ? `${c.label}. ` : ""}{c.message}</li>)}
            </ul>
            <button type="button" className="mt-2 inline-flex min-h-[44px] items-center rounded-lg bg-white/15 px-4 font-semibold" onClick={dismissConflicts}>Dismiss</button>
          </section>
        )}

        {stats.sessions.length > 0 && (
          <div>
            <label htmlFor="sess" className="mb-1 block text-sm font-semibold text-white/80">Count for</label>
            <select id="sess" className={input} value={session} onChange={(e) => { setSession(e.target.value); sessionRef.current = e.target.value; void refreshStats(e.target.value); }}>
              <option value="">All of today</option>
              {stats.sessions.map((s) => <option key={s.id} value={s.id}>{fmtTime(s.starts_at, timezone)}{s.label ? ` ${s.label}` : ""}</option>)}
            </select>
          </div>
        )}

        <div className="relative overflow-hidden rounded-2xl bg-black">
          <video ref={videoRef} muted playsInline className={`aspect-square w-full object-cover ${cam === "on" ? "" : "hidden"}`} />
          {cam === "on" && <div aria-hidden="true" className="pointer-events-none absolute inset-[14%] rounded-2xl border-4 border-white/70" />}
          {cam !== "on" && (
            <div className="grid gap-3 p-6 text-center">
              <p className="text-lg font-bold">
                {cam === "starting" ? "Starting the camera..." : cam === "denied" ? "The camera is blocked" : cam === "unsupported" ? "This browser cannot use the camera" : "Camera is off"}
              </p>
              {(cam === "denied" || cam === "unsupported") && <p className="text-sm text-white/75">You can still check people in by typing the code under the QR, or by searching their name below. To scan, allow camera access for this site in the browser settings and try again.</p>}
              {cam !== "starting" && cam !== "unsupported" && <button type="button" className={btn} onClick={() => void startCamera()}>Turn on camera</button>}
            </div>
          )}
        </div>

        <div aria-live="assertive" role="status">
          {busy && !result && <p className="rounded-2xl bg-white/10 p-5 text-center text-xl font-bold">Checking...</p>}
          {result && tone && (
            <div className={`relative rounded-2xl p-5 text-center ${tone.bg}`}>
              {result.offline && <span className="absolute right-3 top-3 rounded-full bg-black/30 px-2 py-0.5 text-xs font-bold uppercase tracking-wide">Offline</span>}
              <p className="font-display text-5xl font-extrabold leading-tight">{result.result === "ok" ? result.message : tone.head}</p>
              {result.result !== "ok" && <p className="mt-1 text-xl font-bold">{result.message}</p>}
              {result.result === "ok" && result.offline && !tk && <p className="mt-1 text-base">Not on this phone&apos;s list. It will be checked when the phone has signal.</p>}
              {tk && (
                <p className="mt-3 text-lg">
                  <span className="font-bold">{tk.type}</span>{tk.buyer ? ` · ${tk.buyer}` : ""}
                  <span className="block text-base text-white/85">
                    {tk.sessionAt ? fmtDateTime(tk.sessionAt, timezone) : "Season pass"} · {tk.ref}
                    {result.result === "already" && tk.lastAt ? ` · last scanned ${fmtDateTime(tk.lastAt, timezone)}` : ""}
                  </span>
                </p>
              )}
              {canForce && (
                <button type="button" className="mt-4 inline-flex min-h-[52px] items-center justify-center rounded-xl bg-white px-5 text-lg font-extrabold text-ink disabled:opacity-60" disabled={busy} onClick={() => void submit(tk?.code ?? result.code, true)}>
                  {busy ? "Working..." : `Admit anyway${tk && tk.admits > 1 ? ` (${tk.admits})` : ""}`}
                </button>
              )}
            </div>
          )}
        </div>

        <form className="grid gap-2" onSubmit={(e) => { e.preventDefault(); const c = manual.trim(); if (c) { void submit(c); setManual(""); } }}>
          <label htmlFor="manual" className="text-sm font-semibold text-white/80">Type a ticket code</label>
          <div className="flex gap-2">
            <input id="manual" className={`${input} font-mono uppercase`} value={manual} onChange={(e) => setManual(e.target.value)} autoCapitalize="characters" autoCorrect="off" autoComplete="off" spellCheck={false} placeholder="ABCD2345EFGH" />
            <button type="submit" className={btn} disabled={busy}>{busy ? "..." : "Check"}</button>
          </div>
        </form>

        <form className="grid gap-2" onSubmit={runSearch} role="search">
          <label htmlFor="find" className="text-sm font-semibold text-white/80">Find by name, email or order number</label>
          <div className="flex gap-2">
            <input id="find" type="search" className={input} value={search} onChange={(e) => setSearch(e.target.value)} autoComplete="off" />
            <button type="submit" className={btn} disabled={searching}>{searching ? "..." : "Find"}</button>
          </div>
          {offline && <p className="text-xs text-white/70">Offline, so this searches the names and order numbers saved on this phone.</p>}
        </form>
        {found && (
          found.length === 0 ? <p className="rounded-xl bg-white/10 p-4">No paid tickets match that.</p> : (
            <ul className="grid gap-2">
              {found.map((t) => (
                <li key={t.code} className="flex items-center justify-between gap-3 rounded-xl bg-white/10 p-3">
                  <span>
                    <span className="block font-bold">{t.buyer} · {t.type}{t.admits > 1 ? ` (admits ${t.admits})` : ""}</span>
                    <span className="block text-sm text-white/75">{t.session_at ? fmtDateTime(t.session_at, timezone) : "Season pass"} · {t.ref}{t.checkin_count > 0 ? " · already in" : ""}</span>
                  </span>
                  <button type="button" className={`${btn} shrink-0 !px-4 !text-base`} disabled={busy} onClick={() => void submit(t.code)}>Check in</button>
                </li>
              ))}
            </ul>
          )
        )}
      </div>
    </div>
  );
}

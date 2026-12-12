"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { site } from "@/lib/site";
import { hasSentLead } from "@/lib/visitor";
import { Icon } from "./Icons";
import { AiPreviewForm } from "./AiPreviewForm";
import { PreviewTeaser } from "./PreviewTeaser";

/**
 * Site-wide "price + picture" modal and the AI preview teaser popup.
 *
 * - useAiPreview().open("photo" | "price") opens the full modal on demand
 *   (any AiPreviewButton, the header, the mobile action bar).
 * - The teaser (email capture, CASL checkbox) auto-opens at most once per
 *   visitor per 7 days, after ~15s on the page or on desktop exit intent.
 *   Never on the pages where a form is already the content (/ai-preview,
 *   /contact), legal pages, or for someone who has already sent a lead.
 *
 * Rendered through a portal so a blurred sticky header can't become the
 * containing block.
 */

const SEEN_KEY = "cl_ai_popup_seen";
const SEEN_DAYS = 7;
const AUTO_DELAY_MS = 15000;
const MIN_DELAY_MS = 3500;
const QUIET_PATHS = ["/ai-preview", "/contact", "/privacy-policy", "/terms-of-service"];

type Mode = "photo" | "price";
type Ctx = { open: (mode?: unknown) => void; close: () => void; isOpen: boolean };
const AiPreviewContext = createContext<Ctx>({ open: () => {}, close: () => {}, isOpen: false });

export function useAiPreview() {
  return useContext(AiPreviewContext);
}

function hasSeen() {
  try {
    const raw = localStorage.getItem(SEEN_KEY);
    if (!raw) return false;
    return Date.now() - Number(raw) < SEEN_DAYS * 86400000;
  } catch {
    return false;
  }
}
function markSeen() {
  try {
    localStorage.setItem(SEEN_KEY, String(Date.now()));
  } catch {}
}

/**
 * Dialog plumbing shared by the modal and the teaser: Escape closes, Tab is
 * kept inside, focus moves in on open and back to the trigger on close, and
 * the page behind stops scrolling.
 */
export function useDialog(active: boolean, onClose: () => void, panelRef: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (!active) return;
    const prevFocus = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusables = () =>
      Array.from(
        panelRef.current?.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select, textarea, [tabindex]:not([tabindex="-1"])') ?? []
      ).filter((el) => el.offsetParent !== null && !el.classList.contains("hidden"));
    const t = window.setTimeout(() => {
      const first = panelRef.current?.querySelector<HTMLElement>("[data-autofocus]") ?? focusables()[0];
      first?.focus();
    }, 30);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key !== "Tab") return;
      const els = focusables();
      if (!els.length) return;
      const first = els[0];
      const last = els[els.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(t);
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      prevFocus?.focus?.();
    };
  }, [active, onClose, panelRef]);
}

export function AiPreviewProvider({ children }: { children: React.ReactNode }) {
  const [mode, setMode] = useState<Mode | null>(null);
  const [teaserOpen, setTeaserOpen] = useState(false);
  const [prefill, setPrefill] = useState("");
  const autoFired = useRef(false);
  const busy = useRef(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  // `open` is often wired straight to onClick, so ignore anything that isn't a mode.
  const open = useCallback((m?: unknown) => {
    setTeaserOpen(false);
    setMode(m === "price" ? "price" : "photo");
    markSeen();
  }, []);
  const close = useCallback(() => setMode(null), []);
  const closeTeaser = useCallback(() => setTeaserOpen(false), []);

  useEffect(() => {
    busy.current = mode !== null || teaserOpen;
  }, [mode, teaserOpen]);

  // Teaser auto-open triggers
  useEffect(() => {
    if (QUIET_PATHS.some((p) => pathname.startsWith(p))) return;
    if (hasSeen() || hasSentLead() || autoFired.current) return;

    const fire = () => {
      if (autoFired.current || hasSeen() || hasSentLead()) return;
      // Don't stack on top of the modal or the open mobile menu.
      if (busy.current || document.body.style.overflow === "hidden") return;
      autoFired.current = true;
      markSeen();
      setTeaserOpen(true);
      cleanup();
    };
    const onOut = (e: MouseEvent) => {
      if (!e.relatedTarget && e.clientY <= 0 && window.innerWidth >= 1024) fire();
    };
    const timer = window.setTimeout(fire, AUTO_DELAY_MS);
    const minDelay = window.setTimeout(() => document.addEventListener("mouseout", onOut), MIN_DELAY_MS);
    function cleanup() {
      window.clearTimeout(timer);
      window.clearTimeout(minDelay);
      document.removeEventListener("mouseout", onOut);
    }
    return cleanup;
  }, [pathname]);

  useDialog(mode !== null, close, panelRef);

  const isPrice = mode === "price";

  return (
    <AiPreviewContext.Provider value={{ open, close, isOpen: mode !== null }}>
      {children}
      {teaserOpen && typeof document !== "undefined" &&
        createPortal(
          <PreviewTeaser
            onClose={closeTeaser}
            onAddPhoto={(email) => {
              setPrefill(email);
              open("photo");
            }}
          />,
          document.body
        )}
      {mode && typeof document !== "undefined" &&
        createPortal(
          <div className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center p-0 sm:p-4" role="dialog" aria-modal="true" aria-labelledby="ai-popup-title">
            <button type="button" tabIndex={-1} className="absolute inset-0 bg-black/75 backdrop-blur-sm" aria-label="Close" onClick={close} />
            <div ref={panelRef} className="relative w-full sm:max-w-4xl max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl pop-in" style={{ background: "var(--surface)", border: "1px solid var(--border-strong)" }}>
              <div className="party-strip h-1.5" aria-hidden="true" />
              <button
                type="button"
                onClick={close}
                className="absolute right-3 top-4 z-20 inline-flex w-11 h-11 items-center justify-center rounded-full bg-black/55 text-white hover:bg-black/75"
                aria-label="Close popup"
              >
                <Icon.X />
              </button>
              <div className="grid md:grid-cols-[1fr_1.15fr]">
                <div className="relative min-h-[150px] md:min-h-full">
                  <Image
                    src={isPrice ? "/images/gallery/rainbow-permanent-roofline-lights-brick-home-garage-gable.jpg" : "/images/gallery/rainbow-permanent-roofline-lights-two-storey-stone-and-siding-home.jpg"}
                    alt={isPrice ? "Brick home with permanent roofline lights in a rainbow holiday scene" : "Two-storey home with permanent roofline lights in a rainbow gradient, the kind of preview we send back"}
                    fill
                    sizes="(max-width: 768px) 100vw, 40vw"
                    className="object-cover"
                    priority
                  />
                  <div className="absolute inset-0 bg-gradient-to-t md:bg-gradient-to-r from-[var(--surface)] via-transparent to-transparent" />
                  <div className="absolute bottom-4 left-5 right-5 md:left-6">
                    <span className="pill pill-white">Free · No obligation</span>
                  </div>
                </div>
                <div className="p-5 sm:p-7 md:p-8">
                  <span className="pill mb-3">{isPrice ? <><Icon.Ruler width={14} height={14} /> Instant price</> : <><Icon.Sparkle width={14} height={14} /> Free AI Home Preview</>}</span>
                  <h2 id="ai-popup-title" className="font-display text-2xl md:text-3xl text-ink leading-tight">
                    {isPrice ? "What would it cost to light up your house?" : site.aiPreview.title}
                  </h2>
                  <p className="mt-2 text-sm text-[var(--muted-2)] leading-relaxed">
                    {isPrice
                      ? "Slide to your roofline length for an instant installed range. Add a photo and we’ll email back an AI preview of your own home, too."
                      : `${site.aiPreview.promise} Delivered to your inbox ${site.aiPreview.turnaround}, with an instant price range while you wait.`}
                  </p>
                  <div className="mt-5">
                    <AiPreviewForm key={mode} formId={isPrice ? "modal_price" : "popup"} lead={mode} defaultContact={prefill} />
                  </div>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </AiPreviewContext.Provider>
  );
}

/** Any button that opens the modal (photo-first unless mode="price"). */
export function AiPreviewButton({ className = "btn btn-outline", children, mode = "photo" }: { className?: string; children?: React.ReactNode; mode?: Mode }) {
  const { open } = useAiPreview();
  return (
    <button type="button" onClick={() => open(mode)} className={className}>
      {mode === "price" ? <Icon.Ruler width={16} height={16} /> : <Icon.Sparkle width={16} height={16} />}
      {children ?? (mode === "price" ? "Get my instant price" : site.aiPreview.cta)}
    </button>
  );
}

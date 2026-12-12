"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Icon } from "./ui";

interface Props {
  phone: string | null;
  phoneHref: string | null;
  smsHref: string | null;
  hours: string;
  responseTime: string;
  name: string;
}

/**
 * Floating "Tap to talk to us" control.
 * Desktop: a tab pinned to the right edge that opens a small panel (call, text, quote form).
 * Mobile: a pill at the bottom right that dials straight away.
 */
export function TalkButton({ phone, phoneHref, smsHref, hours, responseTime, name }: Props) {
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const tabRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        tabRef.current?.focus();
      }
    };
    const onClick = (e: MouseEvent) => {
      const t = e.target as Node;
      if (!panelRef.current?.contains(t) && !tabRef.current?.contains(t)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, [open]);

  return (
    <>
      <button ref={tabRef} type="button" className="talk-tab" aria-expanded={open} aria-controls="talk-panel" onClick={() => setOpen((v) => !v)}>
        <span className="pulse-dot" aria-hidden />
        Tap to talk to us
        <Icon name="chat" size={18} />
      </button>

      {open && (
        <div ref={panelRef} id="talk-panel" className="talk-panel" role="dialog" aria-label={`Talk to ${name}`}>
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="h3">Talk to a real person</p>
              <p className="mt-1 text-sm text-[var(--muted)]">{hours}. Messages after hours are answered within {responseTime}.</p>
            </div>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close" className="grid h-11 w-11 flex-none place-items-center rounded-full border border-[var(--line)] text-xl leading-none">
              ×
            </button>
          </div>
          <div className="mt-4 grid gap-2.5">
            {phone && phoneHref && (
              <a href={phoneHref} className="talk-row">
                <Icon name="phone" className="text-[var(--link)]" />
                <span>
                  Call {phone}
                  <small>Fastest way to get an answer</small>
                </span>
              </a>
            )}
            {smsHref && (
              <a href={smsHref} className="talk-row">
                <Icon name="chat" className="text-[var(--link)]" />
                <span>
                  Send a text
                  <small>Photos of the house are welcome</small>
                </span>
              </a>
            )}
            <Link href="/contact" className="talk-row" onClick={() => setOpen(false)}>
              <Icon name="ruler" className="text-[var(--link)]" />
              <span>
                Request a free quote
                <small>Two minutes, no obligation</small>
              </span>
            </Link>
          </div>
        </div>
      )}

      {phoneHref ? (
        <a href={phoneHref} className="talk-fab" aria-label={`Tap to talk to us: call ${name} at ${phone}`}>
          <Icon name="phone" size={20} />
          Tap to talk to us
        </a>
      ) : (
        <Link href="/contact" className="talk-fab">
          <Icon name="chat" size={20} />
          Tap to talk to us
        </Link>
      )}
    </>
  );
}

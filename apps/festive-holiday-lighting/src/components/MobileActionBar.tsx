"use client";

import Link from "next/link";
import { site } from "@/lib/site";
import { track } from "@/lib/leads";
import { PhoneIcon } from "./icons";

/** Scroll to the first visible price form on this page; false if there isn't one. */
export function scrollToPriceForm(): boolean {
  const forms = Array.from(document.querySelectorAll<HTMLElement>("[data-get-price]"));
  const target = forms.find((f) => f.offsetParent !== null);
  if (!target) return false;
  target.scrollIntoView({ behavior: "smooth", block: "start" });
  window.setTimeout(() => target.querySelector<HTMLInputElement>("input[name='name']")?.focus({ preventScroll: true }), 600);
  return true;
}

/**
 * Phone-only bottom bar: Call | Get my price | Email (only when site.email is set).
 * Safe-area aware; <body> carries .has-action-bar so it never covers the footer.
 */
export function MobileActionBar() {
  const email: string = site.email;
  const cols = email ? "grid-cols-[1fr_1.4fr_1fr]" : "grid-cols-[1fr_1.6fr]";
  return (
    <nav
      aria-label="Quick actions"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-[var(--line)] bg-[#FFFDF8]/95 shadow-[0_-10px_30px_-18px_rgba(27,34,48,0.45)] backdrop-blur lg:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className={`grid ${cols} gap-2 px-3 py-2`}>
        <a href={site.phoneHref} onClick={() => track("click-to-call", { placement: "mobile-bar" })} className="btn-pine btn-sm !min-h-12 !px-3" aria-label={`Call ${site.name} at ${site.phone}`}>
          <PhoneIcon className="w-4 h-4" />
          Call
        </a>
        <Link
          href="/contact#get-price"
          onClick={(e) => {
            track("get-price-click", { placement: "mobile-bar" });
            if (scrollToPriceForm()) e.preventDefault();
          }}
          className="btn-candy btn-sm !min-h-12 !px-3"
        >
          Get my price
        </Link>
        {email && (
          <a href={`mailto:${email}`} className="btn-outline btn-sm !min-h-12 !px-3" aria-label={`Email ${site.name}`}>
            Email
          </a>
        )}
      </div>
    </nav>
  );
}

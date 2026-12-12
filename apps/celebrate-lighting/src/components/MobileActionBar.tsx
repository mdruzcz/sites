"use client";

import { site, telHref } from "@/lib/site";
import { Icon } from "./Icons";
import { useAiPreview } from "./AiPreviewProvider";

/**
 * Mobile-only bottom action bar (replaces the old floating button):
 * Call (only when site.phone is set) | Get my price | Free AI preview.
 * Safe-area aware, and the spacer below keeps it from ever covering the
 * footer. Dark ink on teal for AA (white on #14b3a2 fails).
 */
export function MobileActionBar() {
  const { open } = useAiPreview();
  const phone = site.phone;
  return (
    <>
      {/* Spacer sits after the (navy) footer so the bar never hides its last line. */}
      <div aria-hidden="true" className="lg:hidden h-[calc(4.25rem+env(safe-area-inset-bottom))]" style={{ background: "var(--deep)" }} />
      <nav
        aria-label="Quick actions"
        className="lg:hidden fixed inset-x-0 bottom-0 z-40 border-t bg-white/95 backdrop-blur-md"
        style={{ borderColor: "var(--border-strong)", paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        <div className="party-strip h-[3px]" aria-hidden="true" />
        <div className={`grid gap-2 px-2.5 py-2 ${phone ? "grid-cols-[auto_1fr_1fr]" : "grid-cols-2"}`}>
          {phone && (
            <a href={telHref(phone)} className="action-btn action-btn-ghost px-4" aria-label={`Call ${site.name} at ${phone}`}>
              <Icon.Phone width={18} height={18} />
              <span>Call</span>
            </a>
          )}
          <button type="button" onClick={() => open("price")} className="action-btn action-btn-ghost">
            <Icon.Ruler width={18} height={18} />
            <span>Get my price</span>
          </button>
          <button type="button" onClick={() => open("photo")} className="action-btn action-btn-teal">
            <Icon.Sparkle width={18} height={18} strokeWidth={2.2} />
            <span>Free AI preview</span>
          </button>
        </div>
      </nav>
    </>
  );
}

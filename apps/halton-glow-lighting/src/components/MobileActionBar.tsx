import { site } from "@/lib/site";
import { PhoneIcon } from "./icons";

/**
 * Mobile-only bottom action bar (replaces the single call button).
 * Safe-area aware; globals.css pads <body> on < lg so it never hides the footer.
 * An Email action appears automatically if an email is ever added to site config.
 */
export function MobileActionBar() {
  const email = (site as { email?: string }).email;

  return (
    <nav
      aria-label="Quick contact"
      className="lg:hidden fixed inset-x-0 bottom-0 z-40 border-t"
      style={{
        backgroundColor: "rgba(10,18,32,0.97)",
        borderColor: "var(--hairline)",
        paddingBottom: "env(safe-area-inset-bottom)",
        backdropFilter: "blur(10px)",
        WebkitBackdropFilter: "blur(10px)",
      }}
    >
      <div className={`grid ${email ? "grid-cols-3" : "grid-cols-2"} gap-2 px-3 py-2.5`}>
        <a
          href={site.phoneHref}
          aria-label={`Call ${site.name} at ${site.phone}`}
          data-umami-event="action-bar-call"
          className="flex items-center justify-center gap-2 min-h-12 rounded-sm border text-[15px] font-medium text-[var(--cream)]"
          style={{ borderColor: "rgba(245,240,230,0.3)" }}
        >
          <PhoneIcon className="w-[18px] h-[18px]" />
          Call
        </a>
        <a
          href="/#contact"
          data-umami-event="action-bar-price"
          className="flex items-center justify-center min-h-12 rounded-sm text-[15px] font-semibold text-[var(--night-deep)]"
          style={{ backgroundColor: "var(--gold)" }}
        >
          Get my price
        </a>
        {email && (
          <a
            href={`mailto:${email}`}
            data-umami-event="action-bar-email"
            className="flex items-center justify-center min-h-12 rounded-sm border text-[15px] font-medium text-[var(--cream)]"
            style={{ borderColor: "rgba(245,240,230,0.3)" }}
          >
            Email
          </a>
        )}
      </div>
    </nav>
  );
}

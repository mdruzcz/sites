import type { ReactNode } from "react";
import { site } from "@/lib/site";

const PHONE = /(\(\d{3}\)\s?\d{3}-\d{4})/g;

/** Turns any written phone number in plain copy into a tap-to-call link. */
export function withPhoneLinks(text: string, keyPrefix = "p"): ReactNode[] {
  return text.split(PHONE).map((part, i) =>
    /^\(\d{3}\)/.test(part) ? (
      <a key={`${keyPrefix}${i}`} href={part === site.phone ? site.phoneHref : `tel:+1${part.replace(/\D/g, "")}`} className="font-semibold text-[var(--candy-deep)] underline underline-offset-2 whitespace-nowrap">
        {part}
      </a>
    ) : (
      part
    )
  );
}

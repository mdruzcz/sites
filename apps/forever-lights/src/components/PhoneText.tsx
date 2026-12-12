import { Fragment } from 'react';

// North American numbers written the way the content files write them:
// "(519) 914-3404", "519-914-3404", "519 914 3404".
const PHONE_RE = /(\(\d{3}\)\s?\d{3}[-\s]\d{4}|\b\d{3}[-.\s]\d{3}[-.\s]\d{4}\b)/g;

/**
 * Renders plain text with every phone number turned into a tap-to-call link.
 * Taps are counted as phone-click conversions by AdsTracking (any tel: link).
 */
export function PhoneText({ text }: { text: string }) {
  const parts = text.split(PHONE_RE);
  if (parts.length === 1) return <>{text}</>;
  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <a key={i} href={`tel:${part.replace(/\D/g, '')}`} className="font-semibold text-ink underline underline-offset-2 whitespace-nowrap">
            {part}
          </a>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </>
  );
}

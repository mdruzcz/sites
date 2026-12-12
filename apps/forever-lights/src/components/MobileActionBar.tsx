'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { site, phoneHref } from '@/lib/site-config';
import { Icon } from './icons';

// A public inbox is optional in site.json. Until one is filled in, the third
// button opens the message form instead of a mail app (same as the footer).
const email = ((site as { email?: string }).email ?? '').trim();

/**
 * Mobile-only bottom action bar: Call | Get my price | Email.
 *
 * - Replaces the old floating call button + quote pill.
 * - Sits above the iOS home indicator (safe-area-inset-bottom).
 * - Renders a spacer after the footer so the bar never covers the footer's
 *   last lines.
 * - Steps aside while a kit page shows its pinned add-to-cart bar
 *   (AddToCart sets data-buybar on <html>) and on checkout pages.
 * - "Get my price" scrolls to the on-page estimator when there is one
 *   (#quote on the homepage, city pages and the estimator page), otherwise it
 *   opens the cost estimator.
 */
export function MobileActionBar() {
  const pathname = usePathname();
  if (pathname.startsWith('/checkout')) return null;

  function goToPrice(e: React.MouseEvent<HTMLAnchorElement>) {
    const target = document.getElementById('quote');
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  const side = 'flex flex-col items-center justify-center gap-0.5 min-h-[52px] rounded-xl text-[13px] font-semibold text-ink active:bg-soft';

  return (
    <>
      <div aria-hidden="true" className="lg:hidden h-[calc(4.25rem+env(safe-area-inset-bottom))] bg-dark" />
      <nav
        aria-label="Quick actions"
        className="lg:hidden fixed inset-x-0 bottom-0 z-50 border-t border-line bg-white/95 backdrop-blur pb-[env(safe-area-inset-bottom)] shadow-[0_-10px_30px_-18px_rgba(0,0,0,0.45)] [[data-buybar]_&]:hidden"
      >
        <div className="grid grid-cols-[1fr_1.6fr_1fr] gap-2 px-3 py-2">
          <a href={phoneHref} className={side} aria-label={`Call ${site.name} at ${site.phone}`}>
            <Icon.phone size={20} />
            Call
          </a>
          <Link
            href="/cost-estimator"
            onClick={goToPrice}
            className="flex items-center justify-center gap-2 min-h-[52px] rounded-xl bg-accent text-ink font-bold text-base hover:bg-accent-hover"
          >
            <Icon.ruler size={20} />
            Get my price
          </Link>
          {email ? (
            <a href={`mailto:${email}`} className={side}>
              <Icon.mail size={20} />
              Email
            </a>
          ) : (
            <Link href="/contact" className={side}>
              <Icon.mail size={20} />
              Message
            </Link>
          )}
        </div>
      </nav>
    </>
  );
}

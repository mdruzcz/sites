import Link from "next/link";
import Image from "next/image";
import { Fragment, type ReactNode } from "react";
import { JsonLd } from "@/components/JsonLd";
import { breadcrumbLd, type Crumb } from "@/lib/seo";
import { photo as getPhoto, type PhotoKey } from "@/lib/photos";

interface PageHeroProps {
  photo: PhotoKey;
  photoAlt?: string;
  eyebrow?: string;
  title: string;
  intro?: string;
  /**
   * Breadcrumb trail AFTER Home (Home is always prepended). When provided, the
   * hero also emits BreadcrumbList structured data.
   */
  crumbs?: Crumb[];
  /** Legacy single-label crumb (visual only, no schema). Prefer `crumbs`. */
  crumb?: string;
  /** Buttons or chips rendered under the intro. */
  children?: ReactNode;
  /** Taller band for landing-style pages. */
  size?: "default" | "tall";
}

/**
 * Inner-page header: an edge-to-edge photograph with the site header floating
 * on top of it and the title at the base.
 *
 * The scrim is not decorative. It darkens the top so the floating header stays
 * readable and the base so the title does, however bright the photo is. The
 * band grows with its content, so a long intro can never overflow the image.
 */
export function PageHero({ photo, photoAlt, eyebrow, title, intro, crumbs, crumb, children, size = "default" }: PageHeroProps) {
  const trail = crumbs ?? (crumb ? [{ name: crumb, href: "" }] : []);
  const p = getPhoto(photo);

  return (
    <section
      className={`relative isolate flex items-end overflow-hidden bg-[var(--color-ink-deep)] ${
        size === "tall" ? "min-h-[36rem] md:min-h-[42rem]" : "min-h-[27rem] md:min-h-[31rem]"
      }`}
    >
      {crumbs && crumbs.length > 0 && <JsonLd data={breadcrumbLd(crumbs)} />}

      <Image
        src={p.src}
        alt={photoAlt ?? p.alt}
        fill
        priority
        quality={70}
        sizes="100vw"
        placeholder="blur"
        blurDataURL={p.blurDataURL}
        className="-z-10 object-cover"
      />
      <div aria-hidden className="hero-scrim -z-10" />

      <div className="shell pb-12 pt-40 md:pb-16 md:pt-48">
        {trail.length > 0 && (
          <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap items-center gap-x-1.5 text-xs text-white/70">
            <Link href="/" className="transition hover:text-white hover:underline">
              Home
            </Link>
            {trail.map((c, i) => {
              const last = i === trail.length - 1;
              return (
                <Fragment key={c.name}>
                  <span aria-hidden className="text-white/40">/</span>
                  {last || !c.href ? (
                    <span className="text-white" aria-current="page">{c.name}</span>
                  ) : (
                    <Link href={c.href} className="transition hover:text-white hover:underline">
                      {c.name}
                    </Link>
                  )}
                </Fragment>
              );
            })}
          </nav>
        )}
        {eyebrow && <p className="eyebrow eyebrow-star text-[var(--color-gold-bright)]">{eyebrow}</p>}
        <h1 className="font-display h1-fluid mt-4 max-w-3xl text-white">{title}</h1>
        {intro && <p className="lead mt-5 max-w-2xl text-white/85">{intro}</p>}
        {children && <div className="mt-8 flex flex-wrap gap-3">{children}</div>}
      </div>
    </section>
  );
}

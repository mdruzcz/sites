"use client";
import { usePathname } from "next/navigation";
import { BARE_PREFIXES } from "@/lib/site";

/** Site header and footer, left off for the embedded ticket widget and the door scanner. */
export function Shell({ header, footer, banner, children }: { header: React.ReactNode; footer: React.ReactNode; banner: React.ReactNode; children: React.ReactNode }) {
  const path = usePathname();
  if (BARE_PREFIXES.some((p) => path.startsWith(p))) return <main>{children}</main>;
  return (
    <>
      {banner}
      {header}
      <main className="flex-1">{children}</main>
      {footer}
    </>
  );
}

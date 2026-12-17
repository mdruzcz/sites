"use client";
import { usePathname } from "next/navigation";

/** Staff screens get a slim team bar instead of the public site header; the full-screen scanner gets none. */
export function StaffChrome({ bar, children }: { bar: React.ReactNode; children: React.ReactNode }) {
  const path = usePathname();
  const scanner = /^\/staff\/events\/[^/]+\/scan/.test(path);
  return (
    <div className={scanner ? "" : "min-h-screen bg-page"}>
      {!scanner && bar}
      {children}
    </div>
  );
}

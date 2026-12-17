"use client";

export function SharePrintButton({ label = "Print poster" }: { label?: string }) {
  return <button type="button" className="btn" onClick={() => window.print()}>{label}</button>;
}

"use client";

export function StaffPrintButton({ label = "Print" }: { label?: string }) {
  return (
    <button type="button" className="btn !min-h-[52px] print:hidden" onClick={() => window.print()}>
      {label}
    </button>
  );
}

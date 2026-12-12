"use client";

import { useEffect } from "react";
import { captureAttribution } from "@/lib/analytics";

/** Stores gclid / utm tags from the landing URL so the lead form can send them. */
export function AttributionCapture() {
  useEffect(() => {
    captureAttribution();
  }, []);
  return null;
}

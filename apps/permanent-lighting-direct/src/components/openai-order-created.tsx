"use client";

import { useEffect } from "react";

type Oaiq = (...args: unknown[]) => void;

/**
 * Fires the OpenAI Ads (ChatGPT ads) "order_created" conversion once per order
 * on the success page. The pixel stub in the root layout queues calls until the
 * SDK loads; the short retry only covers the stub not existing yet. A
 * localStorage key per order stops a refresh from counting the order twice.
 */
export function OpenAiOrderCreated({ number }: { number: string }) {
  useEffect(() => {
    const key = `pld_oai_${number}`;
    try {
      if (window.localStorage.getItem(key)) return;
    } catch {
      // storage blocked: still send once for this page view
    }
    let tries = 0;
    const timer = setInterval(() => {
      tries += 1;
      const oaiq = (window as unknown as { oaiq?: Oaiq }).oaiq;
      if (typeof oaiq === "function") {
        oaiq("measure", "order_created", { type: "contents" });
        try {
          window.localStorage.setItem(key, "1");
        } catch {
          // ignore
        }
        clearInterval(timer);
      } else if (tries > 20) {
        clearInterval(timer);
      }
    }, 250);
    return () => clearInterval(timer);
  }, [number]);
  return null;
}

"use client";

import { useEffect } from "react";
import { useUI } from "./ui-context";

/**
 * The order action redirects here on success, which cuts off the form's own
 * clear() call, so the cart is emptied once the confirmation page loads.
 */
export function ClearCartOnMount() {
  const { clear, hydrated } = useUI();
  useEffect(() => {
    if (hydrated) clear();
  }, [hydrated, clear]);
  return null;
}

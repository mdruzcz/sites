import { DM_Sans, Fraunces } from "next/font/google";

/** Woodstock: Fraunces headings, DM Sans body. One of the per-site files. */
const head = Fraunces({ subsets: ["latin"], weight: ["500", "600", "700"], style: ["normal", "italic"], display: "swap", variable: "--font-head" });
const body = DM_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700"], display: "swap", variable: "--font-body" });

export const fontClass = `${head.variable} ${body.variable}`;

import { Inter, Sora } from "next/font/google";

/** London: Sora headings, Inter body. One of the per-site files. */
const head = Sora({ subsets: ["latin"], weight: ["500", "600", "700"], display: "swap", variable: "--font-head" });
const body = Inter({ subsets: ["latin"], weight: ["400", "500", "600", "700"], display: "swap", variable: "--font-body" });

export const fontClass = `${head.variable} ${body.variable}`;

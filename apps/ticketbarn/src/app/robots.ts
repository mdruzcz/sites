import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  // A demo or test server must never be indexed.
  if (process.env.TICKETBARN_DEMO === "1") return { rules: [{ userAgent: "*", disallow: "/" }] };
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/dashboard", "/checkout", "/order", "/t/", "/scan", "/staff", "/my-tickets", "/test-inbox", "/admin", "/api", "/set-password"] }],
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}

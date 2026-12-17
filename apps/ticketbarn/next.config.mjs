/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  // PGlite ships a WASM Postgres and must not be bundled.
  serverExternalPackages: ["@electric-sql/pglite", "postgres"],
  images: {
    formats: ["image/avif", "image/webp"],
    deviceSizes: [420, 640, 828, 1080, 1280, 1600, 2048],
  },
  async headers() {
    return [
      // Every page except the embeddable ticket widget refuses to be framed by other sites.
      { source: "/((?!embed/).*)", headers: [{ key: "X-Frame-Options", value: "SAMEORIGIN" }] },
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          // The door scanner needs the camera on our own origin.
          { key: "Permissions-Policy", value: "camera=(self), microphone=(), geolocation=()" },
          // A demo or test server (TICKETBARN_DEMO=1) tells search engines to stay out of every page.
          ...(process.env.TICKETBARN_DEMO === "1" ? [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] : []),
        ],
      },
    ];
  },
  // (X-Frame-Options is set per route in headers() above so /embed can be framed by organizers.)
  async redirects() {
    // /for pages retired in the light-events rebrand, sent to the closest current page.
    const retiredFor = [
      ["fairs-and-festivals", "festivals-of-lights-and-downtown-events"],
      ["farms-and-agritourism", "light-shows-and-holiday-trails"],
      ["fundraisers-and-galas", "festivals-of-lights-and-downtown-events"],
      ["community-halls-and-theatres", "holiday-markets-and-night-markets"],
    ].map(([from, to]) => ({ source: `/for/${from}`, destination: `/for/${to}`, permanent: true }));
    return [
      { source: "/:path*", has: [{ type: "host", value: "www.ticketbarn.ca" }], destination: "https://ticketbarn.ca/:path*", permanent: true },
      ...retiredFor,
    ];
  },
};

export default nextConfig;

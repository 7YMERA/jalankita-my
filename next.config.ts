import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

// The Vite pages (map, street builder, 3D city) live in public/3d after `npm run build:3d`.
const lab = ["map", "drive", "klang-valley", "play", "city", "buses", "offline"];

const nextConfig: NextConfig = {
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      {
        source: "/3d/assets/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }],
      },
    ];
  },

  async rewrites() {
    return lab.map((p) => ({ source: `/3d/${p}`, destination: `/3d/${p}.html` }));
  },

  async redirects() {
    const to = (source: string, destination: string) => ({ source, destination, permanent: true });
    // Links into the old single-page app: /?tab=plan, /?district=klcc-skyline ...
    const oldHome = (key: string, destination: string, value?: string) => ({
      source: "/",
      has: [{ type: "query" as const, key, value }],
      destination,
      permanent: false,
    });
    return [
      oldHome("tab", "/jalan-kita", "plan"),
      oldHome("tab", "/3d/play", "studio"),
      ...["tab", "mode", "stage", "xray"].map((k) => oldHome(k, "/3d/klang-valley")),
      ...["district", "year"].map((k) => oldHome(k, "/3d/map")),

      to("/index.html", "/"),
      ...["drive", "play", "city", "buses"].flatMap((p) => [
        to(`/${p}`, `/3d/${p}`),
        to(`/${p}.html`, `/3d/${p}`),
      ]),
      to("/map", "/3d/map"),
      // Kota Kita was retired on 2026-12-25. Its picture is on the history page.
      ...["/city3d", "/city3d.html", "/3d/city3d", "/3d/city3d.html"].map((p) => to(p, "/early-days#kota-kita")),
      // The transit parts sheet is a development page now (npm run dev:3d).
      to("/transit", "/3d/klang-valley"),
      to("/transit.html", "/3d/klang-valley"),
      to("/3d", "/explore"),
      // Share images and trailers that were already posted elsewhere.
      to("/assets/share/:file", "/3d/assets/share/:file"),

      // KakiLima ran in four languages with the locale in the path.
      to("/directory", "/people"),
      to("/plan", "/jalan-kita"),
      to("/access", "/oku-safety"),
      to("/nuclear", "/clean-energy"),
      // The report guide, the community wall and its login were retired in the merge.
      ...["/report", "/wall", "/wall/:path*", "/admin"].map((p) => to(p, "/people")),
      to("/:lang(en|ms|zh|ta)/directory", "/people"),
      to("/:lang(en|ms|zh|ta)", "/"),
      to("/:lang(en|ms|zh|ta)/:path*", "/:path*"),
    ];
  },
};

export default nextConfig;

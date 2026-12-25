import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "KakiLima",
    short_name: "KakiLima",
    description: "A plan for safer Malaysian streets, and a place to report broken ones.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#ffffff",
    icons: ["192", "512"].map((s) => ({ src: `/3d/assets/pwa/icon-${s}.png`, sizes: `${s}x${s}`, type: "image/png" })),
  };
}

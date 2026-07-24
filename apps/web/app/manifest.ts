import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "ALFA — Bienestar animal",
    short_name: "ALFA",
    description:
      "Reporta incidencias de bienestar animal y activa la atención.",
    start_url: "/",
    display: "standalone",
    background_color: "#faf7f2",
    theme_color: "#4c2b0a",
    lang: "es",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}

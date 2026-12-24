import type { MetadataRoute } from "next";

import { getContent } from "@/lib/content";

export default function manifest(): MetadataRoute.Manifest {
  const { name, short_name } = getContent("profile");
  return {
    name,
    short_name,
    description: getContent("pages").home.description,
    start_url: "/",
    display: "browser",
    background_color: "#07090f",
    theme_color: "#07090f",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}

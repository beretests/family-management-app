import type { MetadataRoute } from "next";
import { getAppIdentity, themeColor } from "@/lib/app-identity";

export default function manifest(): MetadataRoute.Manifest {
  const { name, shortName, description } = getAppIdentity();

  return {
    id: "/",
    name,
    short_name: shortName,
    description,
    lang: "en",
    start_url: "/schedule",
    scope: "/",
    display: "standalone",
    background_color: "#f6fbff",
    theme_color: themeColor,
    icons: [
      { src: "/icons/planner-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/planner-512.png", sizes: "512x512", type: "image/png" },
      {
        src: "/icons/planner-maskable.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
    shortcuts: [
      { name: "Calendar", url: "/schedule" },
      { name: "Groceries", url: "/groceries" },
    ],
  };
}

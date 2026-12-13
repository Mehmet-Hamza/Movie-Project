import { SITE_NAME } from "@/lib/site"
import { getDictionary, DEFAULT_LOCALE } from "@/lib/i18n"

// Served at /manifest.webmanifest: name, colors and icon used for "Add to Home Screen"
export default function manifest() {
    return {
        name: SITE_NAME,
        short_name: SITE_NAME,
        description: getDictionary(DEFAULT_LOCALE).meta.description,
        lang: DEFAULT_LOCALE,
        start_url: "/",
        display: "standalone",
        background_color: "#1b1d22",
        theme_color: "#1b1d22",
        icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
    }
}

import { SITE_URL } from "@/lib/site"

// Generates /robots.txt: what crawlers may visit and where the sitemap is.
export default function robots() {
    return {
        rules: {
            userAgent: "*",
            allow: "/",
            // Login-only pages, nothing useful for search results
            disallow: ["/profile", "/watchList"],
        },
        sitemap: `${SITE_URL}/sitemap.xml`,
    }
}

import { SITE_URL, API_URL } from "@/lib/site"

// Generates /sitemap.xml so search engines can find every movie page
// without having to crawl through the links.

// Rebuild at most once an hour instead of hitting the API on every request
export const revalidate = 3600

async function getAllMovies() {
    const movies = []
    let page = 1
    let totalPages = 1

    try {
        // The API returns max 100 movies per page, so walk through all pages
        do {
            const res = await fetch(`${API_URL}/movies?limit=100&page=${page}`)
            if (!res.ok) break
            const json = await res.json()
            movies.push(...json.data)
            totalPages = json.meta?.pagination?.totalPages ?? 1
            page++
        } while (page <= totalPages)
    } catch {
        // API is down: still list the static pages
    }

    return movies
}

export default async function sitemap() {
    const movies = await getAllMovies()

    const staticPages = [
        { url: `${SITE_URL}/`, changeFrequency: "daily", priority: 1 },
        { url: `${SITE_URL}/movie`, changeFrequency: "daily", priority: 0.9 },
    ]

    const moviePages = movies.map((movie) => ({
        url: `${SITE_URL}/movie/${movie.slug}`,
        lastModified: movie.updatedAt ? new Date(movie.updatedAt) : undefined,
        changeFrequency: "weekly",
        priority: 0.8,
    }))

    return [...staticPages, ...moviePages]
}

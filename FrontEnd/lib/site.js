// Site name and URLs in one place.
// On Vercel only NEXT_PUBLIC_API_URL has to be set (Settings > Environment
// Variables); the localhost fallbacks are for local development.

export const SITE_NAME = "Movie Project"

// Vercel fills in the production domain on its own (without https://),
// so NEXT_PUBLIC_SITE_URL is only needed for a custom domain.
const VERCEL_URL = process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL

// Public site URL without a trailing slash, e.g. https://movieproject.vercel.app
export const SITE_URL = (
    process.env.NEXT_PUBLIC_SITE_URL ||
    (VERCEL_URL ? `https://${VERCEL_URL}` : "http://localhost:3000")
).replace(/\/$/, "")

// Backend API base URL without a trailing slash, e.g. https://movie-api.onrender.com/api
export const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api").replace(/\/$/, "")

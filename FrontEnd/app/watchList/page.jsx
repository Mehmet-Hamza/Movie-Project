import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import Image from "next/image"
import { API_URL } from "@/lib/site"
import { genreList } from "@/lib/i18n"
import { getTranslations } from "@/lib/i18n-server"
import LoadingLink from "@/components/LoadingLink.jsx"
import "./watchList.css"

// Personal page, keep it out of search results
export async function generateMetadata() {
    const { t } = await getTranslations()
    return {
        title: t.watchlist.title,
        robots: { index: false, follow: false },
    }
}

export default async function WatchList() {
    const store = await cookies()
    const { lang, t } = await getTranslations()
    const token = store.get("token")?.value

    if (!token) redirect("/login")

    const res = await fetch(`${API_URL}/me/watchlist?page=1&limit=100`, {
        headers: { Authorization: `Bearer ${token}` },
    })

    // Expired or invalid session
    if (!res.ok) redirect("/login")

    const movies = (await res.json()).data

    return (
        <div className="watchList">
            <div className="header">
                <h1>{t.watchlist.title}</h1>
            </div>

            {movies.length === 0 && <p className="emptyList">{t.watchlist.empty}</p>}

            <div className="body">
                {movies.map((item) => (
                    <LoadingLink href={`/movie/${item.slug}`} key={item.id} className="cards">
                        <Image
                            src={item.posterUrl}
                            width={250}
                            height={180}
                            alt={t.common.poster(item.title)}
                            className="watchPoster"
                        />

                        <div className="movieİnfo">
                            <h4 className="MovieTitle">{item.title}</h4>
                            <p className="MovieYear">{item.year}</p>
                            <p className="MoviePuan">{item.rating}</p>
                            <p className="MovieType">{genreList(item.genreDetails, lang)}</p>
                        </div>
                    </LoadingLink>
                ))}
            </div>
        </div>
    )
}

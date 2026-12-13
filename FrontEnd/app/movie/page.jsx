import { API_URL } from "@/lib/site"
import axios from "axios"
import Movies from "./movieList.jsx"
import { getTranslations } from "@/lib/i18n-server"


export async function generateMetadata() {
    const { t } = await getTranslations()
    return {
        title: t.meta.movieListTitle,
        description: t.meta.movieListDescription,
        // Filtered URLs (?genre=...&sort=...) are variations of the same page,
        // so point search engines at /movie as the main one
        alternates: { canonical: "/movie" },
        openGraph: {
            title: t.list.title,
            description: t.meta.movieListDescription,
            url: "/movie",
        },
    }
}

export default async function MoviePage({ searchParams }) {

  const params = await searchParams;

  const sort = params.sort || "-popularity";
  const search = params.search || "";
  const sortMin = params.sortMin || "";
  const sortMax = params.sortMax || "";
  const RatingMin = params.sortRatingMin || "";
  const RatingMax = params.sortRatingMax || "";
  const genre = params.genre || "";
  


  const allGenresRes = await axios.get(`${API_URL}/genres`);
  const uniqType = allGenresRes.data.data

  // URLSearchParams escapes values, so a search like "fast & furious" doesn't break the query.
  // Pagination happens in the browser, so always ask the backend for the first 100 results.
  const query = new URLSearchParams({
    genre, genreMatch: "any", sort, search,
    yearMin: sortMin, yearMax: sortMax,
    minRating: RatingMin, maxRating: RatingMax,
    page: "1", limit: "100",
  })
  const allRes = await axios.get(`${API_URL}/movies?${query}`);
  let movieAll = allRes.data.data;

  


  
  return(
    <Movies allData = {movieAll} genreList = {uniqType}/>
  )

}
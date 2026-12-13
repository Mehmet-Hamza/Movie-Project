import axios from "axios"
import Image from "next/image"
import "./movieDetail.css"
import ScoreGraphic from "./scoreGraph"
import LoadingLink from "@/components/LoadingLink.jsx"
import { cookies } from "next/headers"
import { notFound, permanentRedirect } from "next/navigation"
import { API_URL as API, SITE_URL, SITE_NAME } from "@/lib/site"
import { formatRuntime, genreName, genreList, movieOverview } from "@/lib/i18n"
import { getTranslations } from "@/lib/i18n-server"
import JsonLd from "@/components/JsonLd.jsx"

async function getMovie(slugOrId) {
    const res = await fetch(`${API}/movies/${encodeURIComponent(slugOrId)}`)
    if (!res.ok) return null
    const json = await res.json()
    return json.data
}

// Per-movie tab title, description and social preview
export async function generateMetadata({ params }) {
    const { slug } = await params
    const { lang, t } = await getTranslations()
    const film = await getMovie(slug)
    if (!film) return { title: t.meta.movieNotFound }

    // Google cuts descriptions off at around 155-160 characters
    const overview = movieOverview(film, lang)
    const description = overview.length > 155 ? overview.slice(0, 155).trim() + "…" : overview

    return {
        title: `${film.title} (${film.year})`,
        description,
        alternates: {
            canonical: `/movie/${film.slug}`,
        },
        openGraph: {
            title: `${film.title} (${film.year})`,
            description,
            url: `/movie/${film.slug}`,
            type: "video.movie",
            images: film.posterUrl ? [{ url: film.posterUrl, alt: t.common.poster(film.title) }] : [],
        },
    }
}


export default async function MovieDetail({ params }) {

    const { slug } = await params;
    const { lang, t } = await getTranslations();

    const film = await getMovie(slug);
    if (!film) notFound();

    // Old id links (/movie/mv_049) and mistyped slugs get a permanent (308) redirect,
    // so every movie has exactly one URL
    if (slug !== film.slug) permanentRedirect(`/movie/${film.slug}`);

    // The rest of the API works with ids, not slugs
    const id = film.id;

    const store = await cookies()
    const token = store.get("token")?.value ?? null
    const user = store.get("name")?.value ?? null

    const ScorGraph = await axios.get(`${API}/movies/${id}/ratings`);

    // Same movie again, but with the token: adds isLiked, isFavorite, myRating...
    const resMov = await axios.get(`${API}/movies/${id}`, {
        headers: {
            'Authorization': `Bearer ${token}`
        }
    });
    const filmData = resMov.data.data;

    const SimilarMovies = await axios.get(`${API}/movies/${id}/similar`);
    let simMovies = SimilarMovies.data.data


    const commentData = await fetch(`${API}/movies/${id}/comments?sort=newest&page=1&limit=12`,{
        headers : {'Content-Type' : 'application/json',"Authorization" :  `Bearer ${token}`}
    })
    const dataComment = await commentData.json();

    // Structured data: lets Google show this page as a movie, with star ratings when there are votes
    const rating = ScorGraph.data.data
    const movieJsonLd = {
        "@context": "https://schema.org",
        "@type": "Movie",
        name: film.title,
        url: `${SITE_URL}/movie/${film.slug}`,
        image: film.posterUrl,
        description: movieOverview(film, lang),
        datePublished: film.releaseDate,
        duration: film.runtime ? `PT${film.runtime}M` : undefined,
        genre: film.genreDetails?.map((g) => genreName(g, lang)),
        director: film.director ? { "@type": "Person", name: film.director } : undefined,
        actor: film.cast?.map((name) => ({ "@type": "Person", name })),
        aggregateRating: rating?.total > 0 ? {
            "@type": "AggregateRating",
            ratingValue: rating.average,
            ratingCount: rating.total,
            bestRating: 10,
            worstRating: 1,
        } : undefined,
    }

    // Shows "Movie Project › Movies › Title" in search results instead of the raw URL
    const breadcrumbJsonLd = {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
            { "@type": "ListItem", position: 1, name: SITE_NAME, item: `${SITE_URL}/` },
            { "@type": "ListItem", position: 2, name: t.movie.breadcrumb, item: `${SITE_URL}/movie` },
            { "@type": "ListItem", position: 3, name: film.title, item: `${SITE_URL}/movie/${film.slug}` },
        ],
    }


    return(
        <div className="movieDetail">
            <JsonLd data={movieJsonLd} />
            <JsonLd data={breadcrumbJsonLd} />
            <div className="cardDetail">
                <div className="posterDetails">
                    <Image preload className="posterImgDetail"  src={film.posterUrl} alt={t.common.poster(film.title)} width={350} height={350} />
                    <div className="movieProperty">
                <ul className="textList">
                        <li>{t.movie.year}: {film.year}</li>
                        <li>{t.movie.director}: {film.director}</li>
                        <li>{t.movie.runtime}: {formatRuntime(film.runtime, lang)}</li>
                        <li>{t.movie.genre}: {genreList(film.genreDetails, lang)}</li>
                </ul>
                

            </div>
            

                </div>
                
                    <div className="detailText">
                        <h1>{film.title}</h1>
                        <p>{movieOverview(film, lang)}</p>
                    </div>
                </div>


                    <div className="scoreGraph">
                        <div className="scoreHeader">
                            <h2>{t.movie.scoreDistribution}</h2>
                        </div>
                        <div className="scoreBody">
                            <div className="AverageScore">
                                <h3>{t.movie.average}: {ScorGraph.data.data.average}</h3>
                            </div>

                            <ScoreGraphic distribution = {ScorGraph.data.data.distribution} id={id} token = {token} liked = {filmData.isLiked} populated = {filmData.isFavorite} watchList={filmData.isInWatchlist} myRating = {filmData.myRating} dataComment = {dataComment.data} user = {user}/>
                            </div>
                        </div>
                 
                  <div className="SimilarMovies">

                    <div className="similarMoviesTitle">
                        <h2>{t.movie.similar}</h2>
                    </div>

                <div className="similarMoviesList">
                    {simMovies.map((item, index) => {
                        return(
                        <LoadingLink key={index} href={`/movie/${item.slug}`}><div className="movieCardSimilar" >

                                <Image style={{borderTopLeftRadius : '18px', borderTopRightRadius : '18px', objectFit : 'fill'}} src={item.posterUrl} width={300} height={180} alt={t.common.poster(item.title)}/>

                                <div className="similarMoviesText">
                                    <ul className="similarMoviesUL">
                                        <li className="TextMovies"><h3 className="textHead">{item.title}</h3></li>
                                        <li className="TextMovies">{item.year}</li>
                                        <li className="TextMovies">{item.rating}</li>
                                        <li className="TextMovies">{genreList(item.genreDetails, lang)}</li>
                                        
                                    </ul>
                                </div>
                        </div></LoadingLink>
                            
                        )
                    })}
                        
                </div>

                


            </div>

               
            
                
                
            </div>
            
        
    )
}
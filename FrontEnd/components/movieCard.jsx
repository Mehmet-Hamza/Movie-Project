"use client"

import { useEffect, useRef, useState } from "react"
import Image from "next/image"
import LoadingLink from "@/components/LoadingLink.jsx"
import { useLanguage } from "@/components/LanguageProvider"
import { genreName } from "@/lib/i18n"
import "./homePage.css"

// Genres shown on the home page before "Show more" is clicked
const HOME_GENRES = ["action", "comedy", "horror", "romance"]
const FADE_MS = 500

function MovieRow({ title, movies, t }) {
    return (
        <>
            <div className="films-text">
                <h3>{title}</h3>
            </div>
            <div className="filmCard">
                <ul className="filmRow">
                    {movies.map((item) => (
                        <LoadingLink key={item.id} href={`/movie/${item.slug}`}>
                            <li>
                                <Image className="filmsImage" src={item.posterUrl} width={70} height={70} alt={t.common.poster(item.title)} />
                            </li>
                        </LoadingLink>
                    ))}
                </ul>
            </div>
        </>
    )
}

function GenreCard({ genre, lang, t }) {
    const name = genreName(genre, lang)
    return (
        <div className="typeItem">
            <h3 className="typeText">{name}</h3>
            <LoadingLink href={`/movie?genre=${genre.slug}&page=1`}>
                <div className="img1">
                    <Image style={{ borderRadius: "15px" }} alt={t.home.genreCover(name)} src={genre.coverUrl} width={350} height={200} />
                </div>
            </LoadingLink>
        </div>
    )
}

export default function Movie({ featData, popApi, newApi, scorApi, typeApi, backMov, stateRes }) {
    const { lang, t } = useLanguage()

    const movie = featData
    const [index, setIndex] = useState(0)
    const [showAll, setShowAll] = useState(false)

    // Crossfade state for the featured video
    const [switching, setSwitching] = useState(false)    // old video is fading out
    const [videoReady, setVideoReady] = useState(false)  // new video started playing
    const switchTimer = useRef(null)
    const videoRef = useRef(null)

    // Guard against having more featured movies than videos
    const slideCount = Math.min(movie.length, backMov.length)

    const goToSlide = (next) => {
        if (next === index || switching) return
        setSwitching(true)
        switchTimer.current = setTimeout(() => {
            setVideoReady(false)
            setIndex(next)
            setSwitching(false)
        }, FADE_MS)
    }

    useEffect(() => () => clearTimeout(switchTimer.current), [])

    // The video can start before hydration, in which case onPlaying never reaches React
    useEffect(() => {
        const v = videoRef.current
        if (v && !v.paused && v.readyState >= 2) setVideoReady(true)
    }, [index])

    useEffect(() => {
        window.scrollTo(0, 0)
    }, [])

    const homeGenres = typeApi.data.filter((g) => HOME_GENRES.includes(g.slug))
    const otherGenres = typeApi.data.filter((g) => !HOME_GENRES.includes(g.slug))
    const current = movie[index]

    return (
        <div className="homePage">
            <div className="featured">
                <video
                    ref={videoRef}
                    key={index}
                    src={backMov[index]?.videoUrl}
                    autoPlay
                    muted
                    playsInline
                    onPlaying={() => setVideoReady(true)}
                    onEnded={() => goToSlide((index + 1) % (slideCount || 1))}
                    className={`kapsayici-video ${videoReady && !switching ? "visible" : ""}`}
                />

                <div className="header-text-card">
                    <h1 style={{ position: "relative", zIndex: "10", fontWeight: "600" }}>{t.home.featured}</h1>
                </div>

                <div className={`featuredContent ${switching ? "fading" : ""}`}>
                    {current?.posterUrl && (
                        <LoadingLink key={index} href={`/movie/${current.slug}`}>
                            <Image quality={95} preload className="sliderImg" src={current.posterUrl} alt={t.common.poster(current.title)} width={400} height={400} />
                        </LoadingLink>
                    )}
                    <div className="dialog-Text">
                        <p>{current?.title}</p>
                    </div>
                </div>

                {slideCount > 1 && (
                    <div className="featuredDots">
                        {Array.from({ length: slideCount }, (_, i) => (
                            <button
                                key={i}
                                type="button"
                                className={`featuredDot ${i === index ? "active" : ""}`}
                                onClick={() => goToSlide(i)}
                                aria-label={t.home.goToSlide(movie[i]?.title)}
                                aria-current={i === index}
                            />
                        ))}
                    </div>
                )}
            </div>

            <div className="films">
                <div className="popularFilms">
                    <MovieRow title={t.home.popular} movies={popApi.data} t={t} />
                </div>
                <div className="NewFilms">
                    <MovieRow title={t.home.latest} movies={newApi.data} t={t} />
                </div>
                <div className="En-Yuksek">
                    <MovieRow title={t.home.topRated} movies={scorApi.data} t={t} />
                </div>
            </div>

            <div className="filmTypes">
                <div className="filmTypeText">
                    <h2>{t.home.genres}</h2>
                </div>

                <div className="typeCard">
                    <div className="scrollCard">
                        {homeGenres.map((genre) => (
                            <GenreCard key={genre.slug} genre={genre} lang={lang} t={t} />
                        ))}

                        {showAll && otherGenres.map((genre) => (
                            <GenreCard key={genre.slug} genre={genre} lang={lang} t={t} />
                        ))}

                        <button className="buttonMore" onClick={() => setShowAll((prev) => !prev)}>
                            {showAll ? t.home.showLess : t.home.showMore}
                        </button>
                    </div>
                </div>
            </div>

            <div className="Statics">
                {[
                    [t.home.totalMovies, stateRes.data.totals.movies],
                    [t.home.totalUsers, stateRes.data.totals.users],
                    [t.home.totalComments, stateRes.data.totals.comments],
                ].map(([label, value]) => (
                    <div key={label}>
                        <div className="head">
                            <h3>{label}</h3>
                            <h3>{value}</h3>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}

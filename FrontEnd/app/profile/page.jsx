import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import Image from "next/image"
import { API_URL } from "@/lib/site"
import { genreList, formatDate, formatTime } from "@/lib/i18n"
import { getTranslations } from "@/lib/i18n-server"
import LoadingLink from "@/components/LoadingLink.jsx"
import ProfileDesign from "./profileDesign.jsx"
import AvatarUpload from "./AvatarUpload.jsx"
import { signOut } from "./action"
import "./profile.css"

// Personal page, keep it out of search results
export async function generateMetadata() {
    const { t } = await getTranslations()
    return {
        title: t.profile.title,
        robots: { index: false, follow: false },
    }
}

export default async function Profile() {
    const store = await cookies()
    const { lang, t } = await getTranslations()

    const username = store.get("name")?.value
    const token = store.get("token")?.value

    if (!username || !token) redirect("/login")

    const userRes = await fetch(`${API_URL}/users/${encodeURIComponent(username)}`)
    if (!userRes.ok) redirect("/login")
    const userInfo = (await userRes.json()).data

    const recoRes = await fetch(`${API_URL}/me/recommendations?page=1&limit=12`, {
        headers: { Authorization: `Bearer ${token}` },
    })
    const recommendations = recoRes.ok ? (await recoRes.json()).data ?? [] : []

    const stats = [
        { label: t.profile.favorites, value: userInfo.stats.favoriteCount, className: "favouriteMovies" },
        { label: t.profile.likes, value: userInfo.stats.likeCount, className: "likedMovies" },
        { label: t.profile.ratings, value: userInfo.stats.ratingCount, className: "rating" },
        { label: t.profile.watchlist, value: userInfo.stats.watchlistCount, className: "" },
        { label: t.profile.comments, value: userInfo.stats.commentCount, className: "comment" },
    ]

    return (
        <form action={signOut}>
            <div className="signOut">
                <div className="formCard">
                    <div className="leftSide">
                        <div className="userAvatar">
                            <AvatarUpload userName={username} token={token} avatar={userInfo.avatar} />
                            <div className="userInfoText">
                                <h1>{userInfo.username}</h1>
                                <h3 style={{ color: "#6c757d" }}>{userInfo.fullName}</h3>
                            </div>
                        </div>

                        <div className="bio">
                            <p><strong>{t.profile.bio}</strong>: {userInfo.bio}</p>
                        </div>

                        <div className="states">
                            {stats.map((stat) => (
                                <div key={stat.label} className={`${stat.className} box`}>
                                    <p><strong>{stat.label}</strong></p>
                                    <p className="boxText">{stat.value}</p>
                                </div>
                            ))}
                        </div>

                        <div className="accountCreateDate">
                            <div className="lastLoginAt date">
                                <p><strong>{t.profile.lastLogin}</strong>: {formatTime(userInfo.lastLoginAt, lang)}</p>
                                <strong>|</strong>
                                <p>{formatDate(userInfo.lastLoginAt, lang)}</p>
                            </div>

                            <div className="createAtLogin date">
                                <p><strong>{t.profile.createdAt}</strong>: {formatTime(userInfo.createdAt, lang)}</p>
                                <strong>|</strong>
                                <p>{formatDate(userInfo.createdAt, lang)}</p>
                            </div>
                        </div>
                    </div>

                    <div className="rightSide">
                        <div className="recomment">
                            <div className="recoHeader">
                                <h2>{t.profile.recommendations}</h2>
                            </div>

                            <div className="movieList">
                                {recommendations.map((item) => (
                                    <LoadingLink key={item.id} href={`/movie/${item.slug}`}>
                                        <div className="movieCard">
                                            <div className="posterCards">
                                                <Image alt={t.common.poster(item.title)} className="posterImg" src={item.posterUrl} width={150} height={200} />
                                            </div>

                                            <div className="movieInfo">
                                                <p>{item.title}</p>
                                                <p>{item.year}</p>
                                                <p>{item.rating}</p>
                                                <p>{genreList(item.genreDetails, lang)}</p>
                                            </div>
                                        </div>
                                    </LoadingLink>
                                ))}
                            </div>
                        </div>

                        <div className="signoutCard">
                            <ProfileDesign userName={username} token={token} />
                            <button className="SignOutButtonAndDesignButton" type="submit">{t.profile.signOut}</button>
                        </div>
                    </div>
                </div>
            </div>
        </form>
    )
}

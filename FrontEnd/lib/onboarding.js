import { API_URL } from "./site"

// Onboarding state ({ welcomed, pages: [] }) only exists for accounts created after
// this feature shipped. It comes from the login response, is cached in localStorage
// for instant reads, and every change is also sent to the API so other devices know.

const keyFor = (username) => `mp:onboarding:${username}`

export function readOnboarding(username) {
    if (!username) return null
    try {
        return JSON.parse(localStorage.getItem(keyFor(username)))
    } catch {
        return null
    }
}

export function saveOnboarding(username, state) {
    if (!username) return
    if (state) localStorage.setItem(keyFor(username), JSON.stringify(state))
    else localStorage.removeItem(keyFor(username))
}

function getCookie(name) {
    const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`))
    return match ? decodeURIComponent(match[1]) : null
}

// Fire and forget: if the request fails, localStorage still stops it from showing again here
export function syncOnboarding(body) {
    const token = getCookie("token")
    if (!token) return
    fetch(`${API_URL}/auth/me/onboarding`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(body),
    }).catch(() => {})
}

export function pageKey(pathname) {
    if (pathname === "/") return "home"
    if (pathname === "/movie") return "movies"
    if (pathname.startsWith("/movie/")) return "movie"
    if (pathname === "/watchList") return "watchlist"
    if (pathname === "/profile") return "profile"
    return null
}

// Which element each tour step points at, in the same order as the texts in i18n.js
export const TOUR_TARGETS = {
    home: [".featuredContent", ".featuredDots", ".popularFilms", ".filmTypes .scrollCard", ".categoryCard", ".langSwitch"],
    movies: [".searchBar", ".filterType", ".sortChange", ".yearAndRatingSort", ".moviesList .link"],
    movie: [".likeButton", ".watchListAdd", ".ratingStar", ".distributionGraph", ".commentWriteCard"],
    watchlist: [".watchList .body .cards, .watchList .emptyList"],
    profile: [".avatarUpload", ".states", ".recomment", ".signoutCard"],
}

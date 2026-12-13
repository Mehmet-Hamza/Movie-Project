import { cookies } from "next/headers"
import { LOCALE_COOKIE, normalizeLocale, getDictionary } from "./i18n"

// Server-side only: reads the language the visitor picked in the navbar.
/** @returns {Promise<"tr" | "en">} */
export async function getLocale() {
    const store = await cookies()
    return normalizeLocale(store.get(LOCALE_COOKIE)?.value)
}

export async function getTranslations() {
    const lang = await getLocale()
    return { lang, t: getDictionary(lang) }
}

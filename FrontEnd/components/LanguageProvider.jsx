"use client"

import { createContext, useContext } from "react"
import { getDictionary, DEFAULT_LOCALE } from "@/lib/i18n"

const LanguageContext = createContext(DEFAULT_LOCALE)

// The root layout reads the cookie and passes the language down,
// so client components render in the right language on first paint.
export default function LanguageProvider({ lang, children }) {
    return <LanguageContext.Provider value={lang}>{children}</LanguageContext.Provider>
}

export function useLanguage() {
    const lang = useContext(LanguageContext)
    return { lang, t: getDictionary(lang) }
}

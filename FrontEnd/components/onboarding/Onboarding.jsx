"use client"

import { useCallback, useEffect, useState } from "react"
import { usePathname } from "next/navigation"
import { useLanguage } from "../LanguageProvider"
import { readOnboarding, saveOnboarding, syncOnboarding, pageKey, TOUR_TARGETS } from "@/lib/onboarding"
import Welcome from "./Welcome"
import Tour from "./Tour"
import "./onboarding.css"

// Waits until the page's first tour target exists (data may still be loading)
function waitFor(selector, timeout = 5000) {
    return new Promise((resolve) => {
        const start = Date.now()
        const check = () => {
            if (document.querySelector(selector)) return resolve(true)
            if (Date.now() - start > timeout) return resolve(false)
            setTimeout(check, 150)
        }
        check()
    })
}

export default function Onboarding({ username }) {
    const pathname = usePathname()
    const { t } = useLanguage()
    const [state, setState] = useState(null)
    const [tourPage, setTourPage] = useState(null)

    useEffect(() => {
        setState(readOnboarding(username))
    }, [username])

    const update = useCallback((next) => {
        setState(next)
        saveOnboarding(username, next)
    }, [username])

    // Lock page scroll behind the welcome screen
    const showWelcome = Boolean(state && !state.welcomed)
    useEffect(() => {
        if (!showWelcome) return
        document.body.style.overflow = "hidden"
        return () => { document.body.style.overflow = "" }
    }, [showWelcome])

    // Start the tour for this page if it hasn't been shown yet
    useEffect(() => {
        setTourPage(null)
        if (!state?.welcomed) return
        const page = pageKey(pathname)
        if (!page || state.pages.includes(page)) return

        let cancelled = false
        waitFor(TOUR_TARGETS[page][0]).then((found) => {
            // Small pause so the page (and the loading overlay) has settled
            if (found && !cancelled) setTimeout(() => !cancelled && setTourPage(page), 600)
        })
        return () => { cancelled = true }
    }, [pathname, state])

    const finishWelcome = useCallback(() => {
        update({ ...state, welcomed: true })
        syncOnboarding({ welcomed: true })
    }, [state, update])

    const finishTour = useCallback(() => {
        const page = tourPage
        setTourPage(null)
        if (!page) return
        update({ ...state, pages: [...state.pages, page] })
        syncOnboarding({ page })
    }, [tourPage, state, update])

    if (!username || !state) return null

    if (showWelcome) {
        return <Welcome name={username} t={t} onDone={finishWelcome} />
    }

    if (tourPage) {
        const steps = TOUR_TARGETS[tourPage].map((selector, i) => ({ selector, ...t.tour[tourPage][i] }))
        return <Tour key={`${tourPage}-${pathname}`} steps={steps} t={t} onFinish={finishTour} />
    }

    return null
}

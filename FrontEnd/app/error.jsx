"use client"

import { useRouter } from "next/navigation"
import { startTransition } from "react"
import { useLanguage } from "@/components/LanguageProvider"
import "./error.css"

export default function Error({ reset }) {
    const router = useRouter()
    const { t } = useLanguage()

    // Re-fetch server data first, then re-render the segment that failed
    const retry = () => {
        startTransition(() => {
            router.refresh()
            reset()
        })
    }

    return (
        <div className="errorPage">
            <h2>{t.error.title}</h2>
            <p>{t.error.text}</p>
            <button className="ErrorBtn" onClick={retry}>{t.error.retry}</button>
        </div>
    )
}

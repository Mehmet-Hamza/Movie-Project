"use client"

import { useEffect, useState } from "react"
import { Dancing_Script } from "next/font/google"

// Preloaded and display "block": a plain serif flashing before the script font
// shows up would ruin the effect. The font file is small (~30 KB).
const script = Dancing_Script({ subsets: ["latin", "latin-ext"], weight: ["600"], display: "block" })

const SHOW_MS = 3800
const FADE_MS = 800

export default function Welcome({ name, t, onDone }) {
    const [leaving, setLeaving] = useState(false)

    useEffect(() => {
        const leave = setTimeout(() => setLeaving(true), SHOW_MS)
        return () => clearTimeout(leave)
    }, [])

    useEffect(() => {
        if (!leaving) return
        const done = setTimeout(onDone, FADE_MS)
        return () => clearTimeout(done)
    }, [leaving, onDone])

    return (
        <div
            className={`welcomeScreen ${leaving ? "leaving" : ""}`}
            onClick={() => setLeaving(true)}
            role="dialog"
            aria-label={t.welcome.greeting}
        >
            <h1 className={`welcomeGreeting ${script.className}`}>{t.welcome.greeting}</h1>
            <p className="welcomeSubtitle">{t.welcome.subtitle(name)}</p>
            <span className="welcomeHint">{t.welcome.skip}</span>
        </div>
    )
}

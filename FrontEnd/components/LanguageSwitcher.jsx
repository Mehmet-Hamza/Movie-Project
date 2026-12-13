"use client"

import { useEffect, useRef, useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { ChevronDown, Check } from "lucide-react"
import { LANGUAGES, LOCALES, setLocaleCookie } from "@/lib/i18n"
import { useLanguage } from "./LanguageProvider"
import { FLAGS } from "./Flags"

export default function LanguageSwitcher() {
    const { lang, t } = useLanguage()
    const router = useRouter()
    const [open, setOpen] = useState(false)
    const [isPending, startTransition] = useTransition()
    const boxRef = useRef(null)

    // Close the menu on outside click or Escape
    useEffect(() => {
        if (!open) return
        const onClick = (e) => { if (!boxRef.current?.contains(e.target)) setOpen(false) }
        const onKey = (e) => { if (e.key === "Escape") setOpen(false) }
        document.addEventListener("mousedown", onClick)
        document.addEventListener("keydown", onKey)
        return () => {
            document.removeEventListener("mousedown", onClick)
            document.removeEventListener("keydown", onKey)
        }
    }, [open])

    const choose = (next) => {
        setOpen(false)
        if (next === lang) return
        setLocaleCookie(next)
        startTransition(() => router.refresh())
    }

    const CurrentFlag = FLAGS[lang]

    return (
        <div className={`langSwitch ${isPending ? "busy" : ""}`} ref={boxRef}>
            <button
                type="button"
                className="langButton"
                onClick={() => setOpen((v) => !v)}
                aria-haspopup="listbox"
                aria-expanded={open}
                aria-label={t.nav.language}
            >
                <CurrentFlag />
                <span className="langName">{LANGUAGES[lang].label}</span>
                <ChevronDown size={14} className={`langChevron ${open ? "up" : ""}`} />
            </button>

            {open && (
                <ul className="langMenu" role="listbox" aria-label={t.nav.language}>
                    {LOCALES.map((code) => {
                        const Flag = FLAGS[code]
                        return (
                            <li key={code} role="option" aria-selected={code === lang}>
                                <button type="button" lang={code} title={LANGUAGES[code].name} onClick={() => choose(code)}>
                                    <Flag />
                                    <span>{LANGUAGES[code].label}</span>
                                    {code === lang && <Check size={14} className="langCheck" />}
                                </button>
                            </li>
                        )
                    })}
                </ul>
            )}
        </div>
    )
}

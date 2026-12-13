"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useTransition } from "react"
import { useLanguage } from "./LanguageProvider"
import "./homePage.css"

// Regular <Link>, plus a loading overlay while the next page is rendered on the server.
export default function LoadingLink({ href, children, className }) {
    const router = useRouter()
    const { t } = useLanguage()
    const [isPending, startTransition] = useTransition()

    return (
        <>
            <Link
                style={{ textDecoration: "none", color: "inherit" }}
                href={href}
                className={className}
                onClick={(e) => {
                    // Let ctrl/cmd + click open a new tab as usual
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
                    e.preventDefault()
                    startTransition(() => router.push(href))
                }}
            >
                {children}
            </Link>

            {isPending && (
                <div className="loading">
                    <p>{t.common.loading}</p>
                </div>
            )}
        </>
    )
}

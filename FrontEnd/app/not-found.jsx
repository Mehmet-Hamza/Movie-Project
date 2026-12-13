import Link from "next/link"
import { getTranslations } from "@/lib/i18n-server"
import "./not-found.css"

export const metadata = {
    title: "404",
    robots: { index: false },
}

export default async function NotFound() {
    const { t } = await getTranslations()

    return (
        <div className="notFound">
            <p className="notFoundCode">404</p>
            <h1>{t.notFound.title}</h1>
            <p className="notFoundText">{t.notFound.text}</p>
            <div className="notFoundLinks">
                <Link href="/movie" className="notFoundBtn">{t.notFound.toList}</Link>
                <Link href="/" className="notFoundBtn secondary">{t.notFound.home}</Link>
            </div>
        </div>
    )
}

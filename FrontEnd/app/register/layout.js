import { getTranslations } from "@/lib/i18n-server"

// The page itself is a client component, so its metadata lives here.
// noindex: there's no reason for a register form to show up in search results.
export async function generateMetadata() {
    const { t } = await getTranslations()
    return {
        title: t.auth.register,
        robots: { index: false, follow: true },
    }
}

export default function Layout({ children }) {
    return children
}

import { cookies } from "next/headers";
import "./homePage.css";
import LoadingLink from "./LoadingLink.jsx"
import LanguageSwitcher from "./LanguageSwitcher.jsx"
import { SITE_NAME } from "@/lib/site"
import { getTranslations } from "@/lib/i18n-server"

async function Header() {
    const cookieStore = await cookies();
    const { t } = await getTranslations();

    const token = cookieStore.get("token")?.value;
    const user = cookieStore.get("name")?.value;
    const loggedIn = Boolean(token && user);

    return (
        <nav className="navbar">
            <LoadingLink href="/">
                <div className="HeaderCard">
                    <span className="Title h2">{SITE_NAME}</span>
                </div>
            </LoadingLink>

            <div className="categoryCard">
                <LoadingLink className="FilmListLink" href="/movie"><p className="Category">{t.nav.movies}</p></LoadingLink>

                {loggedIn && (
                    <>
                        <LoadingLink className="FilmListLink" href="/watchList"><p className="Category">{t.nav.watchlist}</p></LoadingLink>
                        <LoadingLink className="FilmListLink" href="/profile"><p className="Category">{t.nav.profile}</p></LoadingLink>
                    </>
                )}

                {loggedIn ? (
                    <p className="FilmListLink">{user}</p>
                ) : (
                    <LoadingLink className="FilmListLink" href="/login">
                        <p className="Category">{t.nav.login}</p>
                    </LoadingLink>
                )}

                <LanguageSwitcher />
            </div>
        </nav>
    );
}

export default Header;

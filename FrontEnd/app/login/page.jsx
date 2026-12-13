"use client"

import { useState } from "react"
import { API_URL } from "@/lib/site"
import { setLocaleCookie } from "@/lib/i18n"
import { saveOnboarding } from "@/lib/onboarding"
import LoadingLink from "@/components/LoadingLink.jsx"
import { useLanguage } from "@/components/LanguageProvider"
import "./login.css"

export default function Login() {
    const { t } = useLanguage()
    const [identifier, setIdentifier] = useState("")
    const [password, setPassword] = useState("")
    const [loginAlert, setLoginAlert] = useState("")

    const showError = (message) => {
        setLoginAlert(message)
        setTimeout(() => setLoginAlert(""), 2500)
    }

    const loginAuth = async (e) => {
        e.preventDefault()

        if (!identifier.trim() || !password) {
            return showError(t.auth.emptyLogin)
        }

        let data
        try {
            const res = await fetch(`${API_URL}/auth/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ identifier: identifier.trim(), password }),
            })
            data = await res.json()
        } catch {
            return showError(t.common.serverDown)
        }

        if (data?.success) {
            // Only send the cookie over https when the site is served over https
            const secure = window.location.protocol === "https:" ? "; Secure" : ""
            document.cookie = `token=${data.data.token}; path=/; max-age=604800; SameSite=Lax${secure}`
            document.cookie = `name=${encodeURIComponent(data.data.user.username)}; path=/; max-age=604800; SameSite=Lax${secure}`

            // Use the language picked at sign up (older accounts don't have one)
            const { user } = data.data
            if (user.language) {
                setLocaleCookie(user.language)
            }
            // New accounts get the welcome screen and page tours, see components/onboarding
            saveOnboarding(user.username, user.onboarding ?? null)

            // Full reload so the navbar (a server component) picks up the new cookies
            window.location.href = "/"
            return
        }

        setPassword("")
        showError(t.auth.wrongLogin)
    }

    return (
        <div className="login">
            {loginAlert && (
                <div className="alert theme-danger dangerAlert" role="alert">
                    <p>{loginAlert}</p>
                </div>
            )}

            <form className="formCard" onSubmit={loginAuth}>
                <div className="emailCard">
                    <input className="loginInput" placeholder={t.auth.username} value={identifier} onChange={(e) => setIdentifier(e.target.value)} type="text" autoComplete="username" />
                </div>

                <div className="passwordCard">
                    <input className="loginInput" placeholder={t.auth.password} value={password} onChange={(e) => setPassword(e.target.value)} type="password" autoComplete="current-password" />
                </div>

                <div className="submitCard">
                    <button className="submit" type="submit">{t.auth.login}</button>
                </div>

                <div className="registerRouterCard">
                    <p style={{ color: "white" }}>{t.auth.noAccount}</p>
                    <LoadingLink className="registerRouter" href="/register">{t.auth.register}</LoadingLink>
                </div>
            </form>
        </div>
    )
}

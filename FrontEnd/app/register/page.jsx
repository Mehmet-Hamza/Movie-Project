"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { API_URL } from "@/lib/site"
import { useLanguage } from "@/components/LanguageProvider"
import { FLAGS } from "@/components/Flags"
import { LANGUAGES, LOCALES, setLocaleCookie } from "@/lib/i18n"
import "../login/login.css"

const ALLOWED_EMAIL_DOMAINS = ["gmail.com", "hotmail.com", "icloud.com"]

export default function Register() {
    const router = useRouter()
    const { lang, t } = useLanguage()

    const [name, setName] = useState("")
    const [mail, setMail] = useState("")
    const [password, setPassword] = useState("")
    const [fullName, setFullName] = useState("")
    const [errorMessage, setErrorMessage] = useState("")
    const [successMessage, setSuccessMessage] = useState("")
    const [isSwitching, startTransition] = useTransition()

    // Picking a language switches the site right away, so the rest of the form
    // is already in that language. It's also saved to the account below.
    const pickLanguage = (code) => {
        if (code === lang) return
        setLocaleCookie(code)
        startTransition(() => router.refresh())
    }

    const showError = (message) => {
        setErrorMessage(message)
        setTimeout(() => setErrorMessage(""), 2500)
    }

    const registerButton = async (e) => {
        e.preventDefault()

        if (!name.trim() || !mail.trim() || !password || !fullName.trim()) {
            return showError(t.auth.fillAll)
        }

        if (password.length < 8) {
            return showError(t.auth.shortPassword)
        }

        const emailDomain = mail.trim().toLowerCase().split("@")[1]
        if (!ALLOWED_EMAIL_DOMAINS.includes(emailDomain)) {
            return showError(t.auth.badEmail)
        }

        let data
        try {
            const res = await fetch(`${API_URL}/auth/register`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    username: name.trim(),
                    email: mail.trim(),
                    password,
                    fullName: fullName.trim(),
                    language: lang,
                }),
            })
            data = await res.json()
        } catch {
            return showError(t.common.serverDown)
        }

        if (!data?.success) {
            // Backend error messages are Turkish only, so English users get the generic one
            const backendMessage = lang === "tr" ? data?.error?.message : null
            return showError(backendMessage || t.auth.registerFailed)
        }

        setSuccessMessage(t.auth.registerSuccess)
        setTimeout(() => router.push("/login"), 2500)
    }

    return (
        <div className="register">
            {errorMessage && (
                <div className="alert theme-danger dangerAlert" role="alert">
                    <p>{errorMessage}</p>
                </div>
            )}

            {successMessage && (
                <div className="alert theme-success succesAlert" role="alert">
                    <p>{successMessage}</p>
                </div>
            )}

            <form className="formCard" onSubmit={registerButton}>
                <div className="personalInputs">
                    <div className="langPick" role="radiogroup" aria-label={t.auth.language}>
                        <span className="langPickLabel">{t.auth.language}</span>
                        <div className={`langPickOptions ${isSwitching ? "busy" : ""}`}>
                            {LOCALES.map((code) => {
                                const Flag = FLAGS[code]
                                return (
                                    <button
                                        key={code}
                                        type="button"
                                        role="radio"
                                        aria-checked={code === lang}
                                        title={LANGUAGES[code].name}
                                        className={`langPickOption ${code === lang ? "active" : ""}`}
                                        onClick={() => pickLanguage(code)}
                                    >
                                        <Flag />
                                        <span>{LANGUAGES[code].label}</span>
                                    </button>
                                )
                            })}
                        </div>
                    </div>

                    <div className="UserNameInput">
                        <input type="text" className="registerInput" value={name} onChange={(e) => setName(e.target.value)} placeholder={t.auth.username} autoComplete="username" />
                    </div>

                    <div className="emailInput">
                        <input type="email" className="registerInput" value={mail} onChange={(e) => setMail(e.target.value)} placeholder={t.auth.email} autoComplete="email" />
                    </div>

                    <div>
                        <input type="password" className="registerInput" value={password} onChange={(e) => setPassword(e.target.value)} placeholder={t.auth.password} autoComplete="new-password" minLength={8} />
                    </div>

                    <div>
                        <input type="text" className="registerInput" value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder={t.auth.fullName} autoComplete="name" />
                    </div>

                    <div className="registerButton">
                        <button className="registerBtn" type="submit" disabled={Boolean(successMessage)}>{t.auth.register}</button>
                    </div>
                </div>
            </form>
        </div>
    )
}

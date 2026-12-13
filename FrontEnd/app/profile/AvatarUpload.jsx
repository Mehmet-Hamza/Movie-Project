"use client"

import { useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { Camera, Trash2 } from "lucide-react"
import { API_URL } from "@/lib/site"
import { useLanguage } from "@/components/LanguageProvider"

const SIZE = 320                    // final avatar is SIZE x SIZE
const MAX_FILE = 15 * 1024 * 1024   // reject anything bigger before even decoding it

const defaultAvatar = (username) =>
    `https://api.dicebear.com/9.x/avataaars/svg?seed=${encodeURIComponent(username)}`

// Center-crops the photo to a square and shrinks it, so a 10 MB phone picture
// ends up as a ~30 KB JPEG that fits in the user record.
async function toAvatarDataUrl(file) {
    const url = URL.createObjectURL(file)
    try {
        const img = await new Promise((resolve, reject) => {
            const el = new Image()
            el.onload = () => resolve(el)
            el.onerror = reject
            el.src = url
        })
        const side = Math.min(img.naturalWidth, img.naturalHeight)
        const canvas = document.createElement("canvas")
        canvas.width = SIZE
        canvas.height = SIZE
        const ctx = canvas.getContext("2d")
        ctx.imageSmoothingQuality = "high"
        ctx.drawImage(
            img,
            (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side,
            0, 0, SIZE, SIZE
        )
        return canvas.toDataURL("image/jpeg", 0.85)
    } finally {
        URL.revokeObjectURL(url)
    }
}

export default function AvatarUpload({ userName, token, avatar }) {
    const router = useRouter()
    const { lang, t } = useLanguage()
    const inputRef = useRef(null)
    const [preview, setPreview] = useState(null)
    const [busy, setBusy] = useState(false)
    const [notice, setNotice] = useState(null) // { type, message }

    const shown = preview || avatar
    const isCustom = shown?.startsWith("data:")

    const flash = (type, message) => {
        setNotice({ type, message })
        setTimeout(() => setNotice(null), 2500)
    }

    const save = async (value, successMessage) => {
        setBusy(true)
        try {
            const res = await fetch(`${API_URL}/users/${encodeURIComponent(userName)}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
                body: JSON.stringify({ avatar: value }),
            })
            const data = await res.json()
            if (!res.ok) {
                const detail = data?.error?.details?.[0]?.message || data?.error?.message
                setPreview(null)
                return flash("danger", (lang === "tr" && detail) || t.profile.saveFailed)
            }
            flash("success", successMessage)
            router.refresh()
        } catch {
            setPreview(null)
            flash("danger", t.common.serverDown)
        } finally {
            setBusy(false)
        }
    }

    const onPick = async (e) => {
        const file = e.target.files?.[0]
        e.target.value = "" // so picking the same file again still fires onChange
        if (!file) return
        if (!file.type.startsWith("image/")) return flash("danger", t.profile.photoInvalid)
        if (file.size > MAX_FILE) return flash("danger", t.profile.photoTooBig)

        let dataUrl
        try {
            dataUrl = await toAvatarDataUrl(file)
        } catch {
            // e.g. HEIC in a browser that can't decode it
            return flash("danger", t.profile.photoInvalid)
        }
        setPreview(dataUrl)
        save(dataUrl, t.profile.photoSaved)
    }

    const remove = () => {
        const fallback = defaultAvatar(userName)
        setPreview(fallback)
        save(fallback, t.profile.photoRemoved)
    }

    return (
        <div className="avatarUpload">
            {/* type="button" everywhere: this sits inside the sign out <form> */}
            <button
                type="button"
                className={`avatarButton ${busy ? "busy" : ""}`}
                onClick={() => inputRef.current?.click()}
                disabled={busy}
                aria-label={t.profile.changePhoto}
                title={t.profile.changePhoto}
            >
                <img className="avatarImage" src={shown} width={150} height={150} alt={t.profile.avatar} />
                <span className="avatarOverlay">
                    <Camera size={22} />
                    <span>{busy ? t.profile.photoSaving : t.profile.changePhoto}</span>
                </span>
            </button>

            {isCustom && !busy && (
                <button type="button" className="avatarRemove" onClick={remove}>
                    <Trash2 size={14} /> {t.profile.removePhoto}
                </button>
            )}

            {/* accept="image/*" lets phones offer the gallery and camera; iOS converts HEIC to JPEG */}
            <input ref={inputRef} type="file" accept="image/*" onChange={onPick} hidden />

            {notice && (
                <div className={`alert DesignAlert ${notice.type}`} role="alert">
                    <p>{notice.message}</p>
                </div>
            )}
        </div>
    )
}

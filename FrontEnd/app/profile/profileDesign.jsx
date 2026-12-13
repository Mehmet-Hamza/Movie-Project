"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Modal, Button } from "react-bootstrap"
import { API_URL } from "@/lib/site"
import { useLanguage } from "@/components/LanguageProvider"
import "./profile.css"

export default function ProfileDesign({ userName, token }) {
    const router = useRouter()
    const { lang, t } = useLanguage()

    const [show, setShow] = useState(false)
    const [newFullName, setNewFullName] = useState("")
    const [newBio, setNewBio] = useState("")
    const [alert, setAlert] = useState(null) // { type: "success" | "danger", message }

    const showAlert = (type, message) => {
        setAlert({ type, message })
        setTimeout(() => setAlert(null), 2500)
    }

    const saveProfile = async () => {
        // Only send what was filled in, so empty inputs don't wipe existing data
        const body = {}
        if (newFullName.trim()) body.fullName = newFullName.trim()
        if (newBio.trim()) body.bio = newBio.trim()

        if (!Object.keys(body).length) {
            return showAlert("danger", t.profile.fillOne)
        }

        try {
            const res = await fetch(`${API_URL}/users/${encodeURIComponent(userName)}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
                body: JSON.stringify(body),
            })
            const data = await res.json()

            if (!res.ok) {
                // Validation details come back in Turkish, e.g. "fullName en az 2 karakter olmalidir"
                const detail = data?.error?.details?.[0]?.message || data?.error?.message
                return showAlert("danger", (lang === "tr" && detail) || t.profile.saveFailed)
            }

            setShow(false)
            setNewFullName("")
            setNewBio("")
            showAlert("success", t.profile.saved)
            window.scrollTo(0, 0)
            router.refresh()
        } catch {
            showAlert("danger", t.common.serverDown)
        }
    }

    return (
        <>
            {alert && (
                <div className={`alert DesignAlert ${alert.type}`} role="alert">
                    <p>{alert.message}</p>
                </div>
            )}

            <Button className="SignOutButtonAndDesignButton" onClick={() => setShow(true)}>{t.profile.edit}</Button>

            <Modal show={show} onHide={() => setShow(false)}>
                <Modal.Header closeButton>
                    <Modal.Title>{t.profile.edit}</Modal.Title>
                </Modal.Header>

                <Modal.Body className="modalBody">
                    <input className="modalInput" value={newFullName} onChange={(e) => setNewFullName(e.target.value)} placeholder={t.auth.fullName} type="text" maxLength={60} />
                    <input className="modalInput" value={newBio} onChange={(e) => setNewBio(e.target.value)} placeholder={t.profile.bio} type="text" maxLength={280} />
                </Modal.Body>

                <Modal.Footer>
                    <Button onClick={() => setShow(false)}>{t.common.close}</Button>
                    <Button onClick={saveProfile}>{t.common.save}</Button>
                </Modal.Footer>
            </Modal>
        </>
    )
}

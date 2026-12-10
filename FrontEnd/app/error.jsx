
"use client"
import { useRouter } from "next/navigation"
import styles from "./error.css"
import { startTransition } from "react"

export default function Error({ reset }) {
    const router = useRouter()

    const retry = () => {
        startTransition(() => {
            router.refresh()  
            reset()            
        })
    }

    return (
        <div className="errorPage">
            <h2>Bir şeyler ters gitti</h2>
            <p>Sayfa yüklenemedi. Lütfen tekrar dene.</p>
            <button className="ErrorBtn" onClick={retry}>Tekrar Dene</button>
        </div>
    )
}
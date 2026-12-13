import { useId } from "react"

// Inline SVG instead of emoji: Windows shows flag emoji as plain letters ("TR", "GB").
export function FlagTR() {
    return (
        <svg className="flag" viewBox="0 0 1200 800" aria-hidden="true">
            <rect width="1200" height="800" fill="#e30a17" />
            <circle cx="425" cy="400" r="200" fill="#fff" />
            <circle cx="475" cy="400" r="160" fill="#e30a17" />
            <polygon
                fill="#fff"
                points="483.3,400 552.4,377.5 552.4,304.9 595.1,363.7 664.2,341.2 621.5,400 664.2,458.8 595.1,436.3 552.4,495.1 552.4,422.5"
            />
        </svg>
    )
}

export function FlagGB() {
    // Two flags can be on screen at once (button + menu), so clip ids must be unique
    const id = useId().replace(/:/g, "")
    return (
        <svg className="flag" viewBox="0 0 60 30" aria-hidden="true">
            <clipPath id={`gb-s-${id}`}><path d="M0,0 v30 h60 v-30 z" /></clipPath>
            <clipPath id={`gb-t-${id}`}><path d="M30,15 h30 v15 z v15 h-30 z h-30 v-15 z v-15 h30 z" /></clipPath>
            <g clipPath={`url(#gb-s-${id})`}>
                <path d="M0,0 v30 h60 v-30 z" fill="#012169" />
                <path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" strokeWidth="6" />
                <path d="M0,0 L60,30 M60,0 L0,30" clipPath={`url(#gb-t-${id})`} stroke="#C8102E" strokeWidth="4" />
                <path d="M30,0 v30 M0,15 h60" stroke="#fff" strokeWidth="10" />
                <path d="M30,0 v30 M0,15 h60" stroke="#C8102E" strokeWidth="6" />
            </g>
        </svg>
    )
}

export const FLAGS = { tr: FlagTR, en: FlagGB }

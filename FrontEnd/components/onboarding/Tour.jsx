"use client"

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react"

const PAD = 8          // space between the element and the highlight box
const GAP = 14         // space between the highlight box and the card
const CARD_WIDTH = 320

// Steps whose element isn't on the page (e.g. no pagination) are dropped up front
function visibleSteps(steps) {
    return steps.filter((s) => {
        const el = document.querySelector(s.selector)
        return el && el.getClientRects().length > 0
    })
}

export default function Tour({ steps: allSteps, t, onFinish }) {
    const [steps] = useState(() => visibleSteps(allSteps))
    const [index, setIndex] = useState(0)
    const [rect, setRect] = useState(null)
    const cardRef = useRef(null)
    const [cardSize, setCardSize] = useState({ w: CARD_WIDTH, h: 160 })

    const step = steps[index]
    const isLast = index === steps.length - 1

    const measure = useCallback(() => {
        const el = step && document.querySelector(step.selector)
        if (!el) return
        const r = el.getBoundingClientRect()
        setRect({ top: r.top - PAD, left: r.left - PAD, width: r.width + PAD * 2, height: r.height + PAD * 2 })
    }, [step])

    // Bring the element into view, then measure once scrolling has settled
    useEffect(() => {
        if (!step) {
            onFinish()
            return
        }
        const el = document.querySelector(step.selector)
        if (!el) return
        const tall = el.getBoundingClientRect().height > window.innerHeight * 0.6
        el.scrollIntoView({ behavior: "smooth", block: tall ? "start" : "center" })
        setRect(null)
        const timer = setTimeout(measure, 450)
        return () => clearTimeout(timer)
    }, [step, measure, onFinish])

    useEffect(() => {
        window.addEventListener("resize", measure)
        window.addEventListener("scroll", measure, { passive: true })
        return () => {
            window.removeEventListener("resize", measure)
            window.removeEventListener("scroll", measure)
        }
    }, [measure])

    useLayoutEffect(() => {
        if (cardRef.current) {
            const { offsetWidth: w, offsetHeight: h } = cardRef.current
            if (w !== cardSize.w || h !== cardSize.h) setCardSize({ w, h })
        }
    })

    const next = useCallback(() => (isLast ? onFinish() : setIndex((i) => i + 1)), [isLast, onFinish])
    const back = useCallback(() => setIndex((i) => Math.max(0, i - 1)), [])

    useEffect(() => {
        const onKey = (e) => {
            if (e.key === "Escape") onFinish()
            if (e.key === "ArrowRight" || e.key === "Enter") next()
            if (e.key === "ArrowLeft") back()
        }
        window.addEventListener("keydown", onKey)
        return () => window.removeEventListener("keydown", onKey)
    }, [next, back, onFinish])

    if (!step) return null

    // Card goes under the highlight if it fits, otherwise above, otherwise pinned to the bottom
    let cardStyle = { opacity: 0 }
    if (rect) {
        const vw = window.innerWidth
        const vh = window.innerHeight
        const width = Math.min(CARD_WIDTH, vw - 24)
        const left = Math.min(Math.max(12, rect.left + rect.width / 2 - width / 2), vw - width - 12)
        let top = rect.top + rect.height + GAP
        if (top + cardSize.h > vh - 12) top = rect.top - GAP - cardSize.h
        if (top < 12) top = vh - cardSize.h - 16
        cardStyle = { top, left, width }
    }

    return (
        <div className="tourLayer" role="dialog" aria-modal="true" aria-label={step.title}>
            {/* Catches clicks so the page can't be used mid-tour */}
            <div className="tourBlocker" />

            {rect && (
                <div
                    className="tourSpotlight"
                    style={{ top: rect.top, left: rect.left, width: rect.width, height: rect.height }}
                />
            )}

            <div className="tourCard" ref={cardRef} style={cardStyle}>
                <span className="tourStep">{t.tour.step(index + 1, steps.length)}</span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>

                <div className="tourActions">
                    <button type="button" className="tourSkip" onClick={onFinish}>{t.tour.skip}</button>
                    <div className="tourNav">
                        {index > 0 && <button type="button" className="tourBack" onClick={back}>{t.tour.back}</button>}
                        <button type="button" className="tourNext" onClick={next} autoFocus>
                            {isLast ? t.tour.done : t.tour.next}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    )
}

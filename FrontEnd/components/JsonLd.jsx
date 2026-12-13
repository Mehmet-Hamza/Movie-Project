// Renders schema.org structured data (JSON-LD).
// "<" is escaped as recommended in the Next.js docs, so a value containing
// "</script>" can't break out of the tag (XSS).
export default function JsonLd({ data }) {
    return (
        <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
        />
    )
}

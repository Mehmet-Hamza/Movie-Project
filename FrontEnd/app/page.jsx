import axios from "axios"
import  Movie  from "@/components/movieCard.jsx"
import { SITE_NAME, SITE_URL, API_URL } from "@/lib/site"
import { LANGUAGES } from "@/lib/i18n"
import { getTranslations } from "@/lib/i18n-server"
import { FEATURED_VIDEOS } from "@/lib/featuredVideos"
import JsonLd from "@/components/JsonLd.jsx"

export const metadata = {
  alternates: { canonical: "/" },
  openGraph: { url: "/" },
}

async function Home(){
  const { lang, t } = await getTranslations()

  // Fire all requests in parallel instead of one after another
  const [featuredRes, popRes, puanRes, newRes, categoryRes, stateRes] = await Promise.all([
    axios.get(`${API_URL}/movies/featured`),
    axios.get(`${API_URL}/movies/trending?limit=12&page=1`),
    axios.get(`${API_URL}/movies/top-rated?limit=12&page=1&minVotes=0`),
    axios.get(`${API_URL}/movies/latest?limit=12&page=1`),
    axios.get(`${API_URL}/genres?sort=name`),
    axios.get(`${API_URL}/stats/overview`),
  ])

  // Only featured movies that have a background video go into the slider.
  // Videos are matched by slug, so the API order doesn't matter.
  const featureData = featuredRes.data.data.filter((m) => FEATURED_VIDEOS[m.slug])
  const dataVideo = featureData.map((m) => ({ videoUrl: FEATURED_VIDEOS[m.slug] }))

  const popData = popRes.data
  const puanData = puanRes.data
  const newData = newRes.data
  const typeData = categoryRes.data

 
  return(
    <div className="homePage">

      {/* Structured data: tells Google the site name and URL */}
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "WebSite",
        name: SITE_NAME,
        url: SITE_URL,
        description: t.meta.description,
        inLanguage: LANGUAGES[lang].htmlLang,
      }} />

      <Movie featData = {featureData} popApi = {popData} newApi = {newData} scorApi = {puanData} typeApi = {typeData} backMov = {dataVideo} stateRes = {stateRes.data}/>
      
        
      
    </div>
  )
  
}
export default Home

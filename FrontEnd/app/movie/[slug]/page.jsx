import axios from "axios"
import Image from "next/image"
import "./movieDetail.css"
import ScoreGraphic from "./scoreGraph"
import LoadingLink from "@/components/LoadingLink.jsx"
import { cookies } from "next/headers"
import { notFound, permanentRedirect } from "next/navigation"

const API = "http://localhost:4000/api"

// Filmi slug ile (ya da eski linkler için id ile) getirir.
// fetch kullandığımız için Next.js aynı isteği generateMetadata ve sayfa arasında
// tekrar atmaz (memoization), backend'e tek istek gider.
async function getMovie(slugOrId) {
    const res = await fetch(`${API}/movies/${encodeURIComponent(slugOrId)}`)
    if (!res.ok) return null
    const json = await res.json()
    return json.data
}

// SEO: her film için sekme başlığı, açıklama ve paylaşım önizlemesi
export async function generateMetadata({ params }) {
    const { slug } = await params
    const film = await getMovie(slug)
    if (!film) return { title: "Film bulunamadı" }

    // Google açıklamada yaklaşık 155-160 karakter gösterir
    const description = film.overview?.length > 155
        ? film.overview.slice(0, 155).trim() + "…"
        : film.overview

    return {
        title: `${film.title} (${film.year})`,
        description,
        alternates: {
            canonical: `/movie/${film.slug}`,
        },
        openGraph: {
            title: `${film.title} (${film.year})`,
            description,
            url: `/movie/${film.slug}`,
            type: "video.movie",
            images: film.posterUrl ? [{ url: film.posterUrl, alt: `${film.title} afişi` }] : [],
        },
    }
}


export default async function movieDetail({params}) {

    const { slug } = await params;

    const film = await getMovie(slug);

    // Böyle bir film yoksa 404 sayfası
    if (!film) notFound();

    // Eski link (/movie/mv_049) ya da yanlış yazılmış slug ile gelindiyse
    // doğru adrese kalıcı (308) yönlendir. Böylece her filmin tek bir adresi olur.
    if (slug !== film.slug) permanentRedirect(`/movie/${film.slug}`);

    // Backend'in diğer uç noktaları için filmin gerçek id'sini kullanıyoruz
    const id = film.id;

    const store = await cookies()
    const token = store.get("token")?.value ?? null
    const user = store.get("name")?.value ?? null

    const date = new Date(film.runtime);

    const ScorGraph = await axios.get(`${API}/movies/${id}/ratings`);

    // Giriş yapan kullanıcıya özel bilgiler (beğendi mi, favoride mi, puanı...)
    const resMov = await axios.get(`${API}/movies/${id}`, {
        headers: {
            'Authorization': `Bearer ${token}`
        }
    });
    const filmData = resMov.data.data;

    const SimilarMovies = await axios.get(`${API}/movies/${id}/similar`);
    let simMovies = SimilarMovies.data.data


    // Comments
    const commentData = await fetch(`${API}/movies/${id}/comments?sort=newest&page=1&limit=12`,{
        headers : {'Content-Type' : 'application/json',"Authorization" :  `Bearer ${token}`}
    })
    const dataComment = await commentData.json();


    return(
        <div className="movieDetail">
            <div className="cardDetail">
                <div className="posterDetails">
                    <Image className="posterImgDetail"  src={film.posterUrl} alt={`${film.title} afişi`} width={350} height={350} />
                    <div className="movieProperty">
                <ul className="textList">
                        {/* Yıl */}    <li>Yıl : {film.year}</li>
                        {/* Yönetmen */}  <li>Yönetmen : {film.director}</li>
                        {/* Süre */}    <li>Film Süresi : {date.getHours()} Saat</li>
                        {/* Türler */}  <li>Tür : {film.genreDetails.map((genre) =>  genre.nameTr).join(" , ")}</li>
                </ul>
                

            </div>
            

                </div>
                
                    <div className="detailText">
                        {/* Başlık */}    <h1>{film.title}</h1>    
                        {/* Özet */}    <p>{film.overview}</p>
                    </div>
                </div>


                    <div className="scoreGraph">
                        <div className="scoreHeader">
                            <h2>Puan Dağılımı</h2>
                        </div>
                        <div className="scoreBody">
                            <div className="AverageScore">
                                <h3>Ortalama Puan : {ScorGraph.data.data.average}</h3>
                            </div>

                            <ScoreGraphic distribution = {ScorGraph.data.data.distribution} id={id} token = {token} liked = {filmData.isLiked} populated = {filmData.isFavorite} watchList={filmData.isInWatchlist} myRating = {filmData.myRating} dataComment = {dataComment.data} user = {user}/>
                            </div>
                        </div>
                 
                  <div className="SimilarMovies">

                    <div className="similarMoviesTitle">
                        <h2>Benzer Filmler</h2>
                    </div>

                <div className="similarMoviesList">
                    {simMovies.map((item, index) => {
                        return(
                        <LoadingLink key={index} href={`/movie/${item.slug}`}><div className="movieCardSimilar" >

                                <Image style={{borderTopLeftRadius : '18px', borderTopRightRadius : '18px', objectFit : 'fill'}} src={item.posterUrl} width={300} height={180} alt={`${item.title} afişi`}/>

                                <div className="similarMoviesText">
                                    <ul className="similarMoviesUL">
                                        <li className="TextMovies"><h3 className="textHead">{item.title}</h3></li>
                                        <li className="TextMovies">{item.year}</li>
                                        <li className="TextMovies">{item.rating}</li>
                                        <li className="TextMovies">{item?.genreDetails.map(genre => {
                                            return(
                                            genre.nameTr
                                            )
                                        }).join(" , ")}</li>
                                        
                                    </ul>
                                </div>
                        </div></LoadingLink>
                            
                        )
                    })}
                        
                </div>

                


            </div>

               
            
                
                
            </div>
            
        
    )
}
import { cookies } from "next/headers";
import Image  from "next/image";
import styles from "./watchList.css"
import LoadingLink from "@/components/LoadingLink.jsx"

export default async function watchList(){


    // fetch Watch Movies 

    const store = await cookies()
    const token = store.get("token").value


    const getMovies = await fetch(`http://localhost:4000/api/me/watchlist?page=1&limit=12`,{
        method : "GET",
        headers : {"Content-Type" : "application/json", "Authorization" : ` Bearer ${token}`}
        
    })

    const data = await getMovies.json()
    console.log(data)
   return (
    <div className="watchList">
        <div className="header">
            <h2>İzleme Listem</h2>
        </div>

        <div className="body">
            {data.data.map((item) => (
                <LoadingLink
                    href={`/movie/${item.slug}`}
                    key={item.id}
                    className="cards"
                >
                    <Image
                        src={item.posterUrl}
                        width={250}
                        height={180}
                        alt="watchListPhoto"
                        className="watchPoster"
                    />

                    <div className="movieİnfo">
                        <h4 className="MovieTitle">{item.title}</h4>
                        <p className="MovieYear">{item.year}</p>
                        <p className="MoviePuan">{item.rating}</p>
                        <p className="MovieType">
                            {item?.genreDetails.map(g => g.nameTr).join(" , ")}
                        </p>
                    </div>
                </LoadingLink>
            ))}
        </div>
    </div>
);
}
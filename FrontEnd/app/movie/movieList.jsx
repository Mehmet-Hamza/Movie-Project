
"use client"

import "./movies.css"
import { Search } from 'lucide-react';
import  Image  from "next/image";
import LoadingLink from "@/components/LoadingLink.jsx"
import { useEffect, useState } from "react";
import {useRouter , useSearchParams} from "next/navigation"



export default function Movies({allData, genreList}){

    const router = useRouter();
    const searchParams = useSearchParams();


    const [maxRating, setMaxRating] = useState(searchParams.get("sortRatingMax") || "")
    const [minRating , setMinRating] = useState(searchParams.get("sortRatingMin") || "");
    const [minYear , setMinYear] = useState(searchParams.get("sortMin") || "")
    const [maxYear , setMaxYear] = useState(searchParams.get("sortMax") || "")
    const [sortValue, setSortValue] = useState(searchParams.get("sort") || "");
    const [selectedGen, setSelectedGen] = useState(
    searchParams.get('genre')?.split(',') || []
);
    
    const [movieData , setMovieData] = useState(allData)
    const [searchValue , setSearchValue] = useState(searchParams.get("search") || "");
    // URL'den gelen değer metin ("2") olduğu için sayıya çeviriyoruz
    const [currentPage , setCurrentPage] = useState(Number(searchParams.get("page")) || 1)
    

    
    // Search value
    const search = (e) => {
        
        setSearchValue(e.target.value)
    }


// 300 ms Debounce
useEffect(() => {
    const timer = setTimeout(() => {
        const params = new URLSearchParams(searchParams.toString());

        if (searchValue.trim()) {
            params.set("search", searchValue);
           
        } else {
            params.delete("search");
             
            
        }

        router.push(`?${params.toString()}`, { scroll: false });

        const fetchData = async () => {
            

            if (!searchValue.trim()) {
                
                return;
            }
            

            try {
                const res = await fetch(`http://localhost:4000/api/movies?search=${searchValue}`);
                const data = await res.json();
                setMovieData(data.data ?? []);
            } catch (error) {
                console.error(error);
            }
        };

        fetchData();
    }, 300);

    return () => clearTimeout(timer);
}, [searchValue]);
   
    // Button Click
   const searchButton = async () => {

     if (!searchValue.trim()){
        setSelectedGen([]);
        
        return setMovieData(allData)
    }
        
    const res = await  fetch(`http://localhost:4000/api/movies?search=${searchValue}`);
        const data = await res.json();
        setMovieData(data.data)

   }
   
   // const uniqType = [...new Set(allData.flatMap(movie => movie?.genreDetails?.map(genre => genre.nameTr) || []))]

   // Type Filter
   const changeGen = (e) => {
        const slug = e.target.value;
        const checked = e.target.checked;

        // const value = e.target.value

        const nextSelected = checked
            ? [...selectedGen , slug ]
            : selectedGen.filter(item => item !== slug);

  setSelectedGen(nextSelected);
  

  const params = new URLSearchParams(searchParams.toString());

  if (nextSelected.length > 0) {
    params.set("genre", nextSelected.join(","));


  } else {
    params.delete("genre");
  }

  params.set("page", "1");


  router.push(`?${params.toString()}` , {scroll : false});
};


useEffect(() => {
    setMovieData(allData ?? []);
}, [allData]);


   // Sort  
   const place = async (e) => {

    const value = e.target.value
        setSortValue(value)

        const sortParams = new URLSearchParams(searchParams.toString())
        
         if(!value){
            sortParams.delete("sort")
            router.push(`?${sortParams.toString()}`, {scroll : false})
            setMovieData(allData)
            return;
        }

        sortParams.set("sort", value)
        router.push(`?${sortParams.toString()}`, {scroll : false})
        

        
        const res = await fetch(`http://localhost:4000/api/movies?sort=${value}&limit=85`)
        const data = await res.json()
        
        
            setMovieData(data.data)
    
        
   }

   

   // Year Sort
   const sortYear = () => {

    const sortYearParams = new URLSearchParams(searchParams.toString())

    
        if(!minYear && !maxYear){
            sortYearParams.delete("sortMin")
            sortYearParams.delete("sortMax")
            router.push(`?${sortYearParams.toString()}`,{scroll:false})
            return setMovieData(allData)
            
        }

        // Boş bırakılan kutu sınır koymasın: en az boşsa -sonsuz, en fazla boşsa +sonsuz
        const min = minYear ? Number(minYear) : -Infinity
        const max = maxYear ? Number(maxYear) : Infinity

        // Filter Year
        let filterYears = allData.filter(item => item.year >= min && item.year <= max)
        setMovieData(filterYears)

        minYear ? sortYearParams.set("sortMin", minYear) : sortYearParams.delete("sortMin")
        maxYear ? sortYearParams.set("sortMax", maxYear) : sortYearParams.delete("sortMax")
        router.push(`?${sortYearParams.toString()}` ,{scroll : false})

   }
   

   // Rating Sort
   const sortRating = () => {

    const sortRatingParams = new URLSearchParams(searchParams.toString())

    if(!minRating && !maxRating){

            sortRatingParams.delete("sortRatingMin")
            sortRatingParams.delete("sortRatingMax")
            router.push(`?${sortRatingParams.toString()}`, {scroll : false})
            return setMovieData(allData)
        }
        // Boş bırakılan kutu sınır koymasın
        const min = minRating ? Number(minRating) : -Infinity
        const max = maxRating ? Number(maxRating) : Infinity

        // Filter Rating
        let filterRating = allData.filter(item => item.rating >= min && item.rating <= max)
        setMovieData(filterRating)

        minRating ? sortRatingParams.set("sortRatingMin", minRating) : sortRatingParams.delete("sortRatingMin")
        maxRating ? sortRatingParams.set("sortRatingMax", maxRating) : sortRatingParams.delete("sortRatingMax")
        router.push(`?${sortRatingParams.toString()}`, {scroll : false})
   
    }

   // UseEffect Year and Rating
   useEffect(() => {

    const yeatTimer = setTimeout(() => {
         sortYear();
    }, 500)
   
    return () => clearTimeout(yeatTimer)
   },[minYear, maxYear])

   useEffect(() => {

    const ratingTimer = setTimeout(() => {
        sortRating()
    }, 500)
    
    return () => clearTimeout(ratingTimer)

   },[minRating, maxRating])



   // Sayfalama: sayfa sayısı film sayısına göre hesaplanır
   const PAGE_SIZE = 10
   const totalPages = Math.max(1, Math.ceil(movieData.length / PAGE_SIZE))

   const goToPage = (page) => {
        const pageParams = new URLSearchParams(searchParams.toString());
        pageParams.set("page", page);
        router.push(`?${pageParams.toString()}`, { scroll: false });
        setCurrentPage(page)
   }

   // Filtre sonrası film sayısı azalırsa ve olmayan bir sayfadaysak 1. sayfaya dön
   useEffect(() => {
        if (currentPage > totalPages) {
            setCurrentPage(1)
        }
   }, [totalPages])

    return(
    <div className="filmList">

    

        <div className="filmBar">
            <h3>Film Listesi</h3>
            
            <div className="searchBar">
                <div className="input-group mb-3">
                <input value={searchValue} onChange={search} type="text" className="form-control searchInput" placeholder="Film Ara" aria-label="Recipient’s username" aria-describedby="button-addon2" />
                <button onClick={searchButton} className="btn btn-outline-secondary" type="button" id="button-addon2"><Search/></button>
            </div>
                
            </div>
        </div>

        <div className="movies">
            <div className="filterMenü">
                <h3 style={{fontSize : '20px', marginTop : '20px', paddingInline : '10px'}}>Filtreleme Ölçütü</h3>
                
                <div className="filterType">
                            <ul>
                                {genreList?.map((item, index) => {
                                   
                                    return(
                                    <div key={index} className="typeMovie">
                                        <input  value={item.slug}  onChange = {changeGen} checked={selectedGen.includes(item.slug)} type="checkbox"/>
                                        <li className="typeFilterMovie">{item.nameTr}</li>
                                    </div>
                                    )
                                })}

                            </ul>
                </div>

                    <select value={sortValue}  onChange={place} className="form-select sortChange" aria-label="Default select example">
                        <option value="-popularity">Sırala</option>
                        <option value="-rating">Azalan Puan</option>
                        <option value="+rating">Artan Puan</option>
                        <option value="-year">Azalan Yıl</option>
                        <option value="+year">Artan Yıl</option>
                        <option value="-popularity"> Azalan Popülerlik</option>
                        <option value="+popularity"> Artan Popülerlik</option>
                        <option value="title">Alfabetik</option>
                    </select>


                <div className="yearAndRatingSort">
                    <div className="yearSort">
                        <div className="yearHeader">
                            <h4>Yıl</h4>
                        </div>
                            <div className="sortYearİnside">

                                <div className="SortMin">
                                    <label htmlFor="min">En Az</label>
                                    <input value={minYear} placeholder = "1972" onChange={(e) => {
                                    setMinYear(e.target.value)}} className="sortInput" type="number" />

                                </div>
                                
                                <div className="SortMax">
                                    <label htmlFor="max">En Fazla</label>
                                    <input value={maxYear} placeholder="2026" onChange={(e) => {setMaxYear(e.target.value)} } className="sortInput" type="number" />

                                </div>
                                
                            </div>
                                
                    </div>

                    <div className="ratingSort">
                        <div className="ratingHeader">
                                <h4>Puan</h4>
                        </div>
                            
                            <div className="sortYearİnside">
                                <div className="SortMin">
                                    <label htmlFor="min">En Az</label>
                                    <input value={minRating} placeholder="0" onChange={(e) => {setMinRating(e.target.value)}} className="sortRatingInput" type="number" />

                                </div>

                                <div className="SortMax">
                                    
                                    <label htmlFor="SortMax">En Fazla</label>
                                    <input value={maxRating} placeholder="10" onChange={(e) => {setMaxRating(e.target.value)} } className="sortRatingInput" type="number" />
                                </div>
                                
                                
                            </div>
                                


                    </div>
                </div>
            </div>

            <div className="moviesList">

                {movieData.length === 0 ? <h2 style={{color : 'white'}}>Film Bulunamadı</h2> : 
                movieData.slice((currentPage - 1) * 10, currentPage * 10).map((item , index) => {
                   
                   return(
                   <LoadingLink className="link" href = {`/movie/${item.slug}`} key = {index}><div className="poster">
                    <Image  src={item.posterUrl} alt="poster" width={800} height={175} />
                    {/*Image Location */}
                    
                   
                        <div className="movieİnfo">
                            <h4  className="MovieTitle">{item.title}</h4>
                            <p className="MovieYear">{item.year}</p>
                            <p className="MoviePuan">{item.rating}</p>
                            <p className="MovieType">{item?.genreDetails.map(g => g.nameTr).join(" , ")}</p>

                        </div>    
                    </div></LoadingLink>
                   ) 
                })}

                                          
                    
                
            </div>

        </div>
        

            {totalPages > 1 && (
            <div className="pagination">
                <ul className="paginationList">
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                        <button
                            key={page}
                            onClick={() => goToPage(page)}
                            className={`paginationItem ${page === currentPage ? "active" : ""}`}
                        >
                            {page}
                        </button>
                    ))}
                </ul>
            </div>
            )}  
    </div>
    )
}
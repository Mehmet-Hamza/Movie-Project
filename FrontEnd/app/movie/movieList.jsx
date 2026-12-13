"use client"

import { API_URL } from "@/lib/site"
import "./movies.css"
import { Search } from 'lucide-react';
import  Image  from "next/image";
import LoadingLink from "@/components/LoadingLink.jsx"
import { useEffect, useState } from "react";
import {useRouter , useSearchParams} from "next/navigation"
import { useLanguage } from "@/components/LanguageProvider"
import { genreName, genreList as joinGenres } from "@/lib/i18n"



export default function Movies({allData, genreList}){

    const router = useRouter();
    const searchParams = useSearchParams();
    const { lang, t } = useLanguage();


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
    // Query params are strings ("2"), the page number needs to be a number
    const [currentPage , setCurrentPage] = useState(Number(searchParams.get("page")) || 1)
    

    
    const search = (e) => {
        
        setSearchValue(e.target.value)
    }


// Debounce the search so we don't fire a request on every keystroke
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
                const res = await fetch(`${API_URL}/movies?search=${encodeURIComponent(searchValue.trim())}&limit=100`);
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
   
   const searchButton = async () => {

     if (!searchValue.trim()){
        setSelectedGen([]);
        
        return setMovieData(allData)
    }
        
    try {
        const res = await fetch(`${API_URL}/movies?search=${encodeURIComponent(searchValue.trim())}&limit=100`);
        const data = await res.json();
        setMovieData(data.data ?? [])
    } catch (error) {
        console.error(error)
    }

   }
   

   // Genre checkboxes
   const changeGen = (e) => {
        const slug = e.target.value;
        const checked = e.target.checked;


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
        

        
        try {
            const res = await fetch(`${API_URL}/movies?sort=${encodeURIComponent(value)}&limit=100`)
            const data = await res.json()
            setMovieData(data.data ?? [])
        } catch (error) {
            console.error(error)
        }
    
        
   }

   

   const sortYear = () => {

    const sortYearParams = new URLSearchParams(searchParams.toString())

    
        if(!minYear && !maxYear){
            sortYearParams.delete("sortMin")
            sortYearParams.delete("sortMax")
            router.push(`?${sortYearParams.toString()}`,{scroll:false})
            return setMovieData(allData)
            
        }

        // An empty box means "no limit" on that side
        const min = minYear ? Number(minYear) : -Infinity
        const max = maxYear ? Number(maxYear) : Infinity

        let filterYears = allData.filter(item => item.year >= min && item.year <= max)
        setMovieData(filterYears)

        minYear ? sortYearParams.set("sortMin", minYear) : sortYearParams.delete("sortMin")
        maxYear ? sortYearParams.set("sortMax", maxYear) : sortYearParams.delete("sortMax")
        router.push(`?${sortYearParams.toString()}` ,{scroll : false})

   }
   

   const sortRating = () => {

    const sortRatingParams = new URLSearchParams(searchParams.toString())

    if(!minRating && !maxRating){

            sortRatingParams.delete("sortRatingMin")
            sortRatingParams.delete("sortRatingMax")
            router.push(`?${sortRatingParams.toString()}`, {scroll : false})
            return setMovieData(allData)
        }
        // Same as years: empty box = no limit
        const min = minRating ? Number(minRating) : -Infinity
        const max = maxRating ? Number(maxRating) : Infinity

        let filterRating = allData.filter(item => item.rating >= min && item.rating <= max)
        setMovieData(filterRating)

        minRating ? sortRatingParams.set("sortRatingMin", minRating) : sortRatingParams.delete("sortRatingMin")
        maxRating ? sortRatingParams.set("sortRatingMax", maxRating) : sortRatingParams.delete("sortRatingMax")
        router.push(`?${sortRatingParams.toString()}`, {scroll : false})
   
    }

   // Wait until the user stops typing before filtering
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



   // Client-side pagination, 10 movies per page
   const PAGE_SIZE = 10
   const totalPages = Math.max(1, Math.ceil(movieData.length / PAGE_SIZE))

   const goToPage = (page) => {
        const pageParams = new URLSearchParams(searchParams.toString());
        pageParams.set("page", page);
        router.push(`?${pageParams.toString()}`, { scroll: false });
        setCurrentPage(page)
   }

   // Filters can shrink the list; jump back to page 1 if the current page no longer exists
   useEffect(() => {
        if (currentPage > totalPages) {
            setCurrentPage(1)
        }
   }, [totalPages])

    return(
    <div className="filmList">

    

        <div className="filmBar">
            <h1>{t.list.title}</h1>
            
            <div className="searchBar">
                <div className="input-group mb-3">
                <input value={searchValue} onChange={search} type="text" className="form-control searchInput" placeholder={t.list.search} aria-label={t.list.search} />
                <button onClick={searchButton} className="btn btn-outline-secondary" type="button" aria-label={t.list.search}><Search/></button>
            </div>
                
            </div>
        </div>

        <div className="movies">
            <div className="filterMenü">
                <h3 style={{fontSize : '20px', marginTop : '20px', paddingInline : '10px'}}>{t.list.filterBy}</h3>
                
                <div className="filterType">
                            <ul>
                                {genreList?.map((item, index) => {
                                   
                                    return(
                                    <div key={index} className="typeMovie">
                                        <input id={`genre-${item.slug}`} value={item.slug} onChange={changeGen} checked={selectedGen.includes(item.slug)} type="checkbox"/>
                                        <li className="typeFilterMovie"><label htmlFor={`genre-${item.slug}`}>{genreName(item, lang)}</label></li>
                                    </div>
                                    )
                                })}

                            </ul>
                </div>

                    <select value={sortValue}  onChange={place} className="form-select sortChange" aria-label={t.list.sort.default}>
                        <option value="">{t.list.sort.default}</option>
                        <option value="-rating">{t.list.sort.ratingDesc}</option>
                        <option value="+rating">{t.list.sort.ratingAsc}</option>
                        <option value="-year">{t.list.sort.yearDesc}</option>
                        <option value="+year">{t.list.sort.yearAsc}</option>
                        <option value="-popularity">{t.list.sort.popularityDesc}</option>
                        <option value="+popularity">{t.list.sort.popularityAsc}</option>
                        <option value="title">{t.list.sort.title}</option>
                    </select>


                <div className="yearAndRatingSort">
                    <div className="yearSort">
                        <div className="yearHeader">
                            <h4>{t.list.year}</h4>
                        </div>
                            <div className="sortYearİnside">

                                <div className="SortMin">
                                    <label htmlFor="yearMin">{t.list.min}</label>
                                    <input id="yearMin" value={minYear} placeholder = "1972" onChange={(e) => {
                                    setMinYear(e.target.value)}} className="sortInput" type="number" />

                                </div>
                                
                                <div className="SortMax">
                                    <label htmlFor="yearMax">{t.list.max}</label>
                                    <input id="yearMax" value={maxYear} placeholder="2026" onChange={(e) => {setMaxYear(e.target.value)} } className="sortInput" type="number" />

                                </div>
                                
                            </div>
                                
                    </div>

                    <div className="ratingSort">
                        <div className="ratingHeader">
                                <h4>{t.list.rating}</h4>
                        </div>
                            
                            <div className="sortYearİnside">
                                <div className="SortMin">
                                    <label htmlFor="ratingMin">{t.list.min}</label>
                                    <input id="ratingMin" value={minRating} placeholder="0" onChange={(e) => {setMinRating(e.target.value)}} className="sortRatingInput" type="number" />

                                </div>

                                <div className="SortMax">
                                    
                                    <label htmlFor="ratingMax">{t.list.max}</label>
                                    <input id="ratingMax" value={maxRating} placeholder="10" onChange={(e) => {setMaxRating(e.target.value)} } className="sortRatingInput" type="number" />
                                </div>
                                
                                
                            </div>
                                


                    </div>
                </div>
            </div>

            <div className="moviesList">

                {movieData.length === 0 ? <h2 style={{color : 'white'}}>{t.list.empty}</h2> : 
                movieData.slice((currentPage - 1) * 10, currentPage * 10).map((item , index) => {
                   
                   return(
                   <LoadingLink className="link" href = {`/movie/${item.slug}`} key = {index}><div className="poster">
                    <Image  src={item.posterUrl} alt={t.common.poster(item.title)} width={800} height={175} />
                    
                   
                        <div className="movieİnfo">
                            <h4  className="MovieTitle">{item.title}</h4>
                            <p className="MovieYear">{item.year}</p>
                            <p className="MoviePuan">{item.rating}</p>
                            <p className="MovieType">{joinGenres(item.genreDetails, lang)}</p>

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
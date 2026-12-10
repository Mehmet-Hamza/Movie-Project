"use client"

import { useEffect, useState } from "react";
import Image from "next/image";
import "./homePage.css";
import Link from 'next/link'
import LoadingLink from "@/components/LoadingLink.jsx"




function Movie({featData,popApi , newApi, scorApi, typeApi , backMov,stateRes}){
    

    const [scorMovie , scorSetMovie] = useState(scorApi)
    const [newMovie , newSetMovie] = useState(newApi)
    const [popMovie , setPopMovie] = useState(popApi)
    const [movie , setMovie] = useState(featData);
    const [index , setİndex] = useState(0);
    const [filtered , setFilter] = useState([])
    const [showAll, setShowAll] = useState(false)
    const [FilterFilmTür , SetFilterFilmTür] = useState([])
  

    console.log(stateRes)

    

useEffect(() => {

    let filterData = typeApi.data.filter(element => {
        return element.nameTr.includes("Aksiyon") || element.nameTr.includes("Komedi") || element.nameTr.includes("Korku") || element.nameTr.includes("Romantik");
    });

    setFilter(filterData)
    window.scrollTo(0,0)
   

}, [])


    

    const  typeButton = () =>{
       setShowAll(prev => !prev )
    }

    

   
  
    return(
    <>
   
   
    <div className="homePage">
        <div className="featured">

             <video 
        key = {index}
        src={backMov[index].videoUrl} 
        autoPlay 
        muted 
         
        playsInline 
        onEnded={() => setİndex(prev => (prev + 1) % (movie.length || 1 ))}
        className="kapsayici-video"
/>


            <div className="header-text-card">
          <h2 style={{position : 'relative' , zIndex : '10', fontWeight : '600'}}>Öne Çıkan Filmler</h2>
        </div>

          <div>
            {movie[index]?.posterUrl && (
              <LoadingLink key={index} href={`/movie/${movie[index].slug}`}><Image quality={95} className="sliderImg" src={featData[index].posterUrl} alt="headerPhoto" width={400} height={400}/></LoadingLink>

              )}
              <div className="dialog-Text">
                  <p>{`${movie[index]?.title}`}</p>
                  
              </div>
          </div>

        </div>
        <div className="films">
          <div className="popularFilms">
                    <div className="films-text">
                        <h3>Popüler Filmler</h3>
                    </div>
                          <div  className="filmCard">
                              <ul className="filmRow">
                                
                                {popMovie.data.map((item, index) => {
                                    return(
                                        <LoadingLink  key={index} href={`/movie/${item.slug}`}><li ><Image className="filmsImage" src = {item.posterUrl} width = {70} height = {70} alt= "popularPhoto"/></li></LoadingLink> 
                                    )
                                })}
                              </ul>
                          </div>

                          
              </div>

              <div className="NewFilms">
                    <div className="films-text">
                        <h3>Yeni Çıkanlar</h3>
                    </div>

                        <div className="filmCard">
                          <ul className="filmRow">
                            {newMovie.data.map((item , index) => {
                                return(
                                    <LoadingLink key = {index} href={`/movie/${item.slug}`}><li><Image className="filmsImage" alt = "newMovie" src = {item.posterUrl} width = {70} height = {70}/></li></LoadingLink>
                                )
                            })}
                          </ul>
                        </div>
              </div>

              <div className="En-Yuksek">
                    <div className="films-text">
                          <h3>En Yüksek Puanlı</h3>
                    </div>

                        <div className="filmCard">
                          <ul className="filmRow">
                            {scorMovie.data.map((item , index) => {
                                return(
                                <LoadingLink  key = {index } href={`/movie/${item.slug}`}><li><Image className="filmsImage" alt = "scorMovie" src = {item.posterUrl} width = {70} height = {70}/></li> </LoadingLink>
                                )
                            })}
                          </ul>
                        </div>
              </div>
        </div>
    
    <div className="filmTypes">
              <div className="filmTypeText">
                <h1>Film Türleri</h1>
              </div>

              <div className="typeCard" >
                <div className="scrollCard">
                {filtered.map((item , index) => {
                    return(

                    <div key={index} className="typeItem">
                        <h3 className="typeText">{`${item.nameTr}`}</h3>
                        
                        <LoadingLink href = {`/movie?genre=${item.slug}&page=1`}><div className="img1"><Image style={{borderRadius :'15px'}} alt = "typePhoto" src={item.coverUrl} width = {350} height = {200}/></div></LoadingLink>
                    
                    </div>
                        
                    )
                })}
                
                {showAll && (
                    typeApi.data.map((element, index) => {
                        return (
                            <div key={index} className="typeItem">
                                <h3 className="typeText">{element.nameTr}</h3>

                                <LoadingLink href={`/movie?genre=${element.slug}&page=1`}>
                                    <div className="img1">
                                        <Image
                                            alt="typePhoto"
                                            src={element.coverUrl}
                                            width={350}
                                            height={200}
                                        />
                                    </div>
                                </LoadingLink>
                            </div>
                        )
                    })
                )}
                          
             
              <button className="buttonMore"  onClick ={typeButton} >{showAll === true ? "Daha az Göster" : "Daha Fazla Göster"}</button>  
             
              </div>
              </div>
              
        </div>

        <div className="Statics">
            <div>
                <div className="head">
                    <h3>Toplam Film</h3>
                

                    <h3>{stateRes.data.totals.movies}</h3>
                </div>
            </div>

            <div>

                <div className="head">
                    <h3>Toplam Kullanıcı</h3>
                

                
                    <h3>{stateRes.data.totals.users}</h3>
                </div>

            </div>

            <div>

                  <div className="head">
                    <h3>Toplam Yorum</h3>
                    <h3>{stateRes.data.totals.comments}</h3>
                </div>


            </div>
        </div>
    
    </div>

    
    </>
    )

}
export default Movie
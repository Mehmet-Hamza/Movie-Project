"use client"

import { BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts'
import { Heart, Star, Pencil , Trash } from 'lucide-react';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import Swal from 'sweetalert2'
import { redirect  } from 'next/navigation';
import { useRouter } from 'next/navigation';
import { ResponsiveContainer } from "recharts";

export default function ScoreGraphic({distribution, id, similarMovies, liked , token, populated , watchList, myRating , dataComment, user}) {


    const Router = useRouter();

const [showSpoiler, setShowSpoiler] = useState({});
const [isLiked , setİsLiked] = useState(liked)
const [isLikedComment , setİsLikedComment] = useState(() => {

    const inital = {};
    dataComment.forEach(comment => {
        inital[comment.id] = comment.isLikedByMe
    });
    return inital;

  }) 
    const [isFavorites, setİsFavorite] = useState(populated)
    const [isWatched, setİsWatched] = useState(watchList)
    const [rating , setRating] = useState(myRating)
    const [hover, setHover] = useState(0);
    const [writeComment , setCommentWrite] = useState("")
    const [currentMes,setCurrentMes] = useState(dataComment)
    const [commentResponse, setCommentResponse] = useState("")
   
    
 

    const likeButton = async () => {

        if(!token){
            redirect("/login")
        }
        
        const likeFetch = await fetch(`http://localhost:4000/api/movies/${id}/like/toggle`,{
        method : "POST",
        headers : {'Content-Type' : 'application/json' , 'Authorization' : `Bearer ${token}`},
        body : JSON.stringify({
            isLiked : true
        })
    });

    const data = await likeFetch.json()
    

    if(data.data.isLiked){
        setİsLiked(true)
    }
    else {
        setİsLiked(false)
    }
    
        
}

const popularButton = async () => {

    if(!token){
            redirect("/login")
        }

    const PopFetch = await fetch(`http://localhost:4000/api/movies/${id}/favorite/toggle`,{
        method : "POST",
        headers : {'Content-Type' : 'application/json' , 'Authorization' : `Bearer ${token}`},
        body : JSON.stringify({
            isFavorite : true
        })

    })

    const popularData = await PopFetch.json();

    if(popularData.data.isFavorite){
        setİsFavorite(true)
    }
    else {
        setİsFavorite(false)
    }

}
   

    

    // Fetch request to add the movie to the watchlist
    const WatchListAdd = async () => {
        
        if(!token){
            redirect("/login")
        }
        
        const fetchWatchListAdd = await fetch(`http://localhost:4000/api/movies/${id}/watchlist/toggle`,{
            method: "POST",
            headers: {
                "Content-Type": "application/json", "Authorization" : `Bearer ${token}`
                
                
            },
            body: JSON.stringify({
                
                isInWatchlist: true

            })
        })
        const result = await fetchWatchListAdd.json();
        console.log(result);

        if(result.data.isInWatchlist){
            setİsWatched(true)
        }
        else{
            setİsWatched(false)
         }
    }

        const ratings = async(selectScore) => {

            if(!token){
            redirect("/login")
        }
            
        
            const ratingData = await fetch(`http://localhost:4000/api/movies/${id}/rate` , {
                method : "POST",
                headers : {'Content-Type' : 'application/json' , 'Authorization' : `Bearer ${token}`},
                body : JSON.stringify({
                    score : selectScore
                    
                })

            })
            const ratData = await ratingData.json();
            console.log(ratData)

            if(!ratingData){
                console.log("puan kaydedilmedi")
                return;
            }
            
            setRating(selectScore)

         
        }

        
        const commentLikeButton = async (commentId) => {
        
        if(!token){
            redirect("/login")
        }

            const comLike = await fetch(`http://localhost:4000/api/comments/${commentId}/like`,{
                method : "POST",
                headers : {'Content-Type' : 'application/json' , 'Authorization' : `Bearer ${token}`},
                body : JSON.stringify({
                    isLikedByMe : true
                })
            })

            console.log(dataComment[0])
            console.log(commentId)
            
            const dataCom = await comLike.json()
            console.log(dataCom)

      
            setİsLikedComment(prev => ({...prev, [commentId] : dataCom.data.isLikedByMe}))
        }



       
        const writeMessage = async () => {
        
            if(!token){
            redirect("/login")
        }
         
         
            const write = await fetch(`http://localhost:4000/api/movies/${id}/comments`,{
                    method : "POST",
                    headers : {'Content-Type' : 'application/json' , 'Authorization' : `Bearer ${token}`},
                    body : JSON.stringify({
                    content : writeComment
                   
                })

            })

            const writeData = await write.json()
            console.log([writeData])

            
            setCurrentMes(prev => [...prev , writeData.data])

            Router.refresh()
            
            
 
        }   


        const commentDelete = async(commentId) => {
        
            if(!token){
            redirect("/login")
        }
        
            const deleteFetch = await fetch(`http://localhost:4000/api/comments/${commentId}`,{
                method : "DELETE",
                headers : {'Content-Type' : 'application/json' , 'Authorization' : `Bearer ${token}`}
            })

            
            setCurrentMes(prev => prev.filter(comment => comment.id !== commentId))
            Router.refresh()
        }

        const patch = async (content, patchID) => {
        
            if(!token){
            redirect("/login")
        }
            

            const { value: newText } = await Swal.fire({
                text : "Yorum Düzenleme",
                input : "text",
                inputValue : content,
                showCancelButton: true,
                confirmButtonText: 'Kaydet',
                cancelButtonText: 'İptal'
            });

            if(newText){
            const patched = await fetch(`http://localhost:4000/api/comments/${patchID}`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ content: newText })
             });
            
             const  patchData = await patched.json()
             if (patched.ok) {
                setCurrentMes(prev =>
                    prev.map(comment =>
                        comment.id === patchID
                            ? { ...comment, content: patchData.data.content }
                : comment
                )
             );
            }
              
            }
        }

        const commentResponsed = async (content) => {

        if(!token){
            redirect("/login")
        }

            
            const resData = await fetch(`http://localhost:4000/api/movies/${id}/comments`,{
                method : "POST",
                headers : {'Content-Type': 'application/json', 'Authorization': `Bearer ${token}`},
                body : JSON.stringify({
                    content : commentResponse,
                    parentId : content  
                })
            })
            const responseData = await resData.json()
            console.log(responseData)
            console.log(currentMes);
            Router.refresh()
           
        }

        const responseDelete = async (commentId) => {

            const deleteRes = fetch(`http://localhost:4000/api/comments/${commentId}`,{
                method : "DELETE",
                headers : {'Content-Type' : 'application/json' , 'Authorization' : `Bearer ${token}`}

            })

            Router.refresh()
            
        }
            
        useEffect(() => {
            setCurrentMes(dataComment)
        },[dataComment])
      

            return(
            <>
               <div className="distributionGraph">
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={distribution}>
                            <Bar dataKey="count" fill="#e0a458" name="Oy Sayısı" radius={[4, 4, 0, 0]} />
                            <XAxis dataKey="score" stroke="#8b909a" />
                            <YAxis stroke="#8b909a" />
                            <Tooltip cursor={{ fill: "rgba(255,255,255,0.05)" }} contentStyle={{ backgroundColor: "#24272e", border: "1px solid #33373f", borderRadius: 8 }} labelStyle={{ color: "#f1f1f1" }} itemStyle={{ color: "#e0a458" }} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            
            <div className="likeAndPopuler">

                <div className="likeButton">
                    <button className="likeButtonAndPopular buttons like" onClick={likeButton}><Heart fill={isLiked ? 'red' : 'none'} color={isLiked ? "red" : "currentColor"}/></button>
                  
                    <button className="likeButtonAndPopular buttons popular" onClick={popularButton}><Star fill={isFavorites ? 'purple' : 'none'} color={isFavorites ? 'purple' : 'currentColor'}/></button>
                </div>
               

                <div className="watchListAdd">
                    <button className="watchListButton" onClick={WatchListAdd}>{isWatched ? "İzleme Listesinden Çıkar" : "İzleme Listesine Ekle"}</button>
                </div>
            </div>

                <div>
                    <div className='RatingHeader'>
                        <h2>Filme 10 Üzerinden Puan Ver</h2>
                    </div>

                    <div className='ratingStar'>
                        {[1,2,3,4,5,6,7,8,9,10].map((item, index) => {
                            return(
                           
                               <button 
                                    key={item} 
                                    type="button"
                                    style={{ background: "none", border: "none", cursor: "pointer", padding: "2px" }}
                                    
                                    onClick={() => ratings(item)}
                                    onMouseEnter={() => setHover(item)} 
                                    onMouseLeave={() => setHover(0)}
                                >
                                    <Star 
                                        fill={item <= (hover || rating) ? "gold" : "none"} 
                                        color={item <= (hover || rating) ? "gold" : "currentColor"}  
                                    />
                                </button>
                                
                            
                            )
                        
                        })}
                    </div>

                    <div className="comments">
                        <div className="commentHeader">
                            <h2>Yorumlar</h2>
                        </div>

                    <div className="commentCard">
                        
                        <div className='Card'>
                            {currentMes.map((item, index) => {

                               console.log(item)
                                return(
                                    
                                    <div key={index} className='users'>
                                        <div className='user'>
                                            <Image style = {{border : '1px solid black', borderRadius : '50px', backgroundColor : '#F9F9F9'}}src={item.user.avatar} width={60} height={60} alt='userPhoto' /><h3>{item?.user.fullName}</h3>
                                        </div>
                                    
                                    
                                        <div className='commentContext'>
                                            {item.spoiler && !showSpoiler[item.id] ? (
                                                <div>
                                                    <h3>Spoiler İçerir</h3>
                                                    <button className='spoilerBtn' onClick={() => setShowSpoiler(prev => ({...prev,[item.id]: true}))}>Yine de göster</button>    
                                                </div>) : <p>{item?.content}</p>}

                                            <div className='otherCommentRes'>
                                                {item?.replies.map((element,index) => {
                                                    console.log(element)
                                                        return(
                                                        <div key={index}>
                                                            
                                                            <Image src={element.user.avatar} width={50} height={50} alt='avatarPhoto' /> <h5>{element.user.fullName}</h5>
                                                            {<p>{element.content}</p>}
                                                            {<p style={{opacity : '0.5', fontWeight : '600', fontSize : '10px'}}>{new Date(element.createdAt).toLocaleDateString('tr')}</p>}
                                                            
                                                           
                                                            {user === element.user.username && (
                                                                <button onClick={() => {responseDelete(element.id)} }>SİL</button>
                                                            )}
                                                            
                                                        </div>
                                                        )
                
                                                })}
                                            </div>
                                        </div>

                                        

                                        <div className='commentLike'>
                                                <button  className = "buttons" onClick={() => {commentLikeButton(item.id)}}><Heart size={30} fill={isLikedComment[item.id] ? "red" : "none"} color={isLikedComment[item.id] ? 'red' : 'currentColor'} /></button>
                                        </div>

                                        <div className='commentRes'>
                                        
                                            <div className='response'>
                                                <textarea className='responseInput' placeholder = {"Cevapla"}onChange={(e) => {const comm = e.target.value ; setCommentResponse(comm)}} name="commentRes" id="comment"></textarea>
                                                
                                            </div>

                                            <div className='responseButtonCard'>
                                                <button className='responseButton' onClick={() => {commentResponsed(item.id)}}>Gönder</button>
                                            </div>
                                        </div>
                                      

                                        {user === item.user.username && (<div className='MyComment'>
                                            <button onClick={() => {patch(item.content, item.id)}}> <Pencil /></button>
                                            <button onClick={() => {commentDelete(item.id)}}> <Trash /></button>
                                        </div>)}

                                        <div className='commentDate'>
                                            
                                            <p>{new Date(item.createdAt).toLocaleDateString('tr')}</p>
                                        </div>
                                    </div>
                                    
                                )
                            })}
                            <div className='commentWriteCard'>
                                <input onChange={(e) => {setCommentWrite(e.target.value)}} type="text" placeholder='Bir Yorum Yaz !' className='ComInput'/>
                                <button className='comButton' onClick={writeMessage}>Gönder</button>
                            </div>
                        </div>
                    </div>
                </div>
                </div>
        
           

            </>

            )
    
}
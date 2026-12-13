"use client"

import { API_URL } from "@/lib/site"
import { BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts'
import { Heart, Star, Pencil , Trash } from 'lucide-react';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import Swal from 'sweetalert2'
import { useRouter } from 'next/navigation';
import { ResponsiveContainer } from "recharts";
import { useLanguage } from '@/components/LanguageProvider';
import { formatDate } from '@/lib/i18n';

// Deleted accounts come back without an avatar, so fall back to a generated one
// instead of rendering an <img> with an empty src.
const avatarOf = (user) =>
    user?.avatar || `https://api.dicebear.com/9.x/avataaars/svg?seed=${encodeURIComponent(user?.username ?? "user")}`

export default function ScoreGraphic({distribution, id, liked , token, populated , watchList, myRating , dataComment, user}) {


    const Router = useRouter();
    const { lang, t } = useLanguage();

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
    // One reply box per comment: { [commentId]: text }
    const [responses, setResponses] = useState({})


    // Shared fetch wrapper for every button on this page.
    // Guests and expired sessions go to /login (redirect() doesn't work in click handlers,
    // so router.push it is). Returns null on any error so callers can just bail out.
    const api = async (path, options = {}) => {
        if (!token) {
            Router.push("/login")
            return null
        }
        try {
            const res = await fetch(`${API_URL}${path}`, {
                ...options,
                headers : {'Content-Type' : 'application/json' , 'Authorization' : `Bearer ${token}`},
            })
            if (res.status === 401) {
                Router.push("/login")
                return null
            }
            const json = await res.json()
            if (!res.ok) {
                // Backend messages are Turkish only, English users get the generic one
                const detail = json?.error?.details?.[0]?.message || json?.error?.message
                Swal.fire({ icon: "error", text: (lang === "tr" && detail) || t.common.failed })
                return null
            }
            return json
        } catch {
            Swal.fire({ icon: "error", text: t.common.serverDown })
            return null
        }
    }


    const likeButton = async () => {
        const data = await api(`/movies/${id}/like/toggle`, { method : "POST" })
        if (data) setİsLiked(data.data.isLiked)
    }

    const popularButton = async () => {
        const data = await api(`/movies/${id}/favorite/toggle`, { method : "POST" })
        if (data) setİsFavorite(data.data.isFavorite)
    }

    const WatchListAdd = async () => {
        const data = await api(`/movies/${id}/watchlist/toggle`, { method : "POST" })
        if (data) setİsWatched(data.data.isInWatchlist)
    }

    const ratings = async (selectScore) => {
        const data = await api(`/movies/${id}/rate`, {
            method : "POST",
            body : JSON.stringify({ score : selectScore })
        })
        if (data) {
            setRating(selectScore)
            Router.refresh() // update the rating chart
        }
    }

    const commentLikeButton = async (commentId) => {
        const data = await api(`/comments/${commentId}/like`, { method : "POST" })
        if (data) setİsLikedComment(prev => ({...prev, [commentId] : data.data.isLikedByMe}))
    }

    const writeMessage = async () => {
        if (!writeComment.trim()) return

        const data = await api(`/movies/${id}/comments`, {
            method : "POST",
            body : JSON.stringify({ content : writeComment.trim() })
        })
        if (!data) return

        setCommentWrite("")
        Router.refresh()
    }

    const commentDelete = async (commentId) => {
        const { isConfirmed } = await Swal.fire({
            text: t.movie.deleteConfirm,
            icon: "warning",
            showCancelButton: true,
            confirmButtonText: t.movie.delete,
            cancelButtonText: t.movie.deleteKeep,
        })
        if (!isConfirmed) return

        const data = await api(`/comments/${commentId}`, { method : "DELETE" })
        if (!data) return

        setCurrentMes(prev => prev.filter(comment => comment.id !== commentId))
        Router.refresh()
    }

    const patch = async (content, patchID) => {
        if (!token) return Router.push("/login")

        const { value: newText } = await Swal.fire({
            text : t.movie.editComment,
            input : "text",
            inputValue : content,
            showCancelButton: true,
            confirmButtonText: t.common.save,
            cancelButtonText: t.common.cancel
        });

        if (!newText?.trim()) return

        const data = await api(`/comments/${patchID}`, {
            method: 'PATCH',
            body: JSON.stringify({ content: newText.trim() })
        })
        if (!data) return

        setCurrentMes(prev =>
            prev.map(comment =>
                comment.id === patchID ? { ...comment, content: data.data.content } : comment
            )
        );
    }

    const commentResponsed = async (parentId) => {
        const text = responses[parentId]?.trim()
        if (!text) return

        const data = await api(`/movies/${id}/comments`, {
            method : "POST",
            body : JSON.stringify({ content : text, parentId })
        })
        if (!data) return

        setResponses(prev => ({ ...prev, [parentId]: "" }))
        Router.refresh()
    }

    const responseDelete = async (commentId) => {
        const data = await api(`/comments/${commentId}`, { method : "DELETE" })
        if (data) Router.refresh()
    }

    useEffect(() => {
        setCurrentMes(dataComment)
    },[dataComment])


            return(
            <>
               <div className="distributionGraph">
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={distribution}>
                            <Bar dataKey="count" fill="#e0a458" name={t.movie.votes} radius={[4, 4, 0, 0]} />
                            <XAxis dataKey="score" stroke="#8b909a" />
                            <YAxis stroke="#8b909a" />
                            <Tooltip cursor={{ fill: "rgba(255,255,255,0.05)" }} contentStyle={{ backgroundColor: "#24272e", border: "1px solid #33373f", borderRadius: 8 }} labelStyle={{ color: "#f1f1f1" }} itemStyle={{ color: "#e0a458" }} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            
            <div className="likeAndPopuler">

                <div className="likeButton">
                    <button className="likeButtonAndPopular buttons like" onClick={likeButton} aria-label={t.movie.like} aria-pressed={isLiked}><Heart fill={isLiked ? 'red' : 'none'} color={isLiked ? "red" : "currentColor"}/></button>
                  
                    <button className="likeButtonAndPopular buttons popular" onClick={popularButton} aria-label={t.movie.favorite} aria-pressed={isFavorites}><Star fill={isFavorites ? 'purple' : 'none'} color={isFavorites ? 'purple' : 'currentColor'}/></button>
                </div>
               

                <div className="watchListAdd">
                    <button className="watchListButton" onClick={WatchListAdd}>{isWatched ? t.movie.removeFromWatchlist : t.movie.addToWatchlist}</button>
                </div>
            </div>

                <div>
                    <div className='RatingHeader'>
                        <h2>{t.movie.rateTitle}</h2>
                    </div>

                    <div className='ratingStar'>
                        {[1,2,3,4,5,6,7,8,9,10].map((item, index) => {
                            return(
                           
                               <button 
                                    key={item} 
                                    type="button"
                                    style={{ background: "none", border: "none", cursor: "pointer", padding: "2px" }}
                                    
                                    onClick={() => ratings(item)}
                                    aria-label={t.movie.rateStar(item)}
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
                            <h2>{t.movie.comments}</h2>
                        </div>

                    <div className="commentCard">
                        
                        <div className='Card'>
                            {currentMes.map((item, index) => {

                                return(
                                    
                                    <div key={index} className='users'>
                                        <div className='user'>
                                            <Image style = {{border : '1px solid black', borderRadius : '50px', backgroundColor : '#F9F9F9'}}src={avatarOf(item.user)} width={60} height={60} alt={t.movie.avatar(item.user.fullName)} /><h3>{item?.user.fullName}</h3>
                                        </div>
                                    
                                    
                                        <div className='commentContext'>
                                            {item.spoiler && !showSpoiler[item.id] ? (
                                                <div>
                                                    <h3>{t.movie.spoiler}</h3>
                                                    <button className='spoilerBtn' onClick={() => setShowSpoiler(prev => ({...prev,[item.id]: true}))}>{t.movie.showAnyway}</button>    
                                                </div>) : <p>{item?.content}</p>}

                                            <div className='otherCommentRes'>
                                                {item?.replies.map((element,index) => {
                                                        return(
                                                        <div key={index}>
                                                            
                                                            <Image src={avatarOf(element.user)} width={50} height={50} alt={t.movie.avatar(element.user.fullName)} /> <h5>{element.user.fullName}</h5>
                                                            {<p>{element.content}</p>}
                                                            {<p style={{opacity : '0.5', fontWeight : '600', fontSize : '10px'}}>{formatDate(element.createdAt, lang)}</p>}
                                                            
                                                           
                                                            {user === element.user.username && (
                                                                <button onClick={() => {responseDelete(element.id)} }>{t.movie.delete}</button>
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
                                                <textarea className='responseInput' placeholder={t.movie.reply} value={responses[item.id] || ""} onChange={(e) => setResponses(prev => ({ ...prev, [item.id]: e.target.value }))} name="commentRes" maxLength={1000}></textarea>
                                                
                                            </div>

                                            <div className='responseButtonCard'>
                                                <button className='responseButton' onClick={() => {commentResponsed(item.id)}}>{t.movie.send}</button>
                                            </div>
                                        </div>
                                      

                                        {user === item.user.username && (<div className='MyComment'>
                                            <button aria-label={t.movie.edit} onClick={() => {patch(item.content, item.id)}}> <Pencil /></button>
                                            <button aria-label={t.movie.delete} onClick={() => {commentDelete(item.id)}}> <Trash /></button>
                                        </div>)}

                                        <div className='commentDate'>
                                            
                                            <p>{formatDate(item.createdAt, lang)}</p>
                                        </div>
                                    </div>
                                    
                                )
                            })}
                            <div className='commentWriteCard'>
                                <input value={writeComment} onChange={(e) => {setCommentWrite(e.target.value)}} onKeyDown={(e) => { if (e.key === "Enter") writeMessage() }} type="text" placeholder={t.movie.writeComment} className='ComInput' maxLength={1000}/>
                                <button className='comButton' onClick={writeMessage}>{t.movie.send}</button>
                            </div>
                        </div>
                    </div>
                </div>
                </div>
        
           

            </>

            )
    
}
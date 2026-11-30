'use client';
import Link from 'next/link';
import {useRef,useState} from 'react';
import {posterUrl} from './preview';
import {useCinematicNavigation} from './TransitionProvider';
export function Cover({movie,className=''}){
 const url=posterUrl(movie);const [failed,setFailed]=useState('');
 return <div className={`movie-cover ${className}`}>
  {url&&url!==failed?<img src={url} alt={`Póster de ${movie.title}`} loading="lazy" onError={()=>setFailed(url)}/>:<div className="cover-placeholder"><span>VELVET / ARCHIVO</span><div className="cover-orbit"/><strong>{movie.title}</strong><small>{movie.release_date?.slice(0,4)} · CARÁTULA PROVISIONAL</small></div>}
 </div>;
}
export default function PosterCard({movie,favorite,onToggle,index=0}){
 const nav=useCinematicNavigation(),origin=useRef(null),href=`/pelicula/${movie.id}`;
 function open(e){if(!nav||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0)return;e.preventDefault();nav(href,movie,origin.current);}
 return <article className="film-card" style={{'--order':index%8}}><div className="film-art" ref={origin}><Link href={href} onClick={open} aria-label={`Ver ${movie.title}`}><Cover movie={movie}/></Link><button className={`save-film ${favorite?'saved':''}`} type="button" onClick={()=>onToggle(movie)} aria-label={favorite?`Quitar ${movie.title} de favoritos`:`Guardar ${movie.title} en favoritos`} aria-pressed={favorite}>{favorite?'♥':'♡'}</button>{Number.isFinite(movie.vote_average)&&movie.vote_count!==0&&<span className="score">★ {movie.vote_average.toFixed(1)}</span>}</div><Link className="film-name" href={href} onClick={open}>{movie.title}</Link><span className="film-meta">{movie.release_date?.slice(0,4)||'Fecha no disponible'}</span></article>;
}

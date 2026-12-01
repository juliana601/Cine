'use client';
import Link from 'next/link';
import {useEffect,useRef,useState} from 'react';
import {posterUrl,genres} from './preview';
import {requestMovies} from './api';
import {useCinematicNavigation} from './TransitionProvider';
import './poster-interaction.css';
const detailCache=new Map();
function shortSummary(value){const s=(value||'').trim();if(!s)return 'Sinopsis no disponible.';if(s.length<=155)return s;const end=s.lastIndexOf(' ',152);return s.slice(0,end>75?end:152)+'…';}
export function Cover({movie,className='',linked=false}){
 const url=posterUrl(movie),[failed,setFailed]=useState(''),[active,setActive]=useState(false),[detail,setDetail]=useState(null),[loading,setLoading]=useState(false);
 const root=useRef(null),pointer=useRef(''),touchOpen=useRef(false);
 function close(){touchOpen.current=false;setActive(false);}
 function reveal(){window.dispatchEvent(new CustomEvent('velvet-poster-focus',{detail:root.current}));setActive(true);}
 useEffect(()=>{close();setDetail(null);},[movie.id]);
 useEffect(()=>{if(!active)return;function other(e){if(e.detail!==root.current)close();}function outside(e){if(!root.current?.contains(e.target))close();}function key(e){if(e.key==='Escape')close();}window.addEventListener('velvet-poster-focus',other);window.addEventListener('pointerdown',outside);window.addEventListener('scroll',close,{passive:true});window.addEventListener('keydown',key);return()=>{window.removeEventListener('velvet-poster-focus',other);window.removeEventListener('pointerdown',outside);window.removeEventListener('scroll',close);window.removeEventListener('keydown',key);};},[active]);
 useEffect(()=>{if(!active||(movie.overview&&movie.genre_ids?.length)||detail?.id===movie.id)return;const cached=detailCache.get(movie.id);if(cached){setDetail(cached);return;}const abort=new AbortController();setLoading(true);requestMovies({mode:'detail',id:movie.id},abort.signal).then(d=>{if(!abort.signal.aborted&&d.movie){detailCache.set(movie.id,d.movie);setDetail(d.movie);}}).catch(()=>{}).finally(()=>{if(!abort.signal.aborted)setLoading(false);});return()=>{abort.abort();setLoading(false);};},[active,movie.id,movie.overview,movie.genre_ids,detail?.id]);
 const info=detail?.id===movie.id?{...movie,...detail}:movie;
 const labels=(info.genre_ids||[]).map(id=>genres.find(g=>g.id===id)?.name).filter(Boolean);
 function click(e){if(pointer.current!=='touch'&&pointer.current!=='pen')return;if(e.detail===0)return;if(!touchOpen.current||!linked){e.preventDefault();e.stopPropagation();if(touchOpen.current){close();}else{touchOpen.current=true;reveal();}}else close();}
 return <div ref={root} className={`movie-cover ${className}`} data-preview-active={active?'true':undefined} tabIndex={linked?undefined:0} role={linked?undefined:'button'} aria-label={linked?undefined:`Vista previa de ${movie.title}`} aria-pressed={linked?undefined:active}
 onPointerEnter={e=>{if(e.pointerType==='mouse')reveal();}} onPointerLeave={e=>{if(e.pointerType==='mouse')close();}} onPointerDown={e=>{pointer.current=e.pointerType;}} onClickCapture={click} onFocus={e=>{if(!linked&&e.currentTarget.matches(':focus-visible'))reveal();}} onBlur={close} onKeyDown={e=>{if(!linked&&['Enter',' '].includes(e.key)){e.preventDefault();active?close():reveal();}}}>
 <div className="cover-flip"><div className="cover-face cover-front" aria-hidden={active}>
  {url&&url!==failed?<img src={url} alt={`Póster de ${movie.title}`} loading="lazy" onError={()=>setFailed(url)}/>:<div className="cover-placeholder"><span>VELVET / ARCHIVO</span><div className="cover-orbit"/><strong>{movie.title}</strong><small>{movie.release_date?.slice(0,4)} · CARÁTULA PROVISIONAL</small></div>}
 </div><div className="cover-face cover-back" aria-hidden={!active}><span className="cover-archive">VELVET / ARCHIVO</span><strong className="cover-title">{movie.title}</strong><span className="cover-year">{[info.release_date?.slice(0,4),Number.isFinite(info.vote_average)&&info.vote_average>0?`★ ${info.vote_average.toFixed(1)}`:''].filter(Boolean).join(' · ')}</span><span className="cover-genres">{labels.join(' · ')|| (loading?'Cargando género…':'Género no disponible')}</span><span className="cover-summary">{loading&&!info.overview?'Cargando sinopsis…':shortSummary(info.overview)}</span></div></div>
 </div>;
}
export default function PosterCard({movie,favorite,onToggle,index=0}){
 const nav=useCinematicNavigation(),origin=useRef(null),href=`/pelicula/${movie.id}`;
 function open(e){if(!nav||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0)return;e.preventDefault();nav(href,movie,origin.current);}
 return <article className="film-card" style={{'--order':index%8}}><div className="film-art" ref={origin}><Link href={href} onClick={open} aria-label={`Ver ${movie.title}`}><Cover movie={movie} linked/></Link><button className={`save-film ${favorite?'saved':''}`} type="button" onClick={()=>onToggle(movie)} aria-label={favorite?`Quitar ${movie.title} de favoritos`:`Guardar ${movie.title} en favoritos`} aria-pressed={favorite}>{favorite?'♥':'♡'}</button>{Number.isFinite(movie.vote_average)&&movie.vote_count!==0&&<span className="score">★ {movie.vote_average.toFixed(1)}</span>}</div><Link className="film-name" href={href} onClick={open}>{movie.title}</Link><span className="film-meta">{movie.release_date?.slice(0,4)||'Fecha no disponible'}</span></article>;
}

'use client';
import Link from 'next/link';
import {useEffect,useState} from 'react';
import {requestMovies} from './api';
import {backdropUrl,genres,posterUrl} from './preview';
import PosterCard from './PosterCard';
import {useFavorites} from './useFavorites';
import {movieAmbient,DEFAULT_AMBIENT} from './movieAtmosphere';
import './movie-atmosphere.css';
export default function MovieDetail({id}){
 const [movie,setMovie]=useState(null),[source,setSource]=useState(''),[error,setError]=useState(''),[playing,setPlaying]=useState(false),[retry,setRetry]=useState(0);const {favorites,toggle,storageError}=useFavorites();
 useEffect(()=>{const abort=new AbortController();setMovie(null);setError('');setPlaying(false);requestMovies({mode:'detail',id},abort.signal).then(d=>{if(!abort.signal.aborted){setMovie(d.movie);setSource(d.source);}}).catch(e=>{if(!abort.signal.aborted)setError(e.message);});return()=>abort.abort();},[id,retry]);
 useEffect(()=>{window.scrollTo({top:0,behavior:'instant'});},[id]);
 useEffect(()=>{if(movie)document.title=`${movie.title} — VELVET`;},[movie]);
 const [ambient,setAmbient]=useState(DEFAULT_AMBIENT);
 useEffect(()=>{let active=true;setAmbient(DEFAULT_AMBIENT);if(movie)movieAmbient(movie).then(color=>{if(active)setAmbient(color);});return()=>{active=false;};},[movie]);
 const trailer=movie?.videos?.find(v=>v.type==='Trailer'&&v.official)||movie?.videos?.[0];const saved=movie&&favorites.some(m=>m.id===movie.id);
 return <main className="detail-page detail-atmospheric" style={{'--movie-ambient':ambient}}><div className="detail-top"><Link href="/#explorar" scroll={false}>← Volver al catálogo</Link><Link href="/#inicio" scroll={false}>VELVET</Link></div>{error?<div className="empty-state" role="alert"><p>{error}</p><button className="ticket-button" onClick={()=>setRetry(r=>r+1)}>Reintentar</button></div>:!movie?<div className="detail-loading" aria-busy="true"><p>Cargando la película…</p></div>:<>
  <section className="detail-hero" style={backdropUrl(movie)?{'--backdrop':`url("${backdropUrl(movie)}")`}:undefined}><div className="detail-backdrop" aria-hidden="true"/><div className="detail-ambient-halo" aria-hidden="true"/><div className="detail-content"><div className="movie-cover detail-static-cover">
  <img
    src={posterUrl(movie)}
    alt={`Póster de ${movie.title}`}
  />
</div><div><p className="eyebrow"><i/> VELVET / Ficha cinematográfica</p><h1>{movie.title}</h1><div className="detail-meta"><span>{movie.release_date?.slice(0,4)||'—'}</span>{movie.runtime>0&&<span>{movie.runtime} min</span>}{Number.isFinite(movie.vote_average)&&movie.vote_count!==0&&<span>★ {movie.vote_average.toFixed(1)} / 10</span>}</div><p className="detail-genres">{movie.genre_ids?.map(id=>genres.find(g=>g.id===id)?.name).filter(Boolean).join(' · ')}</p><p className="synopsis">{movie.overview||'Sinopsis no disponible en este idioma.'}</p><p className="director"><span>DIRECCIÓN</span> {movie.director||'No disponible'}</p><div className="detail-actions"><button className="ticket-button primary" disabled={!trailer} onClick={()=>setPlaying(true)}>{trailer?'▶ Ver tráiler':'Tráiler no disponible'}</button><button className="ticket-button" aria-pressed={!!saved} onClick={()=>toggle(movie)}>{saved?'♥ Guardada':'♡ Guardar en favoritos'}</button></div>{storageError&&<p role="alert">No se pudo guardar en este navegador.</p>}{source==='preview'&&<p className="data-notice">Vista previa. Conecta TMDB para obtener valoraciones, créditos y tráilers actualizados.</p>}</div></div></section>
  {playing&&trailer&&<section className="catalog-section trailer-section" aria-label="Tráiler"><div className="section-heading"><h2><em>Tráiler</em></h2><button className="ticket-button" onClick={()=>setPlaying(false)}>Cerrar ×</button></div><iframe title={`Tráiler de ${movie.title}`} src={`https://www.youtube-nocookie.com/embed/${trailer.key}?autoplay=1`} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen/><p><a href={`https://www.youtube.com/watch?v=${trailer.key}`} target="_blank" rel="noreferrer">Abrir tráiler en YouTube ↗</a></p></section>}
  <section className="catalog-section cast-section"><p className="eyebrow"><i/> 01 / Créditos</p><h2><em>Reparto</em></h2>{movie.cast?.length?<div className="cast-grid">{movie.cast.map((person,i)=>{const p=typeof person==='string'?{name:person}:person;return <article key={`${p.name}-${i}`}>{p.profile_path&&<img src={`https://image.tmdb.org/t/p/w185${p.profile_path}`} alt="" loading="lazy"/>}<span>{String(i+1).padStart(2,'0')}</span><h3>{p.name}</h3>{p.character&&<p>{p.character}</p>}</article>;})}</div>:<p>Reparto no disponible.</p>}</section>
  <section className="catalog-section related-section"><p className="eyebrow"><i/> 02 / Continúa explorando</p><h2>Otras <em>historias.</em></h2>{movie.recommendations?.length?<div className="film-grid">{movie.recommendations.slice(0,12).map((m,i)=><PosterCard key={m.id} movie={m} index={i} favorite={favorites.some(f=>f.id===m.id)} onToggle={toggle}/>)}</div>:<p>No hay recomendaciones disponibles.</p>}</section>
 </>}<footer className="velvet-footer"><span>VELVET</span><p><a href="https://www.themoviedb.org/"><img className="tmdb-logo" src="https://www.themoviedb.org/assets/2/v4/logos/v2/blue_short-8e7b30f73a4020692ccca9c88bafe5dcb6f8a62a4c6bc55cd9ba82bb2cd95f6c.svg" alt="TMDB" onError={e=>{e.currentTarget.style.display='none';}}/>TMDB</a> · This product uses the TMDB API but is not endorsed or certified by TMDB.</p><Link href="/#explorar" scroll={false}>Volver a explorar ↑</Link></footer></main>;
}

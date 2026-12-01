'use client';
import {useCallback,useEffect,useState} from 'react';
const KEY='velvet-favorites-v1';
function read(){try{const value=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(value)?value.filter(m=>m&&Number.isInteger(m.id)):[];}catch{return [];}}
export function useFavorites(){
 const [favorites,setFavorites]=useState([]),[storageError,setStorageError]=useState(false);
 useEffect(()=>{const update=()=>setFavorites(read());update();window.addEventListener('storage',update);window.addEventListener('velvet-favorites',update);return()=>{window.removeEventListener('storage',update);window.removeEventListener('velvet-favorites',update);};},[]);
 const toggle=useCallback(movie=>{const current=read();const next=current.some(m=>m.id===movie.id)?current.filter(m=>m.id!==movie.id):[...current,{id:movie.id,title:movie.title,release_date:movie.release_date,poster_path:movie.poster_path,vote_average:movie.vote_average,genre_ids:movie.genre_ids,overview:movie.overview,vote_count:movie.vote_count}];try{localStorage.setItem(KEY,JSON.stringify(next));setStorageError(false);setFavorites(next);window.dispatchEvent(new Event('velvet-favorites'));}catch{setStorageError(true);}},[]);
 return {favorites,toggle,storageError};
}

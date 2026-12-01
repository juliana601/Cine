'use client';
import {createContext,useContext,useEffect,useRef,useState} from 'react';
import {usePathname,useRouter} from 'next/navigation';
import {posterUrl} from './preview';
const TransitionContext=createContext(null);
export function useCinematicNavigation(){return useContext(TransitionContext);}
export default function TransitionProvider({children}){
 const router=useRouter(),pathname=usePathname(),last=useRef(pathname),timer=useRef(null),watchdog=useRef(null),busy=useRef(false);const [transition,setTransition]=useState(null);
 useEffect(()=>{if(last.current===pathname)return;last.current=pathname;if(!busy.current)return;clearTimeout(watchdog.current);setTransition(t=>t?{...t,phase:'reveal'}:null);timer.current=setTimeout(()=>{busy.current=false;setTransition(null);},450);},[pathname]);
 useEffect(()=>()=>{clearTimeout(timer.current);clearTimeout(watchdog.current);},[]);
 function navigate(href,movie,origin){
  if(busy.current)return;
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){router.push(href,{scroll:false});return;}
  if(href.split('#')[0]===pathname){router.push(href,{scroll:false});return;}
  const rect=origin?.getBoundingClientRect();const box=rect?{left:rect.left,top:rect.top,width:rect.width,height:rect.height}:null;
  busy.current=true;setTransition({phase:'cover',movie,box});timer.current=setTimeout(()=>{router.push(href,{scroll:false});watchdog.current=setTimeout(()=>{busy.current=false;setTransition(null);},4000);},420);
 }
 return <TransitionContext.Provider value={navigate}>{children}{transition&&<div className={`cinematic-transition ${transition.phase}`} aria-hidden="true"><div className="transition-shutter"/>{transition.movie&&<div className="transition-poster" style={transition.box?{'--from-x':`${transition.box.left}px`,'--from-y':`${transition.box.top}px`,'--from-w':`${transition.box.width}px`,'--from-h':`${transition.box.height}px`}:undefined}>{posterUrl(transition.movie)?<img src={posterUrl(transition.movie)} alt=""/>:<span>{transition.movie.title}</span>}</div>}<div className="transition-mark">VELVET</div></div>}</TransitionContext.Provider>;
}

'use client';
import dynamic from 'next/dynamic';
import {useCallback,useEffect,useLayoutEffect,useRef,useState} from 'react';
import {useCurtainTimeline,syncCurtainScroll} from './animations/useCurtainTimeline';
import {useStagePointer} from './interactions/useStagePointer';
import CurtainTitle from './scenes/curtain/CurtainTitle';
import './curtain.css';
const CurtainStage=dynamic(()=>import('./scenes/curtain/CurtainStage'),{ssr:false});
const labels=['Detrás del telón','Más allá de la pantalla','Galería cinematográfica'];
const wrap=(n,l)=>((n%l)+l)%l;
export default function CurtainExperience({movies,onOpen,active=true}){
 const stage=useRef(null),motion=useRef({open:0,journey:0,x:0,y:0,galleryTarget:0,galleryVisual:0,galleryInteractive:false,dragMoved:false,galleryFocus:null,galleryDragging:false,galleryFocusType:null,galleryFocusBlockedUntil:0}),drag=useRef(null);
 const [mode,setMode]=useState('static'),[ready,setReady]=useState(false),[scene,setScene]=useState(0),[index,setIndex]=useState(0);
 const [lost,setLost]=useState(false),[failed,setFailed]=useState(false),[visible,setVisible]=useState(true);
 const recoveryTimer=useRef(null), routeJumped=useRef(false);
 const onReady=useCallback(()=>setReady(true),[]);
 const onFailure=useCallback(()=>{
  clearTimeout(recoveryTimer.current);
  setReady(false);setScene(0);setLost(false);setFailed(true);setMode('static');
  const m=motion.current;m.galleryInteractive=false;m.galleryFocus=null;m.galleryDragging=false;m.open=0;m.journey=0;
 },[]);
 const onContextLost=useCallback(()=>{
  setLost(true);motion.current.galleryFocus=null;motion.current.galleryDragging=false;
  clearTimeout(recoveryTimer.current);
  recoveryTimer.current=setTimeout(onFailure,8000);
 },[onFailure]);
 const onContextRestored=useCallback(()=>{
  clearTimeout(recoveryTimer.current);setLost(false);setReady(true);
 },[]);
 useEffect(()=>()=>clearTimeout(recoveryTimer.current),[]);
 useEffect(()=>{
  const preference=window.matchMedia('(prefers-reduced-motion: reduce)');
  function select(){clearTimeout(recoveryTimer.current);setReady(false);setLost(false);setFailed(false);setMode(preference.matches?'static':'interactive');}
  select();preference.addEventListener('change',select);return()=>preference.removeEventListener('change',select);
 },[]);
 useEffect(()=>{
  if(!active){setVisible(false);return;}
  const node=stage.current;let inView=true;
  const update=()=>setVisible(inView&&!document.hidden);
  const observer=new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;update();});
  observer.observe(node);update();document.addEventListener('visibilitychange',update);
  return()=>{observer.disconnect();document.removeEventListener('visibilitychange',update);};
 },[active]);
 const interactive=mode==='interactive'&&ready;
 const onScene=useCallback(s=>{setScene(s);motion.current.galleryInteractive=s===2;if(s!==2)motion.current.galleryFocus=null;},[]);
 const trigger=useCurtainTimeline(stage,motion,interactive&&active,onScene);
 useStagePointer(stage,motion,interactive&&active);
 const resetInteraction=useCallback(()=>{
  const m=motion.current;m.galleryFocus=null;m.galleryDragging=false;m.dragMoved=false;m.x=0;m.y=0;
  m.galleryFocusBlockedUntil=performance.now()+400;
  if(drag.current&&stage.current?.hasPointerCapture?.(drag.current.id))stage.current.releasePointerCapture(drag.current.id);
  drag.current=null;
 },[]);
 const jump=useCallback((id,writeHash=false)=>{
  if(!active)return;
  const dest=document.getElementById(id);
  if(!dest)return;
  resetInteraction();
  const st=trigger.current;
  if(writeHash)window.history.replaceState(window.history.state,'',window.location.pathname+window.location.search+'#'+id);
  if(id==='inicio'){
   window.scrollTo({top:Math.max(0,st?.start||0),behavior:'instant'});
   if(st)syncCurtainScroll(st,st.start);
   motion.current.open=0;motion.current.journey=0;onScene(0);
  }else{
   dest.scrollIntoView({behavior:'instant'});
   if(st)syncCurtainScroll(st,window.scrollY);
  }
  dest.focus({preventScroll:true});
 },[active,trigger,resetInteraction,onScene]);
 useLayoutEffect(()=>{
  if(!active){routeJumped.current=false;resetInteraction();onScene(0);return;}
  if(routeJumped.current&&!interactive)return;
  // Route returns must not reuse a stale scrub position.
  const frame=requestAnimationFrame(()=>{
   const id=window.location.hash.slice(1)||'inicio';
   trigger.current?.refresh();
   jump(id);
   routeJumped.current=true;
  });
  return()=>cancelAnimationFrame(frame);
 },[active,interactive,trigger,jump,resetInteraction,onScene]);
 useEffect(()=>{
  if(!active)return;
  const handle=e=>jump(e.detail,true);
  const hash=()=>jump(window.location.hash.slice(1)||'inicio');
  window.addEventListener('velvet-section',handle);window.addEventListener('hashchange',hash);
  return()=>{window.removeEventListener('velvet-section',handle);window.removeEventListener('hashchange',hash);};
 },[active,jump]);
 useEffect(()=>{motion.current.galleryFocus=null;motion.current.galleryTarget=0;motion.current.galleryVisual=0;setIndex(0);},[movies]);
 function skip(){jump('explorar',true);}
 function change(delta){motion.current.galleryFocus=null;if(!movies.length)return;motion.current.galleryTarget+=delta;setIndex(wrap(Math.round(motion.current.galleryTarget),movies.length));}
 const choose=useCallback(i=>{if(!movies.length)return;const current=wrap(Math.round(motion.current.galleryTarget),movies.length);let diff=i-current;if(diff>movies.length/2)diff-=movies.length;if(diff< -movies.length/2)diff+=movies.length;motion.current.galleryTarget=Math.round(motion.current.galleryTarget)+diff;setIndex(i);},[movies]);
 function down(e){if(scene!==2||!movies.length||e.target.closest('button,a,input'))return;drag.current={x:e.clientX,y:e.clientY,start:motion.current.galleryTarget,id:e.pointerId,active:false};motion.current.dragMoved=false;}
 function move(e){const d=drag.current;if(!d||d.id!==e.pointerId)return;const dx=e.clientX-d.x,dy=e.clientY-d.y;if(!d.active&&Math.abs(dy)>Math.abs(dx)&&Math.abs(dy)>10){drag.current=null;return;}if(Math.abs(dx)>12&&Math.abs(dx)>Math.abs(dy)){d.active=true;motion.current.galleryFocus=null;motion.current.galleryDragging=true;motion.current.dragMoved=true;stage.current.setPointerCapture?.(e.pointerId);}if(d.active)motion.current.galleryTarget=d.start-dx/180;}
 function up(e){motion.current.galleryDragging=false;const d=drag.current;if(!d)return;if(d.active){motion.current.galleryTarget=Math.round(motion.current.galleryTarget);setIndex(wrap(motion.current.galleryTarget,movies.length));if(stage.current.hasPointerCapture?.(e.pointerId))stage.current.releasePointerCapture(e.pointerId);}drag.current=null;}
 // La rueda vertical pertenece al recorrido de la página, no al Canvas.
 useEffect(()=>{
  if(!interactive||!active)return;
  const node=stage.current;
  function clearFocus(){motion.current.galleryFocus=null;motion.current.galleryFocusBlockedUntil=performance.now()+400;}
  function wheel(e){
   clearFocus();
   if(!motion.current.galleryInteractive||e.ctrlKey||e.shiftKey||!e.cancelable||e.defaultPrevented||Math.abs(e.deltaY)<=Math.abs(e.deltaX)||!e.target.closest('.experience-canvas'))return;
   e.preventDefault();
   const unit=e.deltaMode===1?16:e.deltaMode===2?window.innerHeight:1;
   window.scrollBy({top:e.deltaY*unit,behavior:'instant'});
  }
  node.addEventListener('wheel',wheel,{passive:false,capture:true});
  window.addEventListener('scroll',clearFocus,{passive:true});
  node.addEventListener('pointerleave',clearFocus);
  return()=>{node.removeEventListener('wheel',wheel,true);window.removeEventListener('scroll',clearFocus);node.removeEventListener('pointerleave',clearFocus);};
 },[interactive,active]);
 function returnToCurtain(){jump('inicio',true);}
 const current=movies[index]||movies[0];
 return <section id="inicio" tabIndex={-1} ref={stage} className={`curtain-stage ${scene===2?'gallery-active':''}`} aria-label="Experiencia cinematográfica VELVET" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
  {mode==='interactive'&&<CurtainStage motion={motion} onReady={onReady} onFailure={onFailure} onContextLost={onContextLost} onContextRestored={onContextRestored} running={active&&visible&&!lost} movies={movies} onSelect={choose} onOpen={onOpen}/>}
     <header className="stage-heading">
         <span>{labels[scene]}</span>
     </header>
  <CurtainTitle/>
  {lost&&<div className="stage-recovery" role="status">Restaurando la experiencia 3D…</div>}
  {interactive?<>
   <button className="skip-intro" onClick={skip}>Saltar introducción</button>
   <p className="curtain-hint"><span aria-hidden="true">↓</span> Desplázate para abrir</p>
   <div className="cinema-caption" aria-hidden={scene!==1}><p>Entra en la historia.</p></div>
   <div className="gallery-controls" inert={scene!==2} aria-hidden={scene!==2}>
    
    <div className="gallery-bar"><button aria-label="Película anterior" onClick={()=>change(-1)}>←</button><div className="gallery-current"><p>{current?.title||'Selección cinematográfica'}</p><span>{current?`${String(index+1).padStart(2,'0')} / ${String(movies.length).padStart(2,'0')}`:''}</span></div><button aria-label="Siguiente película" onClick={()=>change(1)}>→</button></div>
    <div className="gallery-actions">{current&&<button className="hero-detail" onClick={()=>onOpen(current)}>Descubrir película ↗</button>}<button onClick={skip}>Explorar catálogo ↓</button><button onClick={returnToCurtain}>Volver al telón ↑</button></div><small>Pasa el cursor o toca un póster para ver su sinopsis. Arrastra para explorar. Sube para regresar.</small>
   </div>
  </>:<div className="curtain-static"><p>Un telón da paso al universo cinematográfico de VELVET.</p><button onClick={skip}>Explorar catálogo ↓</button>{failed&&<button onClick={()=>{window.history.replaceState(window.history.state,'','/#inicio');window.location.reload();}}>Reintentar experiencia 3D</button>}</div>}
 </section>;
}

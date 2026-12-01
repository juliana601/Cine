'use client';
import dynamic from 'next/dynamic';
import {useCallback,useEffect,useRef,useState} from 'react';
import {useCurtainTimeline} from './animations/useCurtainTimeline';
import {useStagePointer} from './interactions/useStagePointer';
import CurtainTitle from './scenes/curtain/CurtainTitle';
import './curtain.css';
const CurtainStage=dynamic(()=>import('./scenes/curtain/CurtainStage'),{ssr:false});
function supportsWebGL(){const probe=document.createElement('canvas').getContext('webgl2');probe?.getExtension('WEBGL_lose_context')?.loseContext();return Boolean(probe);}
const labels=['Behind the Curtain','Beyond the Screen','Cinematic Universe'];
const wrap=(n,l)=>((n%l)+l)%l;
export default function CurtainExperience({movies,onOpen}){
 const deepLink=useRef(false),stage=useRef(null),motion=useRef({open:0,journey:0,x:0,y:0,galleryTarget:0,galleryVisual:0,galleryInteractive:false,dragMoved:false}),drag=useRef(null);
 const [mode,setMode]=useState('static'),[ready,setReady]=useState(false),[scene,setScene]=useState(0),[index,setIndex]=useState(0);
 const onReady=useCallback(()=>setReady(true),[]),onFailure=useCallback(()=>{setReady(false);setScene(0);motion.current.galleryInteractive=false;setMode('static');},[]);
 useEffect(()=>{const preference=window.matchMedia('(prefers-reduced-motion: reduce)');function select(){setReady(false);setMode(!preference.matches&&supportsWebGL()?'interactive':'static');}select();preference.addEventListener('change',select);return()=>preference.removeEventListener('change',select);},[]);
 const interactive=mode==='interactive'&&ready;
 const onScene=useCallback(s=>{setScene(s);motion.current.galleryInteractive=s===2;},[]);
 const trigger=useCurtainTimeline(stage,motion,interactive,onScene);useStagePointer(stage,motion,interactive);
 useEffect(()=>{if(!interactive||deepLink.current)return;deepLink.current=true;const hash=window.location.hash.slice(1);if(!hash||hash==='inicio')return;const target=document.getElementById(hash);if(!target)return;const frame=requestAnimationFrame(()=>{trigger.current?.refresh();target.scrollIntoView({behavior:'instant'});trigger.current?.update();trigger.current?.getTween()?.progress(1);});return()=>cancelAnimationFrame(frame);},[interactive,trigger]);
 useEffect(()=>{motion.current.galleryTarget=0;motion.current.galleryVisual=0;setIndex(0);},[movies]);
 function skip(){const target=document.getElementById('explorar');if(!target)return;if(trigger.current){window.scrollTo(0,trigger.current.end+1);trigger.current.update();trigger.current.getTween()?.progress(1);}target.scrollIntoView({behavior:'instant'});target.focus({preventScroll:true});}
 function change(delta){if(!movies.length)return;motion.current.galleryTarget+=delta;setIndex(wrap(Math.round(motion.current.galleryTarget),movies.length));}
 const choose=useCallback(i=>{if(!movies.length)return;const current=wrap(Math.round(motion.current.galleryTarget),movies.length);let diff=i-current;if(diff>movies.length/2)diff-=movies.length;if(diff< -movies.length/2)diff+=movies.length;motion.current.galleryTarget=Math.round(motion.current.galleryTarget)+diff;setIndex(i);},[movies]);
 function down(e){if(scene!==2||!movies.length||e.target.closest('button,a,input'))return;drag.current={x:e.clientX,y:e.clientY,start:motion.current.galleryTarget,id:e.pointerId,active:false};motion.current.dragMoved=false;}
 function move(e){const d=drag.current;if(!d||d.id!==e.pointerId)return;const dx=e.clientX-d.x,dy=e.clientY-d.y;if(!d.active&&Math.abs(dy)>Math.abs(dx)&&Math.abs(dy)>10){drag.current=null;return;}if(Math.abs(dx)>12&&Math.abs(dx)>Math.abs(dy)){d.active=true;motion.current.dragMoved=true;stage.current.setPointerCapture?.(e.pointerId);}if(d.active)motion.current.galleryTarget=d.start-dx/180;}
 function up(e){const d=drag.current;if(!d)return;if(d.active){motion.current.galleryTarget=Math.round(motion.current.galleryTarget);setIndex(wrap(motion.current.galleryTarget,movies.length));if(stage.current.hasPointerCapture?.(e.pointerId))stage.current.releasePointerCapture(e.pointerId);}drag.current=null;}
 // La rueda vertical pertenece al recorrido de la página, no al Canvas.
 useEffect(()=>{
  if(!interactive)return;
  const node=stage.current;
  function wheel(e){
   if(!motion.current.galleryInteractive||e.ctrlKey||e.shiftKey||!e.cancelable||e.defaultPrevented||Math.abs(e.deltaY)<=Math.abs(e.deltaX)||!e.target.closest('.experience-canvas'))return;
   e.preventDefault();
   const unit=e.deltaMode===1?16:e.deltaMode===2?window.innerHeight:1;
   window.scrollBy({top:e.deltaY*unit,behavior:'instant'});
  }
  node.addEventListener('wheel',wheel,{passive:false,capture:true});
  return()=>node.removeEventListener('wheel',wheel,true);
 },[interactive]);
 function returnToCurtain(){
  if(drag.current&&stage.current.hasPointerCapture?.(drag.current.id))stage.current.releasePointerCapture(drag.current.id);
  drag.current=null;motion.current.dragMoved=false;
  window.history.replaceState(window.history.state,'',window.location.pathname+window.location.search+'#inicio');
  stage.current?.focus({preventScroll:true});
  window.scrollTo({top:Math.max(0,trigger.current?.start||0),behavior:'instant'});
  trigger.current?.update();
 }
 const current=movies[index]||movies[0];
 return <section id="inicio" tabIndex={-1} ref={stage} className={`curtain-stage ${scene===2?'gallery-active':''}`} aria-label="Experiencia cinematográfica VELVET" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
  {mode==='interactive'&&<CurtainStage motion={motion} onReady={onReady} onFailure={onFailure} movies={movies} onSelect={choose}/>}
  <header className="stage-heading"><span className="scene-number">{['I','II','III'][scene]}</span><span lang="en">{labels[scene]}</span><span className="stage-index">Escena 0{scene+1} / 03</span></header>
  <CurtainTitle/>
  {interactive?<>
   <button className="skip-intro" onClick={skip}>Saltar introducción</button>
   <p className="curtain-hint"><span aria-hidden="true">↓</span> Desplázate para abrir</p>
   <div className="cinema-caption" aria-hidden={scene!==1}><span>II / Más allá de la pantalla</span><p>Entra en la historia.</p></div>
   <div className="gallery-controls" inert={scene!==2} aria-hidden={scene!==2}>
    <span className="gallery-kicker">III / Galería cinematográfica</span>
    <div className="gallery-bar"><button aria-label="Película anterior" onClick={()=>change(-1)}>←</button><div className="gallery-current"><p>{current?.title||'Selección cinematográfica'}</p><span>{current?`${String(index+1).padStart(2,'0')} / ${String(movies.length).padStart(2,'0')}`:''}</span></div><button aria-label="Siguiente película" onClick={()=>change(1)}>→</button></div>
    <div className="gallery-actions">{current&&<button className="hero-detail" onClick={()=>onOpen(current)}>Descubrir película ↗</button>}<button onClick={skip}>Explorar catálogo ↓</button><button onClick={returnToCurtain}>Volver al telón ↑</button></div><small>Arrastra horizontalmente o utiliza las flechas. Sube para regresar al cine.</small>
   </div>
  </>:<div className="curtain-static"><p>Un telón da paso al universo cinematográfico de VELVET.</p><button onClick={skip}>Explorar catálogo ↓</button></div>}
 </section>;
}

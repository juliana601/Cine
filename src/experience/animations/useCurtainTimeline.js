import { useLayoutEffect,useRef } from 'react';
import { gsap } from './gsap';
// Una timeline y un solo progreso suavizado para todas las escenas.
export function useCurtainTimeline(stage,motion,enabled,onScene){
 const trigger=useRef(null);
 useLayoutEffect(()=>{
  if(!enabled)return;
  let last=-1, timeline;
  const context=gsap.context(()=>{
   timeline=gsap.timeline({scrollTrigger:{trigger:stage.current,start:'top top',end:()=>`+=${stage.current.clientHeight*4.8}`,pin:true,scrub:.75,invalidateOnRefresh:true},onUpdate:()=>{if(!timeline)return;const t=timeline.time();const scene=t<.97?0:t<2.14?1:2;if(last!==scene){last=scene;onScene(scene);}}});
   trigger.current=timeline.scrollTrigger;
   timeline.fromTo(motion.current,{open:0},{open:1,duration:1,ease:'sine.inOut'},0)
    .to('.curtain-hint',{autoAlpha:0,duration:.14},.02)
    .to(['.title-left','.title-right'],{xPercent:i=>(i===0?-1:1)*(window.matchMedia('(max-width: 35rem)').matches?23:30),yPercent:i=>i===0?-3:3,scale:.96,duration:.62,ease:'sine.inOut'},.04)
    .to('.curtain-title',{opacity:0,duration:.34,ease:'sine.inOut'},.29)
    .fromTo(motion.current,{journey:0},{journey:1,duration:1.30,ease:'none'},.96)
    .fromTo('.cinema-caption',{autoAlpha:0,y:12},{autoAlpha:1,y:0,duration:.20},1.04)
    .to('.cinema-caption',{autoAlpha:0,duration:.20},1.77)
    .fromTo('.gallery-controls',{autoAlpha:0,y:12},{autoAlpha:1,y:0,duration:.20},2.12)
    .to({}, {duration:.68},2.32);
  },stage);
  return()=>{context.revert();motion.current.open=0;motion.current.journey=0;trigger.current=null;};
 },[stage,motion,enabled,onScene]);
 return trigger;
}

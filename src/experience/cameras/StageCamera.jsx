import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { MathUtils } from 'three';
export default function StageCamera({motion}){
 const focus=useRef({amount:0,x:0}).current;
 useFrame(({camera},delta)=>{
  const {x,y,open,journey=0}=motion.current;const dt=Math.min(delta,.15);
  if(open<.001&&journey<.001){focus.amount=0;focus.x=0;}
  const travel=MathUtils.smootherstep(journey,0,1);
  const z=10-open*.36-travel*43.3;
  const roomBlend=MathUtils.smoothstep(journey,0,.26);const galleryBlend=MathUtils.smoothstep(journey,.87,1);
  const eyeY=-1.55*roomBlend+1.30*galleryBlend;
  const pointerGain=1-.65*roomBlend+.35*galleryBlend;
  const m=motion.current,n=m.galleryCount||1;
  const offset=(((m.galleryFocus??0)-(m.galleryVisual||0)+n/2)%n+n)%n-n/2;
  const focusing=m.galleryInteractive&&m.galleryFocus!=null&&Math.abs(offset)<3.6&&!m.galleryDragging;
  focus.amount=MathUtils.damp(focus.amount,focusing?1:0,7,dt);
  focus.x=MathUtils.damp(focus.x,focusing?Math.sin(offset*.55)*7.6:0,7,dt);
  const blend=focus.amount*galleryBlend;
  camera.position.x=MathUtils.damp(camera.position.x,x*.24*pointerGain+focus.x*.20*galleryBlend,4.5,dt);
  camera.position.y=MathUtils.damp(camera.position.y,eyeY+y*.12*pointerGain+.13*blend,5.5,dt);
  camera.position.z=z-.65*blend;
  // Al inicio se conserva exactamente el encuadre del telón. Después, un horizonte estable mira hacia el fondo.
  const focusY=MathUtils.lerp(MathUtils.lerp(camera.position.y*.48,-.1,roomBlend),-1.6,galleryBlend);
  camera.lookAt(camera.position.x*.48+focus.x*.18*galleryBlend,focusY+.18*blend,MathUtils.lerp(0,z-10,roomBlend));
 });return null;
}

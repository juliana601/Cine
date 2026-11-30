import { useFrame, useThree } from '@react-three/fiber';
import { MathUtils } from 'three';
export default function StageCamera({motion}){
 const aspect=useThree(({size})=>size.width/size.height);
 useFrame(({camera},delta)=>{
  const {x,y,open,journey=0}=motion.current;const dt=Math.min(delta,.15);
  const travel=MathUtils.smootherstep(journey,0,1);
  const z=10-open*.36-travel*43.3;
  const roomBlend=MathUtils.smoothstep(journey,0,.26);const galleryBlend=MathUtils.smoothstep(journey,.87,1);
  const eyeY=-1.55*roomBlend+1.30*galleryBlend;
  const pointerGain=1-.65*roomBlend+.35*galleryBlend;
  camera.position.x=MathUtils.damp(camera.position.x,x*.24*pointerGain,4.5,dt);
  camera.position.y=MathUtils.damp(camera.position.y,eyeY+y*.12*pointerGain,5.5,dt);
  camera.position.z=z;
  // Al inicio se conserva exactamente el encuadre del telón. Después, un horizonte estable mira hacia el fondo.
  const focusY=MathUtils.lerp(MathUtils.lerp(camera.position.y*.48,-.1,roomBlend),-1.6,galleryBlend);
  camera.lookAt(camera.position.x*.48,focusY,MathUtils.lerp(0,z-10,roomBlend));
 });return null;
}

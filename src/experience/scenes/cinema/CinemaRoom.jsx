import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Object3D, MathUtils, CanvasTexture, SRGBColorSpace, TextureLoader } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { backdropUrl } from '../../../catalog/preview';
const rows=7, cols=4;
function Seats(){
 const parts=useMemo(()=>[
  {size:[.86,.23,.78],offset:[0,.54,0],rot:0,color:'#62111D',roughness:.98},
  {size:[.86,.89,.24],offset:[0,1.02,.37],rot:-.12,color:'#4d101b',roughness:.98},
  {size:[.11,.49,.72],offset:[-.48,.69,0],rot:0,color:'#301a1a',roughness:.85},
  {size:[.11,.49,.72],offset:[.48,.69,0],rot:0,color:'#301a1a',roughness:.85},
  {size:[.18,.43,.46],offset:[0,.22,0],rot:0,color:'#161414',roughness:.8},
 ],[]);
 return parts.map((part,i)=><SeatPart key={i} part={part}/>);
}
function SeatPart({part}){
 const mesh=useRef();
 const geometry=useMemo(()=>new RoundedBoxGeometry(...part.size, 2, Math.min(...part.size)*.22),[part]);
 useEffect(()=>()=>geometry.dispose(),[geometry]);
 const matrix=useMemo(()=>new Object3D(),[]);
 // R3F callbacks run at mount. Use instanced parts instead of hundreds of individual meshes.
 const setup=(node)=>{if(!node)return;mesh.current=node;let index=0;for(let r=0;r<rows;r++){for(const side of [-1,1])for(let c=0;c<cols;c++){
  matrix.position.set(side*(1.62+c*1.05)+part.offset[0],-3.6+part.offset[1],-3.5-r*2.6+part.offset[2]);matrix.rotation.set(part.rot,0,0);matrix.updateMatrix();node.setMatrixAt(index++,matrix.matrix);
 }}node.instanceMatrix.needsUpdate=true;node.computeBoundingSphere();};
 return <instancedMesh ref={setup} args={[geometry,undefined,rows*cols*2]} receiveShadow><meshStandardMaterial color={part.color} roughness={part.roughness}/></instancedMesh>;
}
function Panel({position,size,color='#20191b',metalness=0}){return <mesh position={position} receiveShadow><boxGeometry args={size}/><meshStandardMaterial color={color} roughness={.8} metalness={metalness}/></mesh>}
function Glow({position,size,color='#b99a65',intensity=.65}){return <mesh position={position}><boxGeometry args={size}/><meshStandardMaterial color={color} emissive={color} emissiveIntensity={intensity} roughness={.65}/></mesh>}
function useScreenTexture(movie){
 const fallback=useMemo(()=>{const c=document.createElement('canvas');c.width=960;c.height=540;const ctx=c.getContext('2d');const g=ctx.createLinearGradient(0,0,960,540);g.addColorStop(0,'#090909');g.addColorStop(.5,'#332324');g.addColorStop(1,'#090909');ctx.fillStyle=g;ctx.fillRect(0,0,960,540);ctx.strokeStyle='#b99a6580';ctx.lineWidth=1;ctx.strokeRect(32,32,896,476);ctx.textAlign='center';ctx.fillStyle='#B99A65';ctx.font='15px sans-serif';ctx.fillText('A R C H I V O   C I N E M A T O G R Á F I C O',480,104);ctx.font='132px Georgia';ctx.fillStyle='#F3ECDD';ctx.fillText('VELVET',480,305);ctx.fillStyle='#B99A65';ctx.font='15px sans-serif';ctx.fillText('EL UNIVERSO DEL CINE',480,436);const t=new CanvasTexture(c);t.colorSpace=SRGBColorSpace;return t;},[]);
 const url=movie?.backdrop_path?`https://image.tmdb.org/t/p/w780${movie.backdrop_path}`:backdropUrl(movie),[loaded,setLoaded]=useState(null);
 useEffect(()=>{let disposed=false,tex;if(url){new TextureLoader().setCrossOrigin('anonymous').load(url,t=>{if(disposed){t.dispose();return;}tex=t;t.colorSpace=SRGBColorSpace;setLoaded({url,t});},undefined,()=>{});}return()=>{disposed=true;tex?.dispose();};},[url]);
 useEffect(()=>()=>fallback.dispose(),[fallback]);return loaded?.url===url?loaded.t:fallback;
}
export default function CinemaRoom({motion,movie}){
 const screenTexture=useScreenTexture(movie);
 const screen=useRef(); const portal=useRef(); const group=useRef(); const lights=useRef([]);
 useFrame(()=>{const p=motion.current.journey||0;const t=Math.max(0,Math.min(1,(p-.52)/.14));if(screen.current){screen.current.opacity=1-t;screen.current.visible=t<.999;} if(portal.current)portal.current.visible=t<.999;if(group.current)group.current.visible=motion.current.open>.005 && p<.90; const reveal=MathUtils.smoothstep(motion.current.open,.01,.45)*(1-t); [34,45,70].forEach((v,i)=>{if(lights.current[i])lights.current[i].intensity=v*reveal;});});
 return <group ref={group}>
  <Panel position={[0,-3.86,-12]} size={[13,.2,26]} color="#21191a"/>
  <Panel position={[0,-3.72,-12]} size={[2.45,.08,26]} color="#371719"/>
  <Panel position={[-6.55,.45,-12]} size={[.25,8.6,26]} color="#21191b"/>
  <Panel position={[6.55,.45,-12]} size={[.25,8.6,26]} color="#21191b"/>
  <Panel position={[0,4.75,-12]} size={[13,.22,26]} color="#171415"/>
  {Array.from({length:9},(_,i)=>{const z=-1.5-i*2.65;return <group key={i}>
   {[-1,1].map(side=><group key={side}>
    <Panel position={[side*6.36,.25,z]} size={[.16,7.4,1.95]} color={i%2?'#281c20':'#2d2023'}/>
    <Glow position={[side*6.20,.7,z]} size={[.04,.72,.07]} intensity={.75}/>
    <Glow position={[side*1.27,-3.66,z]} size={[.055,.045,.52]} intensity={1.4}/>
   </group>)}
   <Panel position={[0,4.5,z]} size={[12.5,.20,.28]} color="#21191b"/>
  </group>})}
  <Seats/>
  <pointLight ref={n=>{lights.current[0]=n;}} position={[0,1,-9]} color="#B99A65" intensity={0} distance={18} decay={2}/>
  <pointLight ref={n=>{lights.current[1]=n;}} position={[0,.5,-19]} color="#F3ECDD" intensity={0} distance={16} decay={2}/>
  <pointLight ref={n=>{lights.current[2]=n;}} position={[0,-.25,-23]} color="#F3ECDD" intensity={0} distance={20} decay={2}/>
  <group ref={portal}>
   <Panel position={[0,-3.35,-24]} size={[12,.65,1.4]} color="#25191b"/>
   <Panel position={[-6,0,-24.05]} size={[.4,7.4,.5]} color="#21171a"/>
   <Panel position={[6,0,-24.05]} size={[.4,7.4,.5]} color="#21171a"/>
   <Panel position={[0,3.35,-24.05]} size={[12,.35,.5]} color="#21171a"/>
   <mesh position={[0,.0,-24]}><planeGeometry args={[10.8,6.1]}/><meshBasicMaterial ref={screen} map={screenTexture} color="#efe4d0" toneMapped={false} transparent depthWrite={false}/></mesh>
  </group>
 </group>;
}

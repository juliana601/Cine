import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { CanvasTexture, MathUtils, SRGBColorSpace, TextureLoader, DoubleSide } from 'three';
import { posterUrl } from '../../../catalog/preview';
const wrap=(n,size)=>((n%size)+size)%size;
function cover(movie){
 const canvas=document.createElement('canvas');canvas.width=384;canvas.height=576;
 const ctx=canvas.getContext('2d');const grd=ctx.createLinearGradient(0,0,384,576);grd.addColorStop(0,'#161315');grd.addColorStop(.6,'#401018');grd.addColorStop(1,'#090909');ctx.fillStyle=grd;ctx.fillRect(0,0,384,576);
 ctx.strokeStyle='#b99a65';ctx.lineWidth=1;ctx.strokeRect(18,18,348,540);ctx.globalAlpha=.30;ctx.beginPath();ctx.arc(192,180,100,0,Math.PI*2);ctx.stroke();ctx.beginPath();ctx.arc(192,180,76,0,Math.PI*2);ctx.stroke();ctx.globalAlpha=1;
 ctx.textAlign='center';ctx.fillStyle='#b99a65';ctx.font='12px sans-serif';ctx.fillText('V E L V E T   /   A R C H I V O',192,60);
 ctx.font='41px Georgia';ctx.fillStyle='#f3ecdd';const words=(movie.title||'Película').split(' ');let line='',lines=[];for(const word of words){const test=line?line+' '+word:word;if(ctx.measureText(test).width>314&&line){lines.push(line);line=word;}else line=test;}if(line)lines.push(line);lines.forEach((l,i)=>ctx.fillText(l,192,315+i*46,320));ctx.font='14px sans-serif';ctx.fillStyle='#b99a65';ctx.fillText((movie.release_date||'').slice(0,4),192,500);ctx.fillText('CARÁTULA DE VISTA PREVIA',192,534);
 const texture=new CanvasTexture(canvas);texture.colorSpace=SRGBColorSpace;return texture;
}
function usePoster(movie){
 const fallback=useMemo(()=>cover(movie),[movie.id,movie.title,movie.release_date]);
 const [loaded,setLoaded]=useState(null); const url=posterUrl(movie,'w342');
 useEffect(()=>{let disposed=false,texture; if(url){const loader=new TextureLoader();loader.setCrossOrigin('anonymous');loader.load(url,t=>{if(disposed){t.dispose();return;}texture=t;t.colorSpace=SRGBColorSpace;t.anisotropy=4;setLoaded({url,t});},undefined,()=>{});}return()=>{disposed=true;texture?.dispose();};},[url]);
 useEffect(()=>()=>fallback.dispose(),[fallback]);
 return loaded?.url===url?loaded.t:fallback;
}
function Poster({movie,index,count,motion,onSelect}){
 const group=useRef();const reflection=useRef();const frame=useRef();const image=useRef();const [hover,setHover]=useState(false);const texture=usePoster(movie);const aspect=useThree(({size})=>size.width/size.height);const narrow=aspect<.8;
 const floor=-3.76, h=4.25, w=h*2/3, scale=narrow?.72:1;
 useFrame((_,dt)=>{if(!group.current||(motion.current.journey||0)<.43)return;const n=Math.max(1,count);const active=motion.current.galleryVisual||0;const offset=wrap(index-active+n/2,n)-n/2;const angle=offset*.55;const x=Math.sin(angle)*7.6, z=-43.6+Math.abs(offset)*1.25;const visible=Math.abs(offset)<3.6;group.current.visible=visible;group.current.position.set(x,floor+h*scale/2+.45,z);group.current.rotation.y=-angle*.76;const s=scale*(hover?1.045:1);group.current.scale.setScalar(MathUtils.damp(group.current.scale.x,s,8,Math.min(dt,.1)));if(reflection.current){reflection.current.visible=visible;reflection.current.position.set(x,floor-h*scale/2-.45,z);reflection.current.rotation.y=-angle*.76;reflection.current.scale.set(scale,-scale,scale);}if(frame.current)frame.current.color.set(hover?'#f3ecdd':Math.abs(offset)<.55?'#b99a65':'#302723');});
 return <>
  <group ref={group} scale={scale} onPointerOver={e=>{if(!motion.current.galleryInteractive)return;e.stopPropagation();setHover(true);}} onPointerOut={()=>setHover(false)} onClick={e=>{if(!motion.current.galleryInteractive||motion.current.dragMoved)return;e.stopPropagation();onSelect(index);}}>
   <mesh position={[0,0,-.05]}><boxGeometry args={[w+.16,h+.16,.10]}/><meshStandardMaterial ref={frame} color="#b99a65" metalness={.25} roughness={.55}/></mesh>
   <mesh ref={image} position={[0,0,.015]}><planeGeometry args={[w,h]}/><meshBasicMaterial map={texture} toneMapped={false}/></mesh>
  </group>
  <group ref={reflection}>
   <mesh><planeGeometry args={[w,h]}/><meshBasicMaterial map={texture} transparent opacity={.15} side={DoubleSide} depthWrite={false} toneMapped={false}/></mesh>
  </group>
 </>;
}
export default function PosterGallery({movies,motion,onSelect}){
 const group=useRef();const glow=useRef();
 useFrame((_,dt)=>{const m=motion.current;const d=Math.min(dt,.1);m.galleryVisual=MathUtils.damp(m.galleryVisual||0,m.galleryTarget||0,7,d);if(group.current)group.current.visible=(m.journey||0)>.48;if(glow.current)glow.current.intensity=14*MathUtils.smoothstep(m.journey||0,.55,.92);});
 return <group ref={group}>
  {/* Un espacio continuo detrás de la pantalla. El suelo translúcido deja ver el reflejo geométrico atenuado. */}
  <mesh position={[0,-3.77,-44]} rotation-x={-Math.PI/2}><planeGeometry args={[32,42]}/><meshStandardMaterial color="#171416" roughness={.38} metalness={.18} transparent opacity={.78} depthWrite={false}/></mesh>
  <mesh position={[0,1,-54]}><planeGeometry args={[34,18]}/><meshStandardMaterial color="#171416" roughness={.95}/></mesh>
  {[-1,1].map(side=><group key={side}>
   <mesh position={[side*10,1,-44]} rotation-y={side*Math.PI/2}><planeGeometry args={[32,14]}/><meshStandardMaterial color="#1b1719" roughness={.9} side={DoubleSide}/></mesh>
   <mesh position={[side*9,-3.59,-44]}><boxGeometry args={[.035,.025,23]}/><meshBasicMaterial color="#8e7044"/></mesh>
  </group>)}
  <pointLight ref={glow} position={[0,3,-38]} color="#B99A65" intensity={0} distance={24}/>
  {movies.map((movie,i)=><Poster key={movie.id} movie={movie} index={i} count={movies.length} motion={motion} onSelect={onSelect}/>)}
 </group>;
}

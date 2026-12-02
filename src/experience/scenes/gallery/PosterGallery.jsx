import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import {
  CanvasTexture,
  Color,
  MathUtils,
  SRGBColorSpace,
  TextureLoader,
  DoubleSide,
  AdditiveBlending
} from 'three';import { posterUrl, genres } from '../../../catalog/preview';
import { movieAmbient, DEFAULT_AMBIENT } from '../../../catalog/movieAtmosphere';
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
// Texturas de reverso generadas localmente a partir de los datos de TMDB.
function wrapText(ctx, text, width, maxLines) {
 const lines=[];let line='';
 for(const word of String(text).split(/\s+/)) {
  const candidate=line?`${line} ${word}`:word;
  if(line&&ctx.measureText(candidate).width>width){lines.push(line);line=word;}
  else line=candidate;
 }
 if(line)lines.push(line);
 if(lines.length>maxLines){lines.length=maxLines;let last=lines[maxLines-1];while(last&&ctx.measureText(last+'…').width>width)last=last.slice(0,-1);lines[maxLines-1]=last+'…';}
 return lines;
}
function reverseTexture(movie) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 768;

  const ctx = canvas.getContext('2d');
  ctx.scale(2/3, 2/3);

  const gradient = ctx.createLinearGradient(0, 0, 768, 1152);
  gradient.addColorStop(0, '#201317');
  gradient.addColorStop(.5, '#100d10');
  gradient.addColorStop(1, '#090909');

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 768, 1152);

  ctx.strokeStyle = '#b99a65';
  ctx.lineWidth = 2;
  ctx.strokeRect(30, 30, 708, 1092);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#b99a65';
  ctx.font = '26px Arial';

  ctx.fillText('V E L V E T   /   A R C H I V O', 384, 105);

  ctx.fillStyle = '#f3ecdd';
  ctx.font = '58px Georgia';

  const titleLines = wrapText(
    ctx, movie.title || 'Película', 636, 3
  );

  titleLines.forEach((line, i) =>
    ctx.fillText(line, 384, 440 + i * 64, 636)
  );

  const metaY = 440 + titleLines.length * 64 + 35;

  ctx.fillStyle = '#b99a65';
  ctx.font = '32px Arial';

  const year = String(movie.release_date || '').slice(0, 4);
  const rating = Number(movie.vote_average);

  ctx.fillText(
    [
      year,
      Number.isFinite(rating) && rating > 0
        ? `★ ${rating.toFixed(1)} / 10`
        : ''
    ].filter(Boolean).join('  ·  '),
    384, metaY, 636
  );

  ctx.font = '31px Arial';

  const labels = (movie.genre_ids || [])
    .map(id => genres.find(g => g.id === id)?.name)
    .filter(Boolean);

  wrapText(
    ctx, labels.join(' · ') || 'Género no disponible', 636, 3
  ).forEach((line, i) =>
    ctx.fillText(line, 384, metaY + 70 + i * 39, 636)
  );

  ctx.beginPath();
  ctx.moveTo(290, 960);
  ctx.lineTo(478, 960);
  ctx.stroke();

  const t = new CanvasTexture(canvas);
  t.colorSpace = SRGBColorSpace;

  return t;
}
// Desenfoque de las imágenes secundarias sin un pase de postprocesado de pantalla completa.
function blurredTexture(texture){
 const canvas=document.createElement('canvas');canvas.width=192;canvas.height=288;const ctx=canvas.getContext('2d');
 ctx.fillStyle='#181315';ctx.fillRect(0,0,192,288);
 ctx.filter='blur(7px)';ctx.drawImage(texture.image,-10,-10,212,308);ctx.filter='none';
 const t=new CanvasTexture(canvas);t.colorSpace=SRGBColorSpace;return t;
}
const noRaycast=()=>null;
function Poster({movie,index,count,motion,onSelect,onOpen}){
 const group=useRef(),flip=useRef(),reflection=useRef(),frame=useRef(),front=useRef(),blur=useRef(),reflected=useRef();
 const hoverTimer=useRef(null);const texture=usePoster(movie);
 const reverse=useMemo(()=>reverseTexture(movie),[movie]);
 const blurred=useMemo(()=>blurredTexture(texture),[texture]);
 useEffect(()=>()=>reverse.dispose(),[reverse]);useEffect(()=>()=>blurred.dispose(),[blurred]);
 useEffect(()=>()=>clearTimeout(hoverTimer.current),[]);
 const aspect=useThree(({size})=>Math.max(1,size.width)/Math.max(1,size.height));const narrow=aspect<.8;
 const floor=-3.76,h=4.25,w=h*2/3,scale=narrow?.72:1;
 function focus(){const m=motion.current;if(m.galleryInteractive&&!m.galleryDragging&&performance.now()>=(m.galleryFocusBlockedUntil||0)){m.galleryFocus=index;}}
 function enter(e){if(e.pointerType==='touch'||!motion.current.galleryInteractive||motion.current.galleryDragging)return;e.stopPropagation();clearTimeout(hoverTimer.current);hoverTimer.current=setTimeout(()=>{motion.current.galleryFocusType='mouse';focus();},170);}
 function leave(){clearTimeout(hoverTimer.current);if(motion.current.galleryFocus===index&&motion.current.galleryFocusType!=='touch')motion.current.galleryFocus=null;}
 function pointerMove(e){e.stopPropagation();const m=motion.current;if(e.pointerType==='touch'||!m.galleryInteractive||m.galleryDragging)return;if(m.galleryFocus===index)return;clearTimeout(hoverTimer.current);hoverTimer.current=setTimeout(()=>{m.galleryFocusType='mouse';focus();},170);}
 function click(e){const m=motion.current;if(!m.galleryInteractive||m.dragMoved)return;e.stopPropagation();clearTimeout(hoverTimer.current);
  if((e.pointerType==='touch'||m.galleryPointerType==='touch')&&m.galleryFocus!==index){m.galleryFocusType='touch';focus();return;}
  m.galleryFocus=null;onSelect(index);onOpen?.(movie);
 }
 useFrame((_,dt)=>{if(!group.current)return;const m=motion.current;const d=Math.min(dt,.1);const n=Math.max(1,count);const active=m.galleryVisual||0;const offset=wrap(index-active+n/2,n)-n/2;const angle=offset*.55;const x=Math.sin(angle)*7.6,z=-43.6+Math.abs(offset)*1.25;const visible=Math.abs(offset)<3.6;const focused=m.galleryInteractive&&m.galleryFocus===index&&visible;const other=m.galleryInteractive&&m.galleryFocus!=null&&!focused;
  group.current.visible=visible;group.current.position.set(x,floor+h*scale/2+.45,z);group.current.rotation.y=-angle*.76;
  flip.current.rotation.y=MathUtils.damp(flip.current.rotation.y,focused?Math.PI:0,8,d);
  flip.current.scale.setScalar(MathUtils.damp(flip.current.scale.x,focused?1.09:1,7,d));
  const opacity=MathUtils.damp(blur.current.opacity,other?1:0,7,d);blur.current.opacity=opacity;blur.current.visible=opacity>.005;
  const shade=MathUtils.damp(front.current.color.r,other?.55:1,7,d);front.current.color.setRGB(shade,shade,shade);blur.current.color.setRGB(shade,shade,shade);
  if(reflection.current){reflection.current.visible=visible;reflection.current.position.set(x,floor-h*scale/2-.45,z);reflection.current.rotation.y=-angle*.76;reflection.current.scale.set(scale,-scale,scale);reflected.current.opacity=MathUtils.damp(reflected.current.opacity,focused?0:other?.035:.15,7,d);}
  frame.current.color.set(focused?'#f3ecdd':Math.abs(offset)<.55?'#b99a65':'#302723');
 });
 return <>
  <group ref={group} scale={scale}>
   {/* Superficie de interacción estable: el giro no modifica el área sensible. */}
   <mesh position={[0,0,.22]} onPointerDown={e=>{motion.current.galleryPointerType=e.pointerType;}} onPointerOver={enter} onPointerMove={pointerMove} onPointerOut={leave} onClick={click}>
    <planeGeometry args={[w+.20,h+.20]}/><meshBasicMaterial transparent opacity={0} depthWrite={false} side={DoubleSide}/>
   </mesh>
   <group ref={flip}>
    <mesh raycast={noRaycast}><boxGeometry args={[w+.16,h+.16,.10]}/><meshStandardMaterial ref={frame} color="#b99a65" metalness={.25} roughness={.55}/></mesh>
    <mesh raycast={noRaycast} position={[0,0,.055]}><planeGeometry args={[w,h]}/><meshBasicMaterial ref={front} map={texture} toneMapped={false}/></mesh>
    <mesh raycast={noRaycast} position={[0,0,.058]}><planeGeometry args={[w,h]}/><meshBasicMaterial ref={blur} map={blurred} transparent opacity={0} depthWrite={false} toneMapped={false}/></mesh>
    <mesh raycast={noRaycast} position={[0,0,-.055]} rotation-y={Math.PI}><planeGeometry args={[w,h]}/><meshBasicMaterial map={reverse} toneMapped={false}/></mesh>
   </group>
  </group>
  <group ref={reflection}><mesh raycast={noRaycast}><planeGeometry args={[w,h]}/><meshBasicMaterial ref={reflected} map={texture} transparent opacity={.15} side={DoubleSide} depthWrite={false} toneMapped={false}/></mesh></group>
 </>;
}
function createGlowTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;

  const ctx = canvas.getContext('2d');

  const gradient = ctx.createRadialGradient(
    256, 256, 0,
    256, 256, 256
  );

  gradient.addColorStop(0, 'rgba(255,255,255,1)');
  gradient.addColorStop(.25, 'rgba(255,255,255,.65)');
  gradient.addColorStop(.55, 'rgba(255,255,255,.22)');
  gradient.addColorStop(.80, 'rgba(255,255,255,.04)');
  gradient.addColorStop(1, 'rgba(255,255,255,0)');

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 512, 512);

  return new CanvasTexture(canvas);
}
export default function PosterGallery({movies,motion,onSelect,onOpen}){
 const group=useRef(),glow=useRef(),floorMaterial=useRef(),wallMaterial=useRef();
 const palette=useRef(new Map());
 const halo = useRef();
const haloMaterial = useRef();

const glowTexture = useMemo(
  () => createGlowTexture(),
  []
);

useEffect(() => {
  return () => glowTexture.dispose();
}, [glowTexture]);
 const colors=useMemo(()=>({current:new Color(DEFAULT_AMBIENT),target:new Color(DEFAULT_AMBIENT),floor:new Color('#171416'),wall:new Color('#171416'),mix:new Color(),gold:new Color('#B99A65')}),[]);
 useEffect(()=>{let active=true;const map=new Map();palette.current=map;movies.forEach(movie=>movieAmbient(movie).then(color=>{if(active)map.set(movie.id,new Color(color));}));return()=>{active=false;};},[movies]);
 useFrame((_,dt)=>{
  const m=motion.current,d=Math.min(dt,.1);m.galleryCount=movies.length;
  m.galleryVisual=MathUtils.damp(m.galleryVisual||0,m.galleryTarget||0,7,d);
  if(group.current)group.current.visible=(m.journey||0)>.48;
  const index=movies.length?wrap(Math.round(m.galleryFocus??m.galleryTarget??0),movies.length):0;
  const color=palette.current.get(movies[index]?.id)||colors.target.set(DEFAULT_AMBIENT);
  const t=1-Math.exp(-3*d),amount=MathUtils.smoothstep(m.journey||0,.78,1);
  colors.current.lerp(color,t);
  if (halo.current && haloMaterial.current) {
  const n = Math.max(1, movies.length);

  const offset =
    wrap(index - m.galleryVisual + n / 2, n)
    - n / 2;

  const angle = offset * .55;
  const x = Math.sin(angle) * 7.6;
  const z = -43.6 + Math.abs(offset) * 1.25;

  halo.current.position.x = MathUtils.damp(
    halo.current.position.x, x, 5, d
  );

  halo.current.position.y = -1;

  halo.current.position.z = MathUtils.damp(
    halo.current.position.z, z - 1.8, 5, d
  );

  haloMaterial.current.color.copy(colors.current);

  haloMaterial.current.opacity = MathUtils.damp(
    haloMaterial.current.opacity,
    .65 * amount,
    4,
    d
  );
}
  if (glow.current) {
  const n = Math.max(1, movies.length);
  const offset = wrap(index - m.galleryVisual + n / 2, n) - n / 2;
  const angle = offset * .55;

  const x = Math.sin(angle) * 7.6;
  const z = -43.6 + Math.abs(offset) * 1.25;

  glow.current.position.x = MathUtils.damp(
    glow.current.position.x, x, 5, d
  );

  glow.current.position.y = -1;

  glow.current.position.z = MathUtils.damp(
    glow.current.position.z, z - 1, 5, d
  );

  glow.current.intensity = MathUtils.damp(
    glow.current.intensity, 65 * amount, 4, d
  );

  glow.current.color.copy(colors.current);
}
  if (floorMaterial.current) {
  floorMaterial.current.color.copy(colors.floor);
}
  if (wallMaterial.current) {
  wallMaterial.current.color.set('#171416');
  wallMaterial.current.emissive.set('#000000');
  wallMaterial.current.emissiveIntensity = 0;
}
 });
 return <group ref={group}>
  {/* Un espacio continuo detrás de la pantalla. El suelo translúcido deja ver el reflejo geométrico atenuado. */}
  <mesh position={[0,-3.77,-44]} rotation-x={-Math.PI/2}><planeGeometry args={[32,42]}/><meshStandardMaterial ref={floorMaterial} color="#171416" roughness={.38} metalness={.18} transparent opacity={.78} depthWrite={false}/></mesh>
  <mesh position={[0,1,-54]}><planeGeometry args={[34,18]}/><meshStandardMaterial ref={wallMaterial} color="#171416" roughness={.95}/></mesh>
  {[-1,1].map(side=><group key={side}>
   <mesh position={[side*10,1,-44]} rotation-y={side*Math.PI/2}><planeGeometry args={[32,14]}/><meshStandardMaterial color="#1b1719" roughness={.9} side={DoubleSide}/></mesh>
   <mesh position={[side*9,-3.59,-44]}><boxGeometry args={[.035,.025,23]}/><meshBasicMaterial color="#8e7044"/></mesh>
  </group>)}
  <pointLight
  ref={glow}
  position={[0, -1, -44.6]}
  color="#B99A65"
  intensity={0}
  distance={18}
  decay={2}
/>
<mesh
  ref={halo}
  position={[0, -1, -45.4]}
  raycast={noRaycast}
>
  <planeGeometry args={[13, 14]} />

  <meshBasicMaterial
    ref={haloMaterial}
    map={glowTexture}
    color="#B99A65"
    transparent
    opacity={0}
    blending={AdditiveBlending}
    depthWrite={false}
    toneMapped={false}
  />
</mesh>
  {movies.map((movie,i)=><Poster key={movie.id} movie={movie} index={i} count={movies.length} motion={motion} onSelect={onSelect} onOpen={onOpen}/>)}
 </group>;
}

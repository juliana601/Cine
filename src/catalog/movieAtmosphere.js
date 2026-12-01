// Shared, bounded palette cache. Images are sampled locally, never uploaded.
import {posterUrl} from './preview';
export const DEFAULT_AMBIENT='#8b3644';
const cache=new Map();
export function sampleAmbient(image){
 try {
  const canvas=document.createElement('canvas');canvas.width=40;canvas.height=40;
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  ctx.drawImage(image,0,0,40,40);
  const pixels=ctx.getImageData(0,0,40,40).data;
  const bins=Array.from({length:12},()=>({weight:0,r:0,g:0,b:0}));
  for(let i=0;i<pixels.length;i+=4){
   const r=pixels[i]/255,g=pixels[i+1]/255,b=pixels[i+2]/255;
   const hi=Math.max(r,g,b),lo=Math.min(r,g,b),d=hi-lo;
   if(pixels[i+3]<200||hi<.16||hi>.98&&d<.12||d<.075)continue;
   let h=hi===r?(g-b)/d:hi===g?2+(b-r)/d:4+(r-g)/d;
   h=(h+6)%6;
   const weight=d*(.35+hi*.65),bin=bins[Math.floor(h*2)%12];
   bin.weight+=weight;bin.r+=r*weight;bin.g+=g*weight;bin.b+=b*weight;
  }
  const best=bins.reduce((a,b)=>b.weight>a.weight?b:a);
  if(best.weight<2)return '#777b88';
  let rgb=[best.r,best.g,best.b].map(v=>v/best.weight);
  const peak=Math.max(...rgb);rgb=rgb.map(v=>Math.round(255*(.10+.72*v/peak)));
  return '#'+rgb.map(v=>v.toString(16).padStart(2,'0')).join('');
 }catch{return DEFAULT_AMBIENT;}
}
export function movieAmbient(movie){
 const url=posterUrl(movie,'w342');
 if(!url||typeof Image==='undefined')return Promise.resolve(DEFAULT_AMBIENT);
 if(cache.has(url))return cache.get(url);
 const task=new Promise(resolve=>{
  const image=new Image();let settled=false;
  const finish=value=>{if(settled)return;settled=true;clearTimeout(timer);image.onload=null;image.onerror=null;resolve(value);};
  const timer=setTimeout(()=>finish(DEFAULT_AMBIENT),5000);
  image.crossOrigin='anonymous';image.onload=()=>finish(sampleAmbient(image));image.onerror=()=>finish(DEFAULT_AMBIENT);image.src=url;
 });
 cache.set(url,task);if(cache.size>96)cache.delete(cache.keys().next().value);
 return task;
}

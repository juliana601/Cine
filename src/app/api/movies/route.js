import { NextResponse } from 'next/server';
import { previewMovies, genres } from '../../../catalog/preview';
export const dynamic = 'force-dynamic';
const token = () => process.env.TMDB_READ_TOKEN?.trim();
const key = () => process.env.TMDB_API_KEY?.trim();
const integer = (v,min,max,fallback) => { if(v == null || v === '') return fallback; const n=Number(v); return Number.isInteger(n) && n>=min && n<=max ? n : fallback; };
async function tmdb(path, params={}) {
 const url=new URL(`https://api.themoviedb.org/3/${path}`);
 for (const [k,v] of Object.entries({language:'es-CO',...params})) if(v!=='' && v!=null) url.searchParams.set(k,String(v));
 if(!token()) url.searchParams.set('api_key',key());
 const res=await fetch(url,{headers:{accept:'application/json',...(token()?{Authorization:`Bearer ${token()}`}:{})},next:{revalidate:600},signal:AbortSignal.timeout(12000)});
 if(!res.ok) throw new Error(`TMDB respondió ${res.status}`);
 return res.json();
}
const safe = m => ({id:m.id,title:m.title||m.original_title,original_title:m.original_title,release_date:m.release_date,poster_path:m.poster_path,backdrop_path:m.backdrop_path,overview:m.overview,vote_average:m.vote_average,vote_count:m.vote_count,genre_ids:m.genre_ids||m.genres?.map(g=>g.id)||[]});
const demo = (query,genre,year,rating) => previewMovies.filter(m=>(!query||(m.title+' '+(m.original_title||'')).toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu,'').includes(query.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu,'')))&&(!genre||m.genre_ids.includes(genre))&&(!year||String(m.release_date).startsWith(String(year)))&&(!rating));
export async function GET(req){
 const s=new URL(req.url).searchParams;
 const mode=s.get('mode')||'popular', q=(s.get('q')||'').trim().slice(0,120), genre=integer(s.get('genre'),1,99999,null), year=integer(s.get('year'),1870,2100,null), rating=integer(s.get('rating'),0,10,null), page=integer(s.get('page'),1,500,1), id=integer(s.get('id'),1,2147483647,null);
 if(!['popular','upcoming','search','discover','gallery','detail','random','genres'].includes(mode)) return NextResponse.json({error:'Consulta no válida'},{status:400});
 if(mode==='detail'&&!id) return NextResponse.json({error:'Película no válida'},{status:400});
 const preview = !token()&&!key();
 try {
  if(mode==='genres') return NextResponse.json({source:preview?'preview':'tmdb',genres:preview?genres:(await tmdb('genre/movie/list')).genres});
  if(preview){
   if(mode==='detail'){const movie=previewMovies.find(m=>m.id===id); if(!movie)return NextResponse.json({error:'Activa TMDB para consultar esta película.'},{status:404});return NextResponse.json({source:'preview',movie:{...movie,recommendations:previewMovies.filter(m=>m.id!==id&&m.genre_ids.some(g=>movie.genre_ids.includes(g))).slice(0,5),videos:[]}});}
   if(mode==='upcoming')return NextResponse.json({source:'preview',results:[],page:1,total_pages:1});
   let results=demo(q,genre,year,rating);if(mode==='random')results=results.length?[results[Math.floor(Math.random()*results.length)]]:[];
   return NextResponse.json({source:'preview',results,page:1,total_pages:1});
  }
  if(mode==='detail'){
   const m=await tmdb(`movie/${id}`,{append_to_response:'credits,videos,recommendations',include_video_language:'es,en'});
   const director=m.credits?.crew?.filter(p=>p.job==='Director').map(p=>p.name).join(', ');
   let videos=m.videos?.results||[]; if(!videos.some(v=>v.site==='YouTube'&&v.type==='Trailer')){try{videos=(await tmdb(`movie/${id}/videos`,{language:'en-US'})).results||[];}catch{}}
   return NextResponse.json({source:'tmdb',movie:{...safe(m),runtime:m.runtime,director,cast:m.credits?.cast?.slice(0,12).map(p=>({name:p.name,character:p.character,profile_path:p.profile_path})),videos:videos.filter(v=>v.site==='YouTube'&&['Trailer','Teaser'].includes(v.type)&&/^[\w-]{11}$/.test(v.key)),recommendations:(m.recommendations?.results||[]).filter(v=>!v.adult).map(safe)}});
  }
  if(mode==='gallery'){
   const results=await Promise.allSettled(previewMovies.map(m=>tmdb(`movie/${m.id}`)));
   const movies=results.filter(r=>r.status==='fulfilled'&&!r.value.adult).map(r=>safe(r.value));
   if(!movies.length)throw new Error('No se pudo cargar la selección');
   return NextResponse.json({source:'tmdb',results:movies,page:1,total_pages:1});
  }
  const filters={with_genres:genre,primary_release_year:year,'vote_average.gte':rating||null,'vote_count.gte':rating?20:null,include_adult:false,include_video:false,sort_by:'popularity.desc',page};
  let data;
  if(mode==='random'){
   const p=await tmdb('discover/movie',{...filters,page:1,'vote_count.gte':30});
   const n=1+Math.floor(Math.random()*Math.max(1,Math.min(p.total_pages||1,15)));
   data=n===1?p:await tmdb('discover/movie',{...filters,page:n,'vote_count.gte':30});
   const pool=(data.results||[]).filter(m=>!m.adult);return NextResponse.json({source:'tmdb',results:pool.length?[safe(pool[Math.floor(Math.random()*pool.length)])]:[]});
  }
  if(q){data=await tmdb('search/movie',{query:q,include_adult:false,page,primary_release_year:year});}
  else if(mode==='upcoming')data=await tmdb('movie/upcoming',{page,region:'CO'});
  else if(mode==='discover'||genre||year||rating)data=await tmdb('discover/movie',filters);
  else data=await tmdb('movie/popular',{page});
  const results=(data.results||[]).filter(m=>!m.adult&&(!genre||m.genre_ids?.includes(genre))&&(!year||m.release_date?.startsWith(String(year)))&&(!rating||m.vote_average>=rating)).map(safe);
  return NextResponse.json({source:'tmdb',results,page:data.page||page,total_pages:Math.min(500,data.total_pages||1)});
 }catch(e){return NextResponse.json({error:'No fue posible consultar TMDB. Comprueba la conexión y las credenciales en .env.local.'},{status:502});}
}

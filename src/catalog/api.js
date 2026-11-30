export async function requestMovies(params,signal){
 const search=new URLSearchParams(Object.entries(params).filter(([,v])=>v!==''&&v!=null));
 const response=await fetch(`/api/movies?${search}`,{signal});
 const data=await response.json();if(!response.ok)throw new Error(data.error||'No se pudo cargar el catálogo.');return data;
}

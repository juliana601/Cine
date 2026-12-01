
import { posterUrl } from './preview';

let galleryForVisit = null;
let galleryRequest = null;

export async function requestMovies(params, signal) {
  const search = new URLSearchParams(
    Object.entries(params).filter(
      ([, v]) => v !== '' && v != null
    )
  );

  const response = await fetch(`/api/movies?${search}`, {
    signal,
    ...(params.mode === 'gallery'
      ? { cache: 'no-store' }
      : {})
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.error || 'No se pudo cargar el catálogo.'
    );
  }

  return data;
}

function preloadPoster(movie) {
  return new Promise(resolve => {
    const url = posterUrl(movie, 'w342');

    if (!url) {
      resolve();
      return;
    }

    const image = new Image();
    const timeout = setTimeout(resolve, 4000);

    function finish() {
      clearTimeout(timeout);
      resolve();
    }

    image.crossOrigin = 'anonymous';
    image.onload = finish;
    image.onerror = finish;
    image.src = url;
  });
}

export function loadGalleryForVisit() {
  if (galleryForVisit) {
    return Promise.resolve(galleryForVisit);
  }

  if (!galleryRequest) {
    galleryRequest = requestMovies({ mode: 'gallery' })
      .then(async data => {
        await Promise.all(
          (data.results || []).map(preloadPoster)
        );

        galleryForVisit = data;
        return data;
      })
      .finally(() => {
        galleryRequest = null;
      });
  }

  return galleryRequest;
}

// Una selección por género durante la visita; se renueva al recargar.
const moodCache = new Map();
export async function loadMoodForVisit(genre, signal) {
  if (signal?.aborted) throw new DOMException('Aborted', 'AbortError');
  if (moodCache.has(genre)) return moodCache.get(genre);
  const first = await requestMovies({mode:'discover', genre, page:1}, signal);
  let pool = [...(first.results || [])];
  const total = Math.min(first.total_pages || 1, 10);
  if (total > 1) {
    const page = 2 + Math.floor(Math.random() * (total - 1));
    try {
      const extra = await requestMovies({mode:'discover', genre, page}, signal);
      pool.push(...(extra.results || []));
    } catch (error) { if (signal?.aborted) throw error; }
  }
  const unique = [...new Map(pool.filter(movie=>movie.poster_path).map(movie=>[movie.id,movie])).values()];
  for(let i=unique.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [unique[i],unique[j]]=[unique[j],unique[i]];
  }
  if(signal?.aborted) throw new DOMException('Aborted','AbortError');
  const results=unique.slice(0,6);
  if(results.length) moodCache.set(genre,results);
  return results;
}

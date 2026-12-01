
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

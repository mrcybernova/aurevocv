// CU_RIOUS TECH Full Movie API — direct client-side service
// Base: https://curiousapis.name.ng/full_movie  (requires API key)

const MOVIE_API_BASE = import.meta.env.VITE_MOVIE_API_BASE || "https://curiousapis.name.ng/full_movie";


const API_KEY = typeof import.meta.env !== 'undefined' 
  ? (import.meta.env.VITE_MOVIE_API_KEY || "") 
  : "";

async function movieFetch(endpoint) {
  const separator = endpoint.includes("?") ? "&" : "?";
  const keyParam = API_KEY ? `api_key=${API_KEY}` : "";
  const url = `${MOVIE_API_BASE}${endpoint}${separator}${keyParam}`;
  
  const headers = { Accept: "application/json" };
  
  if (API_KEY) {
    headers["X-API-Key"] = API_KEY;
    headers["Authorization"] = `Bearer ${API_KEY}`;
  }
  
  const res = await fetch(url, { headers });
  
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Movie API error ${res.status}: ${text.slice(0, 200)}`);
  }
  return res.json();
}

function normalizeListItem(item) {
  return {
    id: item.imdb_id,
    imdbId: item.imdb_id,
    title: item.title,
    posterUrl: item.poster || null,
    backdropUrl: item.poster || null,
    releaseDate: item.year ? `${item.year}-01-01` : null,
    year: item.year || null,
    genres: [],
    rating: null,
    cast: item.cast || null,
    type: item.type || "movie",
    synopsis: null,
    source: "curious",
  };
}

function normalizeDetail(data) {
  const d = data?.data ?? data;
  const rd = d.releaseDate;
  return {
    id: d.imdbId,
    imdbId: d.imdbId,
    title: d.title,
    synopsis: d.overview || null,
    posterUrl: d.poster || null,
    backdropUrl: d.poster || null,
    releaseDate: rd
      ? `${rd.year}-${String(rd.month).padStart(2, "0")}-${String(rd.day).padStart(2, "0")}`
      : null,
    year: d.year || null,
    runtimeMinutes: d.runtimeSeconds ? Math.round(d.runtimeSeconds / 60) : null,
    runtimeText: d.runtime || null,
    cast: (d.cast ?? []).map((c) => c.name),
    directors: (d.directors ?? []).map((x) => x.name),
    writers: (d.writers ?? []).map((x) => x.name),
    genres: d.genres ?? [],
    rating: typeof d.rating === "number" ? d.rating : null,
    votes: d.votes ?? null,
    type: d.type || "movie",
    typeText: d.typeText || null,
    source: "curious",
  };
}

const SOURCE_PRIORITY = {
  "vidsrc_sh": 1,
  "vidlink": 2,
  "autoembed": 3,
  "vidsrc": 4,
  "multiembed": 5,
  "vidsrcme": 6,
};

function sortSources(sources) {
  return sources.sort((a, b) => {
    const aPriority = SOURCE_PRIORITY[a.name] || 99;
    const bPriority = SOURCE_PRIORITY[b.name] || 99;
    return aPriority - bPriority;
  });
}

export async function searchMovies(query) {
  const data = await movieFetch(`/search?q=${encodeURIComponent(query)}`);
  return (data.results ?? []).map(normalizeListItem);
}

export async function getTrendingMovies(query = "avengers") {
  const data = await movieFetch(`/trending?q=${encodeURIComponent(query)}`);
  return (data.results ?? []).map(normalizeListItem);
}

export async function getPopularMovies() {
  const currentYear = new Date().getFullYear();
  
  const queries = [
    "avengers", "batman", "spider-man", "transformers",
    "john wick", "top gun", "black panther", "mission impossible",
    "guardians galaxy", "fast furious", "star wars", "harry potter",
    "jurassic", "matrix", "iron man", "thor", "superman",
    "wonder woman", "flash", "aquaman", "shazam",
  ];
  
  const settled = await Promise.allSettled(
    queries.map((q) => getTrendingMovies(q))
  );
  
  const seen = new Map();
  
  for (const r of settled) {
    if (r.status === "fulfilled") {
      for (const m of r.value) {
        if (!seen.has(m.imdbId) && m.year <= currentYear) {
          seen.set(m.imdbId, m);
        }
      }
    }
  }
  
  const movies = Array.from(seen.values());
  movies.sort((a, b) => (b.year || 0) - (a.year || 0));
  
  return movies;
}

export async function getMovieDetail(imdbId) {
  const data = await movieFetch(`/detail?id=${encodeURIComponent(imdbId)}`);
  return normalizeDetail(data);
}

export async function getMovieRatings(imdbId) {
  const data = await movieFetch(`/ratings?id=${encodeURIComponent(imdbId)}`);
  const row = data?.data?.[0];
  return row ? { rating: row.rating, votes: row.votes } : null;
}

export async function getMovieStream(imdbId) {
  const data = await movieFetch(`/stream/movie?id=${encodeURIComponent(imdbId)}`);
  const sources = sortSources(data.sources ?? []);
  return {
    sources,
    tmdbId: data.tmdb_id ?? null,
    title: data.title ?? "",
    imdbId: data.imdb_id ?? imdbId,
  };
}

export async function getTvStream(imdbId, season = 1, episode = 1) {
  const data = await movieFetch(
    `/stream/tv?id=${encodeURIComponent(imdbId)}&season=${season}&episode=${episode}`
  );
  const sources = sortSources(data.sources ?? []);
  return {
    sources,
    tmdbId: data.tmdb_id ?? null,
    title: data.title ?? "",
    imdbId: data.imdb_id ?? imdbId,
  };
}

export async function getFullMovieData(imdbId) {
  const [detail, ratings, stream] = await Promise.all([
    getMovieDetail(imdbId),
    getMovieRatings(imdbId).catch(() => null),
    getMovieStream(imdbId).catch(() => ({ sources: [] })),
  ]);
  return {
    ...detail,
    rating: detail.rating ?? ratings?.rating ?? null,
    votes: detail.votes ?? ratings?.votes ?? null,
    streamSources: stream.sources,
    tmdbId: stream.tmdbId,
  };
}

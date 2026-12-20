// Real activity tracking — stored in localStorage, no fake numbers.
// Every play, download, and watch is recorded with timestamp and metadata.

const KEY = "aurevo_activity";

function readAll() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || [];
  } catch {
    return [];
  }
}

function writeAll(items) {
  localStorage.setItem(KEY, JSON.stringify(items));
}

// ---------- Recording ----------

export function recordMovieWatch(movie) {
  const items = readAll();
  const entry = {
    id: `watch-${Date.now()}`,
    type: "movie_watch",
    title: movie.title,
    imdbId: movie.imdbId || movie.id,
    posterUrl: movie.posterUrl || null,
    streamUrl: movie.streamUrl || null,
    timestamp: Date.now(),
    completed: false,
  };
  // Remove previous incomplete entry for same movie, add fresh one
  const filtered = items.filter((i) => !(i.type === "movie_watch" && i.imdbId === entry.imdbId));
  filtered.unshift(entry);
  writeAll(filtered.slice(0, 500)); // cap at 500 entries
  return entry;
}

export function recordSongPlay(track) {
  const items = readAll();
  const entry = {
    id: `song-${Date.now()}`,
    type: "song_play",
    title: track.title,
    artist: track.artist || track.channelTitle || "Unknown",
    thumbnailUrl: track.thumbnailUrl || track.coverUrl || null,
    videoId: track.id,
    timestamp: Date.now(),
  };
  // Deduplicate: remove older entry for same song
  const filtered = items.filter((i) => !(i.type === "song_play" && i.videoId === entry.videoId));
  filtered.unshift(entry);
  writeAll(filtered.slice(0, 500));
  return entry;
}

export function recordDownload(movie, quality, sizeLabel) {
  const items = readAll();
  const entry = {
    id: `dl-${Date.now()}`,
    type: "download",
    title: movie.title,
    imdbId: movie.imdbId || movie.id,
    posterUrl: movie.posterUrl || null,
    quality: quality || "any",
    sizeLabel: sizeLabel || null,
    magnetUrl: movie.magnetUrl || null,
    timestamp: Date.now(),
  };
  const filtered = items.filter((i) => !(i.type === "download" && i.imdbId === entry.imdbId && i.quality === entry.quality));
  filtered.unshift(entry);
  writeAll(filtered.slice(0, 500));
  return entry;
}

// ---------- Stats ----------

export function getStats() {
  const items = readAll();
  return {
    moviesWatched: items.filter((i) => i.type === "movie_watch").length,
    songsPlayed: items.filter((i) => i.type === "song_play").length,
    downloads: items.filter((i) => i.type === "download").length,
  };
}

// ---------- History ----------

export function getHistory() {
  return readAll();
}

export function getWatchHistory() {
  return readAll().filter((i) => i.type === "movie_watch");
}

export function getSongHistory() {
  return readAll().filter((i) => i.type === "song_play");
}

export function getDownloadHistory() {
  return readAll().filter((i) => i.type === "download");
}

export function removeHistoryEntry(id) {
  const items = readAll().filter((i) => i.id !== id);
  writeAll(items);
}

export function clearHistory() {
  localStorage.removeItem(KEY);
}

import { useState, useEffect } from "react";
import MovieCarousel from "../components/cards/MovieCarousel.jsx";
import { MovieCard, MusicCard } from "../components/cards/Cards.jsx";
import { getPopularMovies, getFullMovieData } from "../services/movieApi.js";
import { searchMusicVideos } from "../services/api.js";
import { isPaidUser } from "../services/subscription.js";
import { recordMovieWatch } from "../services/activityTracker.js";
import PlayerModal from "../components/PlayerModal.jsx";

export default function Home() {
  const [movies, setMovies] = useState([]);
  const [musicVideos, setMusicVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [playerOpen, setPlayerOpen] = useState(false);
  const [streamSources, setStreamSources] = useState([]);
  const [activeSource, setActiveSource] = useState(0);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState(null);

  useEffect(() => { loadContent(); }, []);

  async function loadContent() {
    try {
      setLoading(true);
      setError(null);
      const movieData = await getPopularMovies();
      setMovies(movieData || []);
      const musicData = await searchMusicVideos("trending music videos 2026").catch(() => []);
      setMusicVideos(musicData || []);
    } catch (err) {
      console.error("Failed to load content:", err);
      setError("Failed to load content. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  const handlePlayMovie = async (movie) => {
    setSelectedMovie(movie);
    setPlayerOpen(true);
    setDetailLoading(true);
    setDetailError(null);
    setStreamSources([]);
    setActiveSource(0);
    try {
      const full = await getFullMovieData(movie.imdbId || movie.id);
      
      if (!full || (!full.imdbId && !full.title)) {
        throw new Error("Invalid movie data received");
      }
      
      setSelectedMovie(full);
      setStreamSources(full.streamSources || []);
      recordMovieWatch(movie);
    } catch (err) {
      console.error("Failed to load stream:", err);
      setDetailError(err.message || "Could not load movie. Please try again.");
    } finally {
      setDetailLoading(false);
    }
  };

  const handlePlayMusic = (track) => {
    if (track.videoUrl) window.open(track.videoUrl, '_blank');
  };

  const closePlayer = () => {
    setPlayerOpen(false);
    setSelectedMovie(null);
    setStreamSources([]);
    setActiveSource(0);
    setDetailError(null);
  };

  if (loading) return (
    <div className="page">
      <div className="loading-container">
        <div className="loading-spinner" />
        <p>Loading amazing content...</p>
      </div>
    </div>
  );

  if (error) return (
    <div className="page">
      <div className="error-container">
        <p>{error}</p>
        <button onClick={loadContent} className="retry-btn">Try Again</button>
      </div>
    </div>
  );

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Welcome back</h1>
          <p>Pick up a film, queue up an album, or catch the newest music videos.</p>
        </div>
      </div>

      {movies.length > 0 && (
        <MovieCarousel items={movies.slice(0, 5)} onPlayTrailer={handlePlayMovie} />
      )}

      {playerOpen && selectedMovie && (
        <PlayerModal
          movie={selectedMovie}
          loading={detailLoading}
          error={detailError}
          streamSources={streamSources}
          activeSource={activeSource}
          onSourceChange={setActiveSource}
          onClose={closePlayer}
          paid={isPaidUser()}
        />
      )}

      <h2 className="section-title">Trending Movies</h2>
      <div className="rail">
        {movies.slice(0, 12).map((movie) => (
          <MovieCard key={movie.id} movie={movie} onPlay={() => handlePlayMovie(movie)} />
        ))}
      </div>

      <h2 className="section-title">Fresh Music Videos</h2>
      <div className="rail">
        {musicVideos.slice(0, 12).map((video) => (
          <MusicCard key={video.id} track={video} onPlay={() => handlePlayMusic(video)} />
        ))}
      </div>
    </div>
  );
}

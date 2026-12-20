import { useState, useEffect } from "react";
import { MovieCard } from "../components/cards/Cards.jsx";
import { searchMovies, getPopularMovies, getFullMovieData } from "../services/movieApi.js";
import { useAuth } from "../context/AuthContext.jsx";
import { isPaidUser } from "../services/subscription.js";
import { recordMovieWatch } from "../services/activityTracker.js";
import PlayerModal from "../components/PlayerModal.jsx";

export default function Movies() {
  const { user } = useAuth();
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);

  const [selectedMovie, setSelectedMovie] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState(null);
  const [streamSources, setStreamSources] = useState([]);
  const [activeSource, setActiveSource] = useState(0);

  const isFree = !user;

  useEffect(() => { loadMovies(); }, []);

  async function loadMovies() {
    setLoading(true);
    setError(null);
    try {
      const data = await getPopularMovies();
      setMovies(data || []);
    } catch (err) {
      console.error("Failed to load movies:", err);
      setError("Failed to load movies. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleSearch(e) {
    e.preventDefault();
    if (!searchQuery.trim()) {
      setIsSearching(false);
      loadMovies();
      return;
    }
    setLoading(true);
    setIsSearching(true);
    try {
      const data = await searchMovies(searchQuery);
      setMovies(data || []);
    } catch (err) {
      console.error("Search failed:", err);
      setError("Search failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleOpenMovie(movie) {
    setSelectedMovie(movie);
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
      console.error("Failed to load movie detail:", err);
      setDetailError(err.message || "Could not load movie details. Please try again.");
    } finally {
      setDetailLoading(false);
    }
  }

  function closeModal() {
    setSelectedMovie(null);
    setDetailError(null);
    setStreamSources([]);
    setActiveSource(0);
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Movies</h1>
          <p>{isFree ? "Free tier: 480p quality. Upgrade for HD/4K streaming." : "Full-quality streaming, unlimited access."}</p>
        </div>
      </div>

      <form onSubmit={handleSearch} className="movies-search">
        <div className="search-input-wrapper">
          <svg className="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="text"
            placeholder="Search movies..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-input"
          />
          {searchQuery && (
            <button
              type="button"
              className="clear-btn"
              onClick={() => { setSearchQuery(""); setIsSearching(false); loadMovies(); }}
            >
              ×
            </button>
          )}
        </div>
        <button type="submit" className="btn btn-primary">Search</button>
      </form>

      {loading && (
        <div className="loading-container">
          <div className="loading-spinner" />
          <p>Loading movies...</p>
        </div>
      )}

      {error && !loading && (
        <div className="error-container">
          <p>{error}</p>
          <button onClick={loadMovies} className="btn btn-primary">Try Again</button>
        </div>
      )}

      {!loading && !error && (
        <>
          <div className="grid">
            {movies.map((movie) => (
              <MovieCard key={movie.id} movie={movie} onPlay={handleOpenMovie} />
            ))}
          </div>
          {movies.length === 0 && (
            <div className="error-container">
              <p>No movies found.</p>
              <button onClick={loadMovies} className="btn btn-primary">Reload</button>
            </div>
          )}
        </>
      )}

      {selectedMovie && (
        <PlayerModal
          movie={selectedMovie}
          loading={detailLoading}
          error={detailError}
          streamSources={streamSources}
          activeSource={activeSource}
          onSourceChange={setActiveSource}
          onClose={closeModal}
          paid={isPaidUser()}
        />
      )}
    </div>
  );
}

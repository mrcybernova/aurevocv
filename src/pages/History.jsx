import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getHistory, removeHistoryEntry, clearHistory } from "../services/activityTracker.js";
import { getMovieStream } from "../services/movieApi.js";

export default function History() {
  const [history, setHistory] = useState([]);
  const [filter, setFilter] = useState("all");
  const navigate = useNavigate();

  useEffect(() => {
    setHistory(getHistory());
  }, []);

  const filtered = filter === "all" ? history : history.filter((i) => {
    if (filter === "movies") return i.type === "movie_watch";
    if (filter === "songs") return i.type === "song_play";
    if (filter === "downloads") return i.type === "download";
    return true;
  });

  async function handleResumeWatch(item) {
    if (!item.imdbId) return;
    try {
      const stream = await getMovieStream(item.imdbId);
      const url = stream.sources?.[0]?.embed_url;
      if (url) {
        // Open in player modal via navigation state
        navigate("/movies", { state: { resumeMovie: item, streamUrl: url } });
      }
    } catch (err) {
      console.error("Resume failed:", err);
    }
  }

  function handleRemove(id) {
    removeHistoryEntry(id);
    setHistory(getHistory());
  }

  function timeAgo(ts) {
    const diff = Date.now() - ts;
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return "just now";
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    return `${days}d ago`;
  }

  const typeLabel = { movie_watch: "🎬 Watched", song_play: "🎵 Played", download: "⬇️ Downloaded" };
  const typeColor = { movie_watch: "#e50914", song_play: "#2ecc71", download: "#3498db" };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>History</h1>
          <p>Your watches, plays, and downloads. Resume anything anytime.</p>
        </div>
        <button
          onClick={() => { clearHistory(); setHistory([]); }}
          style={{
            padding: "8px 16px", borderRadius: 8, border: "1px solid #333",
            background: "#1a1a1a", color: "#888", cursor: "pointer", fontSize: "0.8rem",
          }}
        >
          Clear All
        </button>
      </div>

      {/* Filter tabs */}
      <div style={{ display: "flex", gap: 8, marginBottom: 24, flexWrap: "wrap" }}>
        {["all", "movies", "songs", "downloads"].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            style={{
              padding: "8px 18px", borderRadius: 20, border: "none", cursor: "pointer",
              fontSize: "0.82rem", fontWeight: 600,
              background: filter === f ? "#e50914" : "#1a1a1a",
              color: filter === f ? "#fff" : "#666",
            }}
          >
            {f === "all" ? "All" : f === "movies" ? "🎬 Movies" : f === "songs" ? "🎵 Songs" : "⬇️ Downloads"}
          </button>
        ))}
      </div>

      {filtered.length === 0 && (
        <div style={{ textAlign: "center", padding: "60px 20px", color: "#333" }}>
          <p style={{ fontSize: "2.5rem", margin: "0 0 12px" }}>🕐</p>
          <p>No history yet. Start watching or listening!</p>
        </div>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {filtered.map((item) => (
          <div
            key={item.id}
            style={{
              display: "flex", alignItems: "center", gap: 14,
              background: "#0f0f0f", border: "1px solid #1a1a1a",
              borderRadius: 12, padding: "12px 16px",
            }}
          >
            {/* Thumbnail */}
            {item.posterUrl || item.thumbnailUrl ? (
              <img
                src={item.posterUrl || item.thumbnailUrl}
                alt=""
                style={{ width: 48, height: 64, objectFit: "cover", borderRadius: 6, flexShrink: 0 }}
              />
            ) : (
              <div style={{
                width: 48, height: 64, borderRadius: 6, flexShrink: 0,
                background: "#1a1a1a", display: "flex", alignItems: "center",
                justifyContent: "center", fontSize: "1.2rem",
              }}>
                {item.type === "movie_watch" ? "🎬" : item.type === "song_play" ? "🎵" : "⬇️"}
              </div>
            )}

            {/* Info */}
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ color: "#ddd", fontSize: "0.9rem", fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {item.title}
              </div>
              <div style={{ color: "#444", fontSize: "0.75rem", marginTop: 4, display: "flex", gap: 10, flexWrap: "wrap" }}>
                <span style={{ color: typeColor[item.type] }}>{typeLabel[item.type]}</span>
                {item.quality && <span>Quality: {item.quality}</span>}
                {item.sizeLabel && <span>{item.sizeLabel}</span>}
                {item.artist && <span>{item.artist}</span>}
                <span>{timeAgo(item.timestamp)}</span>
              </div>
            </div>

            {/* Actions */}
            <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
              {item.type === "movie_watch" && item.imdbId && (
                <button
                  onClick={() => handleResumeWatch(item)}
                  style={{
                    padding: "6px 14px", borderRadius: 6, border: "none",
                    background: "#e50914", color: "#fff", cursor: "pointer",
                    fontSize: "0.78rem", fontWeight: 600,
                  }}
                >
                  ▶ Resume
                </button>
              )}
              {item.type === "download" && item.magnetUrl && (
                <a
                  href={item.magnetUrl}
                  style={{
                    padding: "6px 14px", borderRadius: 6, border: "none",
                    background: "#1a3a5a", color: "#5dade2", textDecoration: "none",
                    fontSize: "0.78rem", fontWeight: 600,
                  }}
                >
                  ↻ Re-download
                </a>
              )}
              <button
                onClick={() => handleRemove(item.id)}
                style={{
                  padding: "6px 10px", borderRadius: 6, border: "1px solid #222",
                  background: "transparent", color: "#333", cursor: "pointer", fontSize: "0.78rem",
                }}
              >
                ✕
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

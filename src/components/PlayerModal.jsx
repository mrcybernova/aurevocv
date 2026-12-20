import { useState, useRef, useEffect } from "react";

export default function PlayerModal({ 
  movie, 
  loading, 
  error, 
  streamSources, 
  activeSource, 
  onSourceChange, 
  onClose,
  paid 
}) {
  const currentSrc = streamSources[activeSource]?.embed_url || null;
  const playerRef = useRef(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [iframeLoaded, setIframeLoaded] = useState(false);
  const [iframeError, setIframeError] = useState(false);

  useEffect(() => {
    setIframeLoaded(false);
    setIframeError(false);
  }, [currentSrc]);

  useEffect(() => {
    function handleFullscreenChange() {
      const isCurrentlyFullscreen = !!(
        document.fullscreenElement ||
        document.webkitFullscreenElement ||
        document.mozFullScreenElement ||
        document.msFullscreenElement
      );
      setIsFullscreen(isCurrentlyFullscreen);
    }

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
    document.addEventListener('mozfullscreenchange', handleFullscreenChange);
    document.addEventListener('MSFullscreenChange', handleFullscreenChange);

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
      document.removeEventListener('mozfullscreenchange', handleFullscreenChange);
      document.removeEventListener('MSFullscreenChange', handleFullscreenChange);
    };
  }, []);

  function toggleFullscreen() {
    if (!playerRef.current) return;
    
    if (!isFullscreen) {
      const elem = playerRef.current;
      
      if (elem.requestFullscreen) {
        elem.requestFullscreen().catch(err => {
          if (elem.webkitRequestFullscreen) {
            elem.webkitRequestFullscreen();
          }
        });
      } else if (elem.webkitRequestFullscreen) {
        elem.webkitRequestFullscreen();
      } else if (elem.mozRequestFullScreen) {
        elem.mozRequestFullScreen();
      } else if (elem.msRequestFullscreen) {
        elem.msRequestFullscreen();
      }
      
      setIsFullscreen(true);
      
      if (screen.orientation && screen.orientation.lock) {
        screen.orientation.lock('landscape').catch(() => {});
      }
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      } else if (document.webkitExitFullscreen) {
        document.webkitExitFullscreen();
      } else if (document.mozCancelFullScreen) {
        document.mozCancelFullScreen();
      } else if (document.msExitFullscreen) {
        document.msExitFullscreen();
      }
      
      setIsFullscreen(false);
      
      if (screen.orientation && screen.orientation.unlock) {
        screen.orientation.unlock();
      }
    }
  }

  if (loading) {
    return (
      <div onClick={onClose} style={{
        position: "fixed", inset: 0, background: "rgba(0,0,0,0.95)",
        display: "flex", alignItems: "center", justifyContent: "center",
        zIndex: 1000, padding: "8px",
      }}>
        <div onClick={(e) => e.stopPropagation()} style={{
          width: "100%", maxWidth: "1100px", height: "95vh",
          display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
          borderRadius: "16px", background: "#0a0a0a", 
          border: "1px solid rgba(255,255,255,0.1)",
          position: "relative", gap: "16px",
        }}>
          <button onClick={onClose} style={{
            position: "absolute", top: 10, right: 10,
            width: 40, height: 40, borderRadius: "50%", border: "none",
            background: "rgba(0,0,0,0.85)", color: "#fff", fontSize: 24,
            cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            ×
          </button>
          <div style={{
            width: "48px", height: "48px",
            border: "3px solid rgba(255,255,255,0.1)",
            borderTopColor: "#fff",
            borderRadius: "50%",
            animation: "spin 1s linear infinite",
          }} />
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
          <p style={{ color: "#888", fontSize: "1rem" }}>Loading movie details...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div onClick={onClose} style={{
        position: "fixed", inset: 0, background: "rgba(0,0,0,0.95)",
        display: "flex", alignItems: "center", justifyContent: "center",
        zIndex: 1000, padding: "8px",
      }}>
        <div onClick={(e) => e.stopPropagation()} style={{
          width: "100%", maxWidth: "1100px", height: "95vh",
          display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
          borderRadius: "16px", background: "#0a0a0a", 
          border: "1px solid rgba(255,255,255,0.1)",
          position: "relative", gap: "16px", padding: "24px",
        }}>
          <button onClick={onClose} style={{
            position: "absolute", top: 10, right: 10,
            width: 40, height: 40, borderRadius: "50%", border: "none",
            background: "rgba(0,0,0,0.85)", color: "#fff", fontSize: 24,
            cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            ×
          </button>
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#f87171" strokeWidth="2">
            <circle cx="12" cy="12" r="10"/>
            <line x1="12" y1="8" x2="12" y2="12"/>
            <line x1="12" y1="16" x2="12.01" y2="16"/>
          </svg>
          <p style={{ color: "#f87171", fontSize: "1rem", textAlign: "center" }}>{error}</p>
          <p style={{ color: "#666", fontSize: "0.85rem", textAlign: "center" }}>
            Try selecting a different source or try again later.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div onClick={onClose} style={{
      position: "fixed", inset: 0, background: "rgba(0,0,0,0.95)",
      display: "flex", alignItems: "center", justifyContent: "center",
      zIndex: 1000, padding: "8px",
    }}>
      <div onClick={(e) => e.stopPropagation()} style={{
        width: "100%", maxWidth: "1100px", height: "95vh",
        overflowY: "auto", borderRadius: "16px",
        background: "#0a0a0a", border: "1px solid rgba(255,255,255,0.1)",
        position: "relative",
      }}>
        <button onClick={onClose} aria-label="Close" style={{
          position: "absolute", top: 10, right: 10, zIndex: 20,
          width: 40, height: 40, borderRadius: "50%", border: "none",
          background: "rgba(0,0,0,0.85)", color: "#fff", fontSize: 24,
          cursor: "pointer", display: "flex", alignItems: "center",
          justifyContent: "center", lineHeight: 1,
        }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="18" y1="6" x2="6" y2="18"/>
            <line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>

        <div 
          ref={playerRef}
          style={{ 
            position: "relative", 
            width: "100%", 
            aspectRatio: isFullscreen ? "auto" : "16/9", 
            height: isFullscreen ? "100vh" : "auto",
            background: "#000", 
            overflow: "hidden",
          }}
        >
          {currentSrc ? (
            <>
              {!iframeLoaded && !iframeError && (
                <div style={{
                  position: "absolute", inset: 0,
                  display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
                  background: "#000", zIndex: 10, gap: "12px",
                }}>
                  <div style={{
                    width: "40px", height: "40px",
                    border: "3px solid rgba(255,255,255,0.1)",
                    borderTopColor: "#fff",
                    borderRadius: "50%",
                    animation: "spin 1s linear infinite",
                  }} />
                  <span style={{ color: "#666", fontSize: "0.9rem" }}>Loading player...</span>
                </div>
              )}
              
              {iframeError && (
                <div style={{
                  position: "absolute", inset: 0,
                  display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
                  background: "#000", zIndex: 10, gap: "12px", padding: "20px",
                }}>
                  <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#f87171" strokeWidth="2">
                    <circle cx="12" cy="12" r="10"/>
                    <line x1="12" y1="8" x2="12" y2="12"/>
                    <line x1="12" y1="16" x2="12.01" y2="16"/>
                  </svg>
                  <span style={{ color: "#f87171", fontSize: "0.9rem" }}>Failed to load player</span>
                  <span style={{ color: "#666", fontSize: "0.8rem" }}>Try another source</span>
                </div>
              )}

              <iframe
                key={currentSrc}
                src={currentSrc}
                title={movie.title}
                allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
                allowFullScreen
                onLoad={() => setIframeLoaded(true)}
                onError={() => setIframeError(true)}
                style={{ 
                  position: "absolute", inset: 0, width: "100%", height: "100%", 
                  border: "none", opacity: iframeLoaded ? 1 : 0,
                  transition: "opacity 0.3s ease",
                }}
              />
              
              <button
                onClick={toggleFullscreen}
                style={{
                  position: "absolute",
                  bottom: 12,
                  right: 12,
                  zIndex: 30,
                  background: "rgba(0,0,0,0.8)",
                  border: "1px solid rgba(255,255,255,0.2)",
                  borderRadius: 8,
                  color: "#fff",
                  padding: "8px 14px",
                  fontSize: "0.82rem",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  fontWeight: 600,
                }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  {isFullscreen ? (
                    <path d="M8 3v3a2 2 0 01-2 2H3m18 0h-3a2 2 0 01-2-2V3m0 18v-3a2 2 0 012-2h3M3 16h3a2 2 0 012 2v3" />
                  ) : (
                    <path d="M8 3H5a2 2 0 00-2 2v3m18 0V5a2 2 0 00-2-2h-3m0 18h3a2 2 0 002-2v-3M3 16v3a2 2 0 002 2h3" />
                  )}
                </svg>
                {isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
              </button>
            </>
          ) : (
            <>
              {movie.backdropUrl && (
                <img src={movie.backdropUrl} alt="" style={{
                  position: "absolute", inset: 0, width: "100%", height: "100%",
                  objectFit: "cover", opacity: 0.25,
                }} />
              )}
              <div style={{
                position: "absolute", inset: 0, display: "flex",
                alignItems: "center", justifyContent: "center",
                color: "#666", textAlign: "center", padding: 20, fontSize: "1rem",
              }}>
                {streamSources.length === 0
                  ? "No stream sources available for this title yet. Try another movie."
                  : "Select a source below to play."}
              </div>
            </>
          )}
        </div>

        {streamSources.length > 1 && (
          <div style={{
            display: "flex", gap: 8, padding: "12px 20px",
            borderBottom: "1px solid rgba(255,255,255,0.05)", overflowX: "auto",
            alignItems: "center", flexWrap: "wrap",
          }}>
            <span style={{ color: "#555", fontSize: "0.75rem", flexShrink: 0 }}>Sources:</span>
            {streamSources.map((s, i) => (
              <button key={s.name} onClick={() => onSourceChange(i)} style={{
                padding: "6px 16px", borderRadius: "20px", border: "none",
                fontSize: "0.82rem", cursor: "pointer", flexShrink: 0,
                background: i === activeSource ? "#fff" : "rgba(255,255,255,0.08)",
                color: i === activeSource ? "#000" : "#888",
                fontWeight: i === activeSource ? "700" : "400",
                transition: "all 0.2s ease",
              }}>{s.name}</button>
            ))}
          </div>
        )}

        <div style={{ padding: "24px" }}>
          <h2 style={{ margin: "0 0 8px", color: "#fff", fontSize: "1.6rem" }}>{movie.title}</h2>
          <p style={{ color: "#666", fontSize: "0.88rem", margin: "0 0 16px" }}>
            {movie.year || movie.releaseDate?.split("-")[0]}
            {movie.rating ? `  •  ★ ${movie.rating}/10` : ""}
            {movie.genres?.length ? `  •  ${movie.genres.join(", ")}` : ""}
            {movie.runtimeText ? `  •  ${movie.runtimeText}` : ""}
          </p>

          {movie.directors?.length > 0 && (
            <p style={{ color: "#444", fontSize: "0.82rem", margin: "0 0 12px" }}>
              Directed by {movie.directors.join(", ")}
            </p>
          )}

          {movie.synopsis && (
            <p style={{ color: "#999", fontSize: "0.95rem", lineHeight: 1.8, margin: "0 0 20px" }}>
              {movie.synopsis}
            </p>
          )}

          {movie.cast?.length > 0 && (
            <div style={{ marginBottom: 24 }}>
              <h4 style={{ color: "#aaa", margin: "0 0 8px", fontSize: "0.82rem", textTransform: "uppercase", letterSpacing: "0.06em" }}>Cast</h4>
              <p style={{ color: "#555", fontSize: "0.88rem", margin: 0 }}>{movie.cast.slice(0, 10).join(", ")}</p>
            </div>
          )}

          <div style={{
            display: "flex", alignItems: "center", gap: 10, marginBottom: 16,
            padding: "10px 14px", background: "rgba(255,255,255,0.03)",
            borderRadius: 8, fontSize: "0.82rem",
          }}>
            <span style={{ color: "#666" }}>Quality:</span>
            <span style={{ 
              color: paid ? "#4ade80" : "#fbbf24", 
              fontWeight: 700,
              padding: "2px 8px",
              background: paid ? "rgba(74,222,128,0.1)" : "rgba(251,191,36,0.1)",
              borderRadius: 4,
            }}>
              {paid ? "1080p HD" : "480p"}
            </span>
            {!paid && (
              <span style={{ color: "#666", fontSize: "0.75rem" }}>
                Upgrade for HD quality
              </span>
            )}
          </div>

          {!paid && (
            <div style={{
              borderTop: "1px solid rgba(255,255,255,0.1)", paddingTop: 20, marginTop: 16,
              background: "rgba(255,255,255,0.03)", borderRadius: "12px", padding: "20px",
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.5">
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                </svg>
                <div style={{ flex: 1 }}>
                  <p style={{ margin: "0 0 4px", color: "#fff", fontSize: "0.95rem", fontWeight: 700 }}>
                    Upgrade to Premium
                  </p>
                  <p style={{ margin: 0, color: "#888", fontSize: "0.82rem" }}>
                    Watch in HD 720p, 1080p, and 4K with no ads and priority sources.
                  </p>
                </div>
                <a href="/payments" style={{
                  padding: "10px 20px", borderRadius: 8, background: "#fff",
                  color: "#000", textDecoration: "none", fontSize: "0.85rem", fontWeight: 700,
                }}>Upgrade</a>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

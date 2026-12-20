import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import "./ApiManagement.css";

// Use relative URL if same origin, otherwise use env var
const API_BASE = import.meta.env.VITE_API_BASE_URL || "";

export default function ApiManagement() {
  const { user } = useAuth();
  const [keys, setKeys] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [generating, setGenerating] = useState(false);
  const [newKey, setNewKey] = useState(null);
  const [copied, setCopied] = useState(false);
  const [debugInfo, setDebugInfo] = useState("");

  useEffect(() => {
    if (user) {
      fetchKeys();
    } else {
      setLoading(false);
      setError("Please sign in to manage API keys.");
    }
  }, [user]);

  async function getToken() {
    if (!user) {
      throw new Error("You must be signed in to generate API keys.");
    }
    try {
      const token = await user.getIdToken(true);
      return token;
    } catch (err) {
      throw new Error("Failed to get authentication token. Please sign in again.");
    }
  }

  async function fetchKeys() {
    setLoading(true);
    setError(null);
    setDebugInfo("");
    
    try {
      const token = await getToken();
      const url = `${API_BASE}/api/v1/developer/keys`;
      
      setDebugInfo(`Fetching: ${url}`);
      
      const res = await fetch(url, {
        method: "GET",
        headers: { 
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        }
      });
      
      setDebugInfo(`Response: ${res.status} ${res.statusText}`);
      
      if (!res.ok) {
        let errMessage = `Failed to fetch keys (${res.status})`;
        try {
          const errData = await res.json();
          errMessage = errData.error || errMessage;
        } catch {}
        throw new Error(errMessage);
      }
      
      const data = await res.json();
      setKeys(data.keys || []);
      setDebugInfo(`Loaded ${data.keys?.length || 0} keys`);
    } catch (err) {
      console.error("Failed to fetch API keys:", err);
      setError(err.message || "Failed to load API keys");
      setDebugInfo(`Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }

  async function generateKey() {
    setGenerating(true);
    setError(null);
    setNewKey(null);
    setDebugInfo("");
    
    try {
      const token = await getToken();
      const url = `${API_BASE}/api/v1/developer/keys`;
      
      setDebugInfo(`Generating key at: ${url}`);
      
      const res = await fetch(url, {
        method: "POST",
        headers: { 
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ 
          label: `Key ${keys.length + 1}`,
          tier: "free"
        })
      });
      
      setDebugInfo(`Response: ${res.status} ${res.statusText}`);
      
      if (!res.ok) {
        let errMessage = `Failed to generate key (${res.status})`;
        try {
          const errData = await res.json();
          errMessage = errData.error || errMessage;
        } catch {}
        throw new Error(errMessage);
      }
      
      const data = await res.json();
      setNewKey(data.key);
      setDebugInfo("Key generated successfully!");
      await fetchKeys();
    } catch (err) {
      console.error("Failed to generate key:", err);
      setError(err.message || "Failed to generate API key");
      setDebugInfo(`Error: ${err.message}`);
    } finally {
      setGenerating(false);
    }
  }

  async function revokeKey(keyId) {
    if (!confirm("Are you sure you want to revoke this API key?")) return;
    
    try {
      const token = await getToken();
      const res = await fetch(`${API_BASE}/api/v1/developer/keys/${keyId}`, {
        method: "DELETE",
        headers: { 
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        }
      });
      
      if (!res.ok) {
        let errMessage = "Failed to revoke key";
        try {
          const errData = await res.json();
          errMessage = errData.error || errMessage;
        } catch {}
        throw new Error(errMessage);
      }
      
      await fetchKeys();
    } catch (err) {
      console.error("Failed to revoke key:", err);
      setError(err.message || "Failed to revoke API key");
    }
  }

  function copyToClipboard(text) {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  if (!user) {
    return (
      <div className="page">
        <div className="page-header">
          <div>
            <h1>Developer API</h1>
            <p>Sign in to manage your API keys.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Developer API</h1>
          <p>Build with Aurevo's movie and music data. Free tier: 8 requests/day, capped at 50/month.</p>
        </div>
        <button 
          className="btn btn-primary" 
          onClick={generateKey}
          disabled={generating}
        >
          {generating ? "Generating..." : "Generate new key"}
        </button>
      </div>

      {debugInfo && (
        <div style={{
          background: "rgba(59,130,250,0.1)",
          border: "1px solid rgba(59,130,250,0.3)",
          borderRadius: "8px",
          padding: "10px 14px",
          marginBottom: "16px",
          fontSize: "0.8rem",
          color: "#60a5fa",
          fontFamily: "monospace",
        }}>
          {debugInfo}
        </div>
      )}

      {error && (
        <div style={{
          background: "rgba(248,113,113,0.1)",
          border: "1px solid rgba(248,113,113,0.3)",
          borderRadius: "10px",
          padding: "14px 16px",
          marginBottom: "20px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "12px",
        }}>
          <p style={{ margin: 0, color: "#f87171", fontSize: "0.9rem" }}>{error}</p>
          <button 
            onClick={() => setError(null)}
            style={{
              background: "transparent",
              border: "none",
              color: "#f87171",
              cursor: "pointer",
              fontSize: "1.2rem",
            }}
          >
            ×
          </button>
        </div>
      )}

      {newKey && (
        <div style={{
          background: "rgba(74,222,128,0.1)",
          border: "1px solid rgba(74,222,128,0.3)",
          borderRadius: "12px",
          padding: "20px",
          marginBottom: "20px",
          position: "relative",
        }}>
          <button 
            onClick={() => setNewKey(null)}
            style={{
              position: "absolute",
              top: 10,
              right: 10,
              background: "transparent",
              border: "none",
              color: "#888",
              cursor: "pointer",
              fontSize: "1.2rem",
            }}
          >
            ×
          </button>
          <h3 style={{ margin: "0 0 8px", color: "#4ade80" }}>Your new API key</h3>
          <p style={{ margin: "0 0 12px", color: "#fbbf24", fontSize: "0.85rem" }}>
            Save this key now - you won't be able to see it again!
          </p>
          <div style={{
            display: "flex",
            gap: "10px",
            alignItems: "center",
            background: "rgba(0,0,0,0.3)",
            padding: "12px",
            borderRadius: "8px",
          }}>
            <code style={{ 
              flex: 1, 
              color: "#fff", 
              fontSize: "0.85rem",
              wordBreak: "break-all",
              fontFamily: "monospace",
            }}>
              {newKey.key}
            </code>
            <button 
              onClick={() => copyToClipboard(newKey.key)}
              style={{
                padding: "8px 16px",
                borderRadius: "6px",
                border: "1px solid rgba(255,255,255,0.2)",
                background: copied ? "rgba(74,222,128,0.2)" : "rgba(255,255,255,0.1)",
                color: copied ? "#4ade80" : "#fff",
                cursor: "pointer",
                fontSize: "0.8rem",
                fontWeight: 600,
                whiteSpace: "nowrap",
              }}
            >
              {copied ? "Copied!" : "Copy"}
            </button>
          </div>
        </div>
      )}

      <div style={{
        background: "rgba(255,255,255,0.03)",
        border: "1px solid rgba(255,255,255,0.1)",
        borderRadius: "12px",
        overflow: "hidden",
      }}>
        {loading ? (
          <div style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: "40px",
            gap: "12px",
          }}>
            <div style={{
              width: "32px",
              height: "32px",
              border: "3px solid rgba(255,255,255,0.1)",
              borderTopColor: "#fff",
              borderRadius: "50%",
              animation: "spin 1s linear infinite",
            }} />
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
            <p style={{ color: "#888", margin: 0 }}>Loading your API keys...</p>
          </div>
        ) : keys.length === 0 ? (
          <div style={{ padding: "40px", textAlign: "center" }}>
            <p style={{ color: "#888", margin: "0 0 8px" }}>You don't have any API keys yet.</p>
            <p style={{ color: "#555", margin: 0, fontSize: "0.85rem" }}>
              Generate a key to start building with Aurevo's data.
            </p>
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{
              width: "100%",
              borderCollapse: "collapse",
              fontSize: "0.85rem",
            }}>
              <thead>
                <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.1)" }}>
                  <th style={{ padding: "14px 16px", textAlign: "left", color: "#888", fontWeight: 600 }}>Label</th>
                  <th style={{ padding: "14px 16px", textAlign: "left", color: "#888", fontWeight: 600 }}>API Key</th>
                  <th style={{ padding: "14px 16px", textAlign: "left", color: "#888", fontWeight: 600 }}>Created</th>
                  <th style={{ padding: "14px 16px", textAlign: "left", color: "#888", fontWeight: 600 }}>Tier</th>
                  <th style={{ padding: "14px 16px", textAlign: "left", color: "#888", fontWeight: 600 }}>Today's Usage</th>
                  <th style={{ padding: "14px 16px", textAlign: "left", color: "#888", fontWeight: 600 }}>This Month</th>
                  <th style={{ padding: "14px 16px", textAlign: "left", color: "#888", fontWeight: 600 }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {keys.map((key) => (
                  <tr key={key.id} style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                    <td style={{ padding: "14px 16px", color: "#fff" }}>{key.label}</td>
                    <td style={{ padding: "14px 16px" }}>
                      <code style={{ 
                        color: "#888", 
                        fontFamily: "monospace",
                        fontSize: "0.8rem",
                      }}>
                        {key.preview || "..."}
                      </code>
                    </td>
                    <td style={{ padding: "14px 16px", color: "#888" }}>
                      {new Date(key.createdAt).toLocaleDateString()}
                    </td>
                    <td style={{ padding: "14px 16px" }}>
                      <span style={{
                        padding: "4px 10px",
                        borderRadius: "4px",
                        fontSize: "0.75rem",
                        fontWeight: 600,
                        background: key.tier === "free" ? "rgba(255,255,255,0.1)" : "rgba(74,222,128,0.2)",
                        color: key.tier === "free" ? "#888" : "#4ade80",
                      }}>
                        {key.tier}
                      </span>
                    </td>
                    <td style={{ padding: "14px 16px" }}>
                      <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                        <span style={{ color: "#888", fontSize: "0.8rem" }}>
                          {key.usedToday || 0}/{key.limitPerDay ?? "∞"}
                        </span>
                        <div style={{
                          width: "80px",
                          height: "4px",
                          background: "rgba(255,255,255,0.1)",
                          borderRadius: "2px",
                          overflow: "hidden",
                        }}>
                          <div style={{
                            width: `${key.limitPerDay ? Math.min(((key.usedToday || 0) / key.limitPerDay) * 100, 100) : 0}%`,
                            height: "100%",
                            background: "#fff",
                            borderRadius: "2px",
                          }} />
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: "14px 16px" }}>
                      <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                        <span style={{ color: "#888", fontSize: "0.8rem" }}>
                          {key.usedThisMonth || 0}/{key.limitPerMonth ?? "∞"}
                        </span>
                        <div style={{
                          width: "80px",
                          height: "4px",
                          background: "rgba(255,255,255,0.1)",
                          borderRadius: "2px",
                          overflow: "hidden",
                        }}>
                          <div style={{
                            width: `${key.limitPerMonth ? Math.min(((key.usedThisMonth || 0) / key.limitPerMonth) * 100, 100) : 0}%`,
                            height: "100%",
                            background: "#fff",
                            borderRadius: "2px",
                          }} />
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: "14px 16px" }}>
                      <button 
                        onClick={() => revokeKey(key.id)}
                        style={{
                          padding: "6px 12px",
                          borderRadius: "6px",
                          border: "1px solid rgba(248,113,113,0.3)",
                          background: "rgba(248,113,113,0.1)",
                          color: "#f87171",
                          cursor: "pointer",
                          fontSize: "0.78rem",
                          fontWeight: 600,
                        }}
                      >
                        Revoke
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div style={{ marginTop: "32px" }}>
        <h2 style={{ fontSize: "1.2rem", marginBottom: "12px" }}>Quick Start</h2>
        <p style={{ color: "#888", marginBottom: "16px" }}>
          Use your API key to access Aurevo's data:
        </p>
        
        <div style={{
          background: "rgba(0,0,0,0.3)",
          border: "1px solid rgba(255,255,255,0.1)",
          borderRadius: "10px",
          overflow: "hidden",
          marginBottom: "24px",
        }}>
          <div style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "10px 14px",
            borderBottom: "1px solid rgba(255,255,255,0.1)",
          }}>
            <span style={{ color: "#888", fontSize: "0.8rem" }}>Example Request</span>
            <button 
              onClick={() => copyToClipboard(`curl -H "Authorization: Bearer YOUR_API_KEY" ${API_BASE}/api/v1/public/movies/popular`)}
              style={{
                padding: "4px 10px",
                borderRadius: "4px",
                border: "1px solid rgba(255,255,255,0.2)",
                background: "transparent",
                color: "#888",
                cursor: "pointer",
                fontSize: "0.75rem",
              }}
            >
              Copy
            </button>
          </div>
          <pre style={{
            padding: "14px",
            margin: 0,
            overflowX: "auto",
            fontSize: "0.8rem",
            color: "#b0b0b0",
            fontFamily: "monospace",
          }}>
{`curl -H "Authorization: Bearer YOUR_API_KEY" \\
  ${API_BASE}/api/v1/public/movies/popular`}
          </pre>
        </div>

        <h3 style={{ fontSize: "1rem", marginBottom: "12px" }}>Available Endpoints</h3>
        <ul style={{ 
          listStyle: "none", 
          padding: 0, 
          margin: "0 0 24px",
          display: "flex",
          flexDirection: "column",
          gap: "8px",
        }}>
          {[
            { method: "GET", path: "/api/v1/public/movies/popular", desc: "Get trending movies" },
            { method: "GET", path: "/api/v1/public/movies/search?q={query}", desc: "Search movies" },
            { method: "GET", path: "/api/v1/public/movies/{id}", desc: "Get movie details" },
            { method: "GET", path: "/api/v1/public/music-videos/search?q={query}", desc: "Search music videos" },
          ].map((ep, i) => (
            <li key={i} style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              padding: "10px 14px",
              background: "rgba(255,255,255,0.03)",
              borderRadius: "8px",
            }}>
              <code style={{ color: "#fff", fontSize: "0.8rem", fontFamily: "monospace" }}>
                {ep.method} {ep.path}
              </code>
              <span style={{ color: "#666", fontSize: "0.8rem" }}>{ep.desc}</span>
            </li>
          ))}
        </ul>

        <h3 style={{ fontSize: "1rem", marginBottom: "12px" }}>Rate Limits</h3>
        <div style={{ overflowX: "auto" }}>
          <table style={{
            width: "100%",
            borderCollapse: "collapse",
            fontSize: "0.85rem",
          }}>
            <thead>
              <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.1)" }}>
                <th style={{ padding: "12px", textAlign: "left", color: "#888" }}>Tier</th>
                <th style={{ padding: "12px", textAlign: "left", color: "#888" }}>Daily Limit</th>
                <th style={{ padding: "12px", textAlign: "left", color: "#888" }}>Monthly Cap</th>
                <th style={{ padding: "12px", textAlign: "left", color: "#888" }}>Monthly Price</th>
              </tr>
            </thead>
            <tbody>
              <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                <td style={{ padding: "12px", color: "#fff" }}>Free</td>
                <td style={{ padding: "12px", color: "#888" }}>8 requests</td>
                <td style={{ padding: "12px", color: "#888" }}>50 requests</td>
                <td style={{ padding: "12px", color: "#888" }}>$0</td>
              </tr>
              <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                <td style={{ padding: "12px", color: "#fff" }}>Pro</td>
                <td style={{ padding: "12px", color: "#888" }}>10,000 requests</td>
                <td style={{ padding: "12px", color: "#888" }}>300,000 requests</td>
                <td style={{ padding: "12px", color: "#888" }}>$9.99</td>
              </tr>
              <tr>
                <td style={{ padding: "12px", color: "#fff" }}>Enterprise</td>
                <td style={{ padding: "12px", color: "#888" }}>Unlimited</td>
                <td style={{ padding: "12px", color: "#888" }}>Unlimited</td>
                <td style={{ padding: "12px", color: "#888" }}>Contact us</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

import { useState } from "react";
import { PLANS, formatNaira } from "../services/plans.js";
import { useAuth } from "../context/AuthContext.jsx";
import "./Payments.css";

const SUPPORT_EMAIL = "aurevostream@gmail.com";

const BANK_DETAILS = {
  accountName: "DESTINY MENDUS JOB", 
  accountNumber: "9135204957",
  bankName: "OPAY",           
};

const CRYPTO_ADDRESSES = {
  USDT: {
    network: "TRC20 (Tron)",
    address: "TC25PoXQYxFzSbMNoFFgVwSna8yBLTxyQh",  
  },
  BTC: {
    network: "Bitcoin (BTC)",
    address: "1L4s7WG9X24F8inKsmLWx5GJQzBgm3AbDp",          
  },
  LTC: {
    network: "Litecoin (LTC)",
    address: "LMW6iLGT61rv1rdWFnUP1gEcEpjnM94u1q",          
  },
  ETH: {
    network: "ERC20 (Ethereum)",
    address: "0x32a0cc4a7390a9c8a5e21c4e1c92e811c8171699",         
  },
};

// ============================================

export default function Payments() {
  const { user } = useAuth();
  const [selectedPlan, setSelectedPlan] = useState(PLANS[2].id);
  const [method, setMethod] = useState("bank");
  const [copied, setCopied] = useState(null);

  const plan = PLANS.find((p) => p.id === selectedPlan);

  function copyToClipboard(text, key) {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(key);
      setTimeout(() => setCopied(null), 2000);
    });
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Plan &amp; billing</h1>
          <p>Choose a plan and pay via bank transfer or crypto. Your account upgrades after payment is confirmed.</p>
        </div>
      </div>

      {/* Plan selection */}
      <h2 className="section-title">1. Choose a plan</h2>
      <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))" }}>
        {PLANS.map((p) => (
          <button
            key={p.id}
            onClick={() => setSelectedPlan(p.id)}
            style={{
              padding: 20, textAlign: "left", cursor: "pointer",
              border: selectedPlan === p.id ? "2px solid #e50914" : "1px solid #222",
              background: selectedPlan === p.id ? "#1a0a0a" : "#0f0f0f",
              borderRadius: 12,
            }}
          >
            <strong style={{ color: "#fff", fontSize: "1rem" }}>{p.label}</strong>
            <p style={{ fontSize: "1.7rem", margin: "8px 0 2px", color: "#e50914", fontWeight: 700 }}>
              ${p.amount.toFixed(2)}
            </p>
            <p style={{ color: "#888", fontSize: "0.85rem", margin: "0 0 4px", fontWeight: 600 }}>
              {formatNaira(p.nairaAmount)}
            </p>
            <p style={{ color: "#444", fontSize: "0.72rem", margin: 0 }}>{p.billing}</p>
          </button>
        ))}
      </div>

      {/* Payment method */}
      <h2 className="section-title">2. Choose payment method</h2>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 24 }}>
        {[
          { id: "bank", label: "🏦 Bank Transfer", desc: "Nigerian banks · Naira" },
          { id: "crypto", label: "₿ Crypto", desc: "USDT, BTC, LTC, ETH" },
        ].map((m) => (
          <button
            key={m.id}
            onClick={() => setMethod(m.id)}
            style={{
              padding: "14px 24px", borderRadius: 12, cursor: "pointer",
              border: method === m.id ? "2px solid #e50914" : "1px solid #222",
              background: method === m.id ? "#1a0a0a" : "#0f0f0f",
              color: method === m.id ? "#fff" : "#777",
              textAlign: "left", minWidth: "170px",
            }}
          >
            <div style={{ fontSize: "0.95rem", fontWeight: 600 }}>{m.label}</div>
            <div style={{ fontSize: "0.72rem", color: "#555", marginTop: 4 }}>{m.desc}</div>
          </button>
        ))}
      </div>

      {/* Bank Transfer */}
      {method === "bank" && (
        <div style={{ background: "#0f0f0f", border: "1px solid #222", borderRadius: 16, padding: 28, maxWidth: 560 }}>
          <h3 style={{ margin: "0 0 6px", color: "#fff", fontSize: "1.1rem" }}>Bank Transfer</h3>
          <p style={{ color: "#555", fontSize: "0.82rem", margin: "0 0 24px" }}>
            Transfer <strong style={{ color: "#e50914" }}>{formatNaira(plan.nairaAmount)}</strong> ({plan.label}) to the account below.
          </p>

          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {[
              { label: "Account Name", value: BANK_DETAILS.accountName, key: "acname" },
              { label: "Account Number", value: BANK_DETAILS.accountNumber, key: "acnum" },
              { label: "Bank", value: BANK_DETAILS.bankName, key: "bank" },
            ].map((field) => (
              <div key={field.key}>
                <label style={{ color: "#444", fontSize: "0.72rem", textTransform: "uppercase", letterSpacing: "0.06em", display: "block", marginBottom: 6 }}>
                  {field.label}
                </label>
                <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                  <code style={{
                    flex: 1, background: "#1a1a1a", border: "1px solid #2a2a2a",
                    borderRadius: 8, padding: "12px 16px", color: "#ccc",
                    fontSize: "0.95rem", fontFamily: "monospace",
                  }}>
                    {field.value}
                  </code>
                  <button
                    onClick={() => copyToClipboard(field.value, field.key)}
                    style={{
                      padding: "10px 16px", borderRadius: 8, border: "1px solid #333",
                      background: copied === field.key ? "#1a3a1a" : "#1a1a1a",
                      color: copied === field.key ? "#2ecc71" : "#888",
                      cursor: "pointer", fontSize: "0.8rem", fontWeight: 600, whiteSpace: "nowrap",
                    }}
                  >
                    {copied === field.key ? "✓ Copied" : "Copy"}
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div style={{
            marginTop: 24, padding: "14px 16px", borderRadius: 10,
            background: "rgba(230,126,34,0.08)", border: "1px solid rgba(230,126,34,0.25)",
            display: "flex", gap: 10, alignItems: "flex-start",
          }}>
            <span style={{ fontSize: "1.2rem" }}>⚠️</span>
            <div>
              <p style={{ margin: "0 0 4px", color: "#e67e22", fontSize: "0.82rem", fontWeight: 600 }}>Double-check before sending</p>
              <p style={{ margin: 0, color: "#777", fontSize: "0.78rem", lineHeight: 1.5 }}>
                Transfers cannot be reversed. Confirm the account number matches exactly. Send exactly <strong style={{ color: "#ccc" }}>{formatNaira(plan.nairaAmount)}</strong>.
              </p>
            </div>
          </div>

          <div style={{ marginTop: 20, paddingTop: 20, borderTop: "1px solid #1a1a1a" }}>
            <p style={{ color: "#444", fontSize: "0.78rem", margin: "0 0 8px" }}>After transferring, send your receipt to:</p>
            <p style={{ color: "#e50914", fontSize: "0.9rem", margin: 0, fontWeight: 600 }}>{SUPPORT_EMAIL}</p>
          </div>
        </div>
      )}

      {/* Crypto */}
      {method === "crypto" && (
        <div style={{ background: "#0f0f0f", border: "1px solid #222", borderRadius: 16, padding: 28, maxWidth: 640 }}>
          <h3 style={{ margin: "0 0 6px", color: "#fff", fontSize: "1.1rem" }}>Crypto Payment</h3>
          <p style={{ color: "#555", fontSize: "0.82rem", margin: "0 0 8px" }}>
            Send <strong style={{ color: "#e50914" }}>${plan.amount.toFixed(2)}</strong> ({formatNaira(plan.nairaAmount)}) worth of crypto to any address below.
          </p>

          <div style={{
            marginBottom: 24, padding: "16px", borderRadius: 10,
            background: "rgba(231,76,60,0.08)", border: "1px solid rgba(231,76,60,0.3)",
            display: "flex", gap: 12, alignItems: "flex-start",
          }}>
            <span style={{ fontSize: "1.5rem" }}>🚨</span>
            <div>
              <p style={{ margin: "0 0 6px", color: "#e74c3c", fontSize: "0.88rem", fontWeight: 700 }}>
                IMPORTANT — Crypto transfers are IRREVERSIBLE
              </p>
              <p style={{ margin: 0, color: "#888", fontSize: "0.8rem", lineHeight: 1.6 }}>
                • <strong style={{ color: "#ccc" }}>Double-check the address character by character.</strong> One wrong character = lost funds forever.<br/>
                • <strong style={{ color: "#ccc" }}>Send only the matching coin/network.</strong> Sending BTC to an ETH address will lose your funds.<br/>
                • <strong style={{ color: "#ccc" }}>We cannot reverse or refund</strong> any transaction sent to a wrong address.<br/>
                • Always send a small test amount first if unsure.
              </p>
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {Object.entries(CRYPTO_ADDRESSES).map(([coin, info]) => (
              <div key={coin} style={{ background: "#111", border: "1px solid #1e1e1e", borderRadius: 12, padding: "16px 20px" }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span style={{ background: "#1a1a1a", borderRadius: 8, padding: "4px 12px", color: "#fff", fontWeight: 700, fontSize: "0.88rem" }}>
                      {coin}
                    </span>
                    <span style={{ color: "#444", fontSize: "0.75rem" }}>{info.network}</span>
                  </div>
                  <button
                    onClick={() => copyToClipboard(info.address, coin)}
                    style={{
                      padding: "6px 14px", borderRadius: 6, border: "1px solid #333",
                      background: copied === coin ? "#1a3a1a" : "#1a1a1a",
                      color: copied === coin ? "#2ecc71" : "#888",
                      cursor: "pointer", fontSize: "0.78rem", fontWeight: 600,
                    }}
                  >
                    {copied === coin ? "✓ Copied" : "Copy"}
                  </button>
                </div>
                <code style={{
                  display: "block", background: "#0a0a0a", border: "1px solid #1a1a1a",
                  borderRadius: 8, padding: "12px 14px", color: "#aaa",
                  fontSize: "0.78rem", fontFamily: "monospace",
                  wordBreak: "break-all", lineHeight: 1.5,
                }}>
                  {info.address}
                </code>
              </div>
            ))}
          </div>

          <div style={{ marginTop: 24, paddingTop: 20, borderTop: "1px solid #1a1a1a" }}>
            <p style={{ color: "#444", fontSize: "0.78rem", margin: "0 0 8px" }}>After sending, email your transaction hash (TXID) to:</p>
            <p style={{ color: "#e50914", fontSize: "0.9rem", margin: "0 0 4px", fontWeight: 600 }}>{SUPPORT_EMAIL}</p>
            <p style={{ color: "#333", fontSize: "0.72rem", margin: "8px 0 0" }}>
              Your account will be upgraded once the transaction is confirmed on-chain.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

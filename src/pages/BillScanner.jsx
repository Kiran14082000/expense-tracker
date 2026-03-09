import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext";
import Tesseract from "tesseract.js";

function parseReceiptText(text) {
  const lines = text.split("\n").map(l => l.trim()).filter(Boolean);
  const items = [];

  const priceRegex = /(.+?)\s+\$?(\d+\.\d{2})\s*$/;
  const skipWords = ["total", "subtotal", "tax", "tip", "change", "cash", "credit", "debit", "balance", "amount", "due", "paid"];

  for (const line of lines) {
    const match = line.match(priceRegex);
    if (!match) continue;

    const name = match[1].trim();
    const price = parseFloat(match[2]);

    // Skip totals/tax lines
    const isSkip = skipWords.some(w => name.toLowerCase().includes(w));
    if (isSkip) continue;

    // Skip if price looks like a total (too high) or zero
    if (price <= 0 || price > 500) continue;

    // Skip very short names (likely noise)
    if (name.length < 2) continue;

    items.push({ name, price });
  }

  return items;
}

export default function BillScanner() {
  const { activeClub, addBill } = useApp();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [assignments, setAssignments] = useState({});
  const [rawText, setRawText] = useState("");
  const fileRef = useRef();
  const navigate = useNavigate();

  const handleImage = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setImagePreview(URL.createObjectURL(file));
    setLoading(true);
    setError(null);
    setItems([]);
    setProgress(0);

    try {
      const result = await Tesseract.recognize(file, "eng", {
        logger: (m) => {
          if (m.status === "recognizing text") {
            setProgress(Math.round(m.progress * 100));
          }
        },
      });

      const text = result.data.text;
      setRawText(text);

      const scanned = parseReceiptText(text);

      if (scanned.length === 0) {
        setError("No items found. Try a clearer photo with good lighting.");
      } else {
        setItems(scanned);
        const def = {};
        scanned.forEach((_, i) => { def[i] = { type: "shared" }; });
        setAssignments(def);
      }
    } catch (err) {
      console.error(err);
      setError("Scan failed: " + err.message);
    }

    setLoading(false);
  };

  const setAssignment = (i, type, owner = null) => {
    setAssignments(prev => ({ ...prev, [i]: { type, owner } }));
  };

  const handleDone = () => {
    if (!activeClub) {
      alert("No club found! Please create a club first.");
      navigate("/club");
      return;
    }
    const bill = {
      id: crypto.randomUUID(),
      date: new Date().toLocaleDateString(),
      items,
      assignments,
      members: activeClub.members,
    };
    addBill(bill);
    navigate("/summary");
  };

  return (
    <div style={{ padding: 40 }}>
      <h2>🧾 Scan a Bill</h2>

      <button
        onClick={() => fileRef.current.click()}
        style={{
          padding: "10px 20px",
          fontSize: 16,
          cursor: "pointer",
          borderRadius: 8,
          border: "none",
          background: "#4D96FF",
          color: "#fff",
        }}
      >
        📷 Upload Bill Photo
      </button>

      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        style={{ display: "none" }}
        onChange={handleImage}
      />

      {imagePreview && (
        <div style={{ marginTop: 16 }}>
          <img src={imagePreview} alt="bill" style={{ width: 200, borderRadius: 8 }} />
        </div>
      )}

      {loading && (
        <div style={{ marginTop: 16 }}>
          <p style={{ color: "#FFD93D" }}>⏳ Reading bill... {progress}%</p>
          <div style={{ background: "#333", borderRadius: 8, height: 10, width: 300 }}>
            <div style={{
              background: "#4D96FF",
              height: 10,
              borderRadius: 8,
              width: `${progress}%`,
              transition: "width 0.3s"
            }} />
          </div>
        </div>
      )}

      {error && (
        <p style={{ color: "#FF6B6B", marginTop: 12 }}>❌ {error}</p>
      )}

      {items.length > 0 && (
        <>
          <h3 style={{ marginTop: 24 }}>Items Found ({items.length})</h3>
          <table border="1" cellPadding="10" style={{ marginTop: 8, borderCollapse: "collapse", width: "100%" }}>
            <thead>
              <tr>
                <th style={{ textAlign: "left" }}>Item</th>
                <th style={{ textAlign: "left" }}>Price</th>
                <th style={{ textAlign: "left" }}>Who pays?</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, i) => (
                <tr key={i}>
                  <td>{item.name}</td>
                  <td>${Number(item.price).toFixed(2)}</td>
                  <td>
                    <button
                      onClick={() => setAssignment(i, "shared")}
                      style={{
                        marginRight: 6,
                        padding: "4px 10px",
                        borderRadius: 6,
                        border: "none",
                        cursor: "pointer",
                        background: assignments[i]?.type === "shared" ? "#6BCB77" : "#333",
                        color: assignments[i]?.type === "shared" ? "#000" : "#fff",
                        fontWeight: assignments[i]?.type === "shared" ? 700 : 400,
                      }}
                    >
                      🤝 Split
                    </button>

                    {activeClub?.members.map(m => (
                      <button
                        key={m.id}
                        onClick={() => setAssignment(i, "mine", m.id)}
                        style={{
                          marginRight: 6,
                          padding: "4px 10px",
                          borderRadius: 6,
                          border: "none",
                          cursor: "pointer",
                          background: assignments[i]?.owner === m.id ? m.color || "#4D96FF" : "#333",
                          color: "#fff",
                          fontWeight: assignments[i]?.owner === m.id ? 700 : 400,
                        }}
                      >
                        {m.name}
                      </button>
                    ))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <button
            onClick={handleDone}
            style={{
              marginTop: 24,
              padding: "12px 24px",
              fontSize: 16,
              borderRadius: 8,
              border: "none",
              background: "#6BCB77",
              color: "#000",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            ✅ Done — See Summary
          </button>
        </>
      )}

      {/* Debug: show raw scanned text */}
      {rawText && !loading && (
        <details style={{ marginTop: 32 }}>
          <summary style={{ cursor: "pointer", color: "#888" }}>🔍 View raw scanned text</summary>
          <pre style={{ fontSize: 12, color: "#aaa", whiteSpace: "pre-wrap", marginTop: 8 }}>
            {rawText}
          </pre>
        </details>
      )}
    </div>
  );
}
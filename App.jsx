import React, { useState, useEffect } from "react";
import "./index.css";

const defaultTiles = [
  { text: "Gesundheit",      color: "#E53E3E" },
  { text: "Schönheit",       color: "#D53F8C" },
  { text: "Beruf",           color: "#2B6CB0" },
  { text: "Liebe",           color: "#38A169" },
  { text: "Familie",         color: "#F6AD55" },
  { text: "Freunde",         color: "#319795" },
  { text: "Kreativität",     color: "#9F7AEA" },
  { text: "Visualisierung",  color: "#ED64A6" },
  { text: "Sauberkeit",      color: "#DD6B20" },
  { text: "Finanzen",        color: "#D69E2E" },
  { text: "Fitness",         color: "#38B2AC" },
  { text: "Entspannung",     color: "#B794F4" }
];

// Hilfsfunktion: aus kräftiger Farbe eine pastellige Variante berechnen
function getPastelColor(hex) {
  if (!hex) return "#ffffff";

  let c = hex.replace("#", "");
  if (c.length === 3) {
    c = c.split("").map((ch) => ch + ch).join("");
  }

  const num = parseInt(c, 16);
  let r = (num >> 16) & 255;
  let g = (num >> 8) & 255;
  let b = num & 255;

  // factor: 0 = weiß, 1 = Originalfarbe
  const factor = 0.6; // ggf. anpassen (0.5 = noch pastelliger, 0.7 = kräftiger)
  r = Math.round(255 - (255 - r) * factor);
  g = Math.round(255 - (255 - g) * factor);
  b = Math.round(255 - (255 - b) * factor);

  const toHex = (v) => v.toString(16).padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function App() {
  // Kacheln (Texte + Farben)
  const [tiles, setTiles] = useState(() => {
    const saved = localStorage.getItem("happyChecklistTiles");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length === defaultTiles.length) {
          return parsed;
        }
      } catch {
        // wenn kaputt: auf default zurückfallen
      }
    }
    return defaultTiles;
  });

  // Häkchen-Status mit Auto-Reset pro Tag
  const [flipped, setFlipped] = useState(() => {
    const saved = localStorage.getItem("happyChecklistFlipped");
    const savedDate = localStorage.getItem("happyChecklistLastDate");
    const today = new Date().toISOString().slice(0, 10); // z.B. "2026-05-04"

    if (saved && savedDate === today) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length === defaultTiles.length) {
          return parsed;
        }
      } catch {
        // ignorieren und auf default gehen
      }
    }

    // Neuer Tag oder keine gültigen Daten: alles leer
    localStorage.setItem("happyChecklistLastDate", today);
    return Array(defaultTiles.length).fill(false);
  });

  // Bearbeiten der Titel
  const [editing, setEditing] = useState(
    Array(defaultTiles.length).fill(false)
  );
  const [editValues, setEditValues] = useState(tiles.map(t => t.text));

  // Konfetti
  const [showConfetti, setShowConfetti] = useState(false);

  // Änderungen speichern (Texte, Häkchen, Datum)
  useEffect(() => {
    localStorage.setItem("happyChecklistTiles", JSON.stringify(tiles));
    localStorage.setItem("happyChecklistFlipped", JSON.stringify(flipped));
    const today = new Date().toISOString().slice(0, 10);
    localStorage.setItem("happyChecklistLastDate", today);
  }, [tiles, flipped]);

  // Konfetti bei 12/12
  useEffect(() => {
    if (flipped.every(Boolean)) {
      setShowConfetti(true);
      const t = setTimeout(() => setShowConfetti(false), 3000);
      return () => clearTimeout(t);
    }
  }, [flipped]);

  const handleTileClick = (idx) => {
    // Wenn diese Kachel gerade bearbeitet wird: nicht drehen
    if (editing[idx]) return;

    if (!flipped[idx]) {
      const next = [...flipped];
      next[idx] = true;
      setFlipped(next);
    }
  };

  const handleEditClick = (idx) => {
    setEditing(editing.map((_, i) => i === idx));
  };

  const handleEditChange = (idx, value) => {
    const next = [...editValues];
    next[idx] = value;
    setEditValues(next);
  };

  const handleEditSave = (idx) => {
    const nextTiles = [...tiles];
    nextTiles[idx] = { ...nextTiles[idx], text: editValues[idx] };
    setTiles(nextTiles);
    setEditing(Array(defaultTiles.length).fill(false));
  };

  // Nur heutige Häkchen löschen
  const handleReset = () => {
    const fresh = Array(defaultTiles.length).fill(false);
    setFlipped(fresh);
    setShowConfetti(false);
    setEditing(Array(defaultTiles.length).fill(false)); // Edit-Popups schließen

    const today = new Date().toISOString().slice(0, 10);
    localStorage.setItem("happyChecklistFlipped", JSON.stringify(fresh));
    localStorage.setItem("happyChecklistLastDate", today);
  };

  // Alles auf Ausgangszustand (Titel + Farben + Häkchen)
  const handleFullReset = () => {
    const fresh = Array(defaultTiles.length).fill(false);
    setTiles(defaultTiles);
    setEditValues(defaultTiles.map(t => t.text));
    setFlipped(fresh);
    setShowConfetti(false);
    setEditing(Array(defaultTiles.length).fill(false)); // Edit-Popups schließen

    const today = new Date().toISOString().slice(0, 10);
    localStorage.setItem("happyChecklistTiles", JSON.stringify(defaultTiles));
    localStorage.setItem("happyChecklistFlipped", JSON.stringify(fresh));
    localStorage.setItem("happyChecklistLastDate", today);
  };

  const getMotivationText = () => {
    const done = flipped.filter(Boolean).length;

    if (done === 0) {
      return "Heute ist noch alles offen – leg entspannt los.";
    }
    if (done > 0 && done <= 3) {
      return "Kleiner Anfang – jeder Punkt zählt!";
    }
    if (done >= 4 && done <= 8) {
      return "Du bist gut dabei – bleib dran!";
    }
    if (done >= 9 && done <= 11) {
      return "Fast geschafft – nur noch ein paar Schritte!";
    }
    if (done === 12) {
      return "Du hast alle 12 geschafft – großartig! 🎉";
    }
    return "";
  };

  return (
    <div className="app-container">
      <h1>Happy Checklist</h1>

      <p className="subtitle">
        Deine 12 täglichen Punkte für einen guten Tag. Jede Kachel steht für einen Bereich, der dir wichtig ist – tipp sie an, wenn du den Punkt erledigt hast. Schaffst du heute alle&nbsp;12?
      </p>

      <div className="progress">
        Fortschritt: {flipped.filter(Boolean).length}/12
      </div>

      <div className="motivation">
        {getMotivationText()}
      </div>

      <button className="reset-btn primary-btn" onClick={handleReset}>
        Häkchen für heute löschen
      </button>
      <button className="reset-btn secondary-btn" onClick={handleFullReset}>
        Titel &amp; Farben zurücksetzen
      </button>

      <div className="tiles-grid">
        {tiles.map((tile, idx) => (
          <div
            key={idx}
            className={`tile ${flipped[idx] ? "flipped" : ""}`}
            style={{ borderRadius: "22px" }}
            onClick={() => handleTileClick(idx)}
          >
            {!flipped[idx] ? (
              <div
                className="tile-front"
                style={{ background: tile.color, borderRadius: "22px" }}
              >
                <span>{tile.text}</span>

                <button
                  className="edit-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleEditClick(idx);
                  }}
                >
                  ✏️
                </button>

                {editing[idx] && (
                  <div
                    className="edit-popup"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <input
                      value={editValues[idx]}
                      onChange={(e) =>
                        handleEditChange(idx, e.target.value)
                      }
                      onClick={(e) => e.stopPropagation()}
                    />
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleEditSave(idx);
                      }}
                    >
                      Speichern
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div
                className="tile-back"
                style={{
                  background: getPastelColor(tile.color),
                  borderRadius: "22px"
                }}
              >
                <span style={{ fontSize: "2.5em" }}>😊</span>
              </div>
            )}
          </div>
        ))}
      </div>

      {showConfetti && <Confetti />}
    </div>
  );
}

function Confetti() {
  const colors = [
    "#E53E3E", "#D53F8C", "#2B6CB0", "#38A169",
    "#3182CE", "#319795", "#4299E1", "#B794F4",
    "#ED64A6", "#D69E2E", "#DD6B20", "#38B2AC"
  ];

  return (
    <div className="confetti">
      {[...Array(25)].map((_, i) => (
        <div
          key={i}
          className="confetti-piece"
          style={{
            background: colors[i % colors.length],
            left: `${Math.random() * 95}%`,
            animationDelay: `${Math.random()}s`
          }}
        />
      ))}
    </div>
  );
}

export default App;

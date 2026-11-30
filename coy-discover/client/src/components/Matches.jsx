import { useEffect, useState } from "react";
import { getMatches } from "../api.js";
import Photo from "./Photo.jsx";

const fmt = (iso) =>
  new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short" });

export default function Matches({ onGoSwipe }) {
  const [matches, setMatches] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    getMatches()
      .then((m) => !cancelled && setMatches(m))
      .catch((e) => !cancelled && setError(e.message));
    return () => {
      cancelled = true;
    };
  }, []);

  if (error) return <p className="notice notice--error">{error}</p>;
  if (!matches) return <p className="notice">Loading matches…</p>;

  if (matches.length === 0) {
    return (
      <div className="empty">
        <h2>No matches yet</h2>
        <p>A match shows up here only when you both like each other.</p>
        <button className="btn btn--primary" onClick={onGoSwipe}>Start swiping</button>
      </div>
    );
  }

  return (
    <ul className="grid">
      {matches.map((m) => (
        <li key={m.id} className="tile">
          <Photo profile={m} />
          <div className="tile__shade" />
          <div className="tile__info">
            <strong>{m.name}, {m.age}</strong>
            <span>{m.place}</span>
            <span className="tile__date">Matched {fmt(m.matchedAt)}</span>
          </div>
        </li>
      ))}
    </ul>
  );
}

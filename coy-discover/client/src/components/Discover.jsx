import { useCallback, useEffect, useRef, useState } from "react";
import { getFeed, getMatches, swipe, resetDemo } from "../api.js";
import SwipeCard from "./SwipeCard.jsx";
import MatchModal from "./MatchModal.jsx";
import Matches from "./Matches.jsx";

const FLY_MS = 280; // keep in sync with the CSS transition in SwipeCard

export default function Discover() {
  const [view, setView] = useState("swipe"); // "swipe" | "matches"
  const [cards, setCards] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState("");
  const [fly, setFly] = useState(null);
  const [match, setMatch] = useState(null);
  const [matchCount, setMatchCount] = useState(0);
  const busy = useRef(false);

  const load = useCallback(async () => {
    setError("");
    try {
      const [feed, matches] = await Promise.all([getFeed(), getMatches()]);
      setCards(feed);
      setMatchCount(matches.length);
      setLoaded(true);
    } catch (e) {
      setError(e.message || "Could not load profiles");
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // Single entry point for drag release, buttons and keyboard.
  const decide = useCallback(
    (dir) => {
      if (busy.current || cards.length === 0) return;
      busy.current = true;
      const card = cards[0];
      setError("");
      setFly(dir);

      // Fire the request immediately; animate out while it is in flight.
      const request = swipe(card.id, dir === "right" ? "like" : "pass").then(
        (data) => ({ data }),
        (err) => ({ err })
      );

      setTimeout(async () => {
        const { data, err } = await request;
        if (data) {
          setCards((c) => c.filter((p) => p.id !== card.id));
          if (data.matched) {
            setMatch(data.match);
            setMatchCount((n) => n + 1);
          }
        } else if (err.status === 409) {
          // Already swiped elsewhere: it must never show again.
          setCards((c) => c.filter((p) => p.id !== card.id));
        } else {
          setError("Couldn’t save that swipe. Check your connection and try again.");
        }
        setFly(null); // on failure the card snaps back
        busy.current = false;
      }, FLY_MS);
    },
    [cards]
  );

  // Desktop keyboard support: ← pass, → like.
  useEffect(() => {
    if (view !== "swipe" || match) return;
    const onKey = (e) => {
      if (e.key === "ArrowRight") decide("right");
      if (e.key === "ArrowLeft") decide("left");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [decide, view, match]);

  const restart = async () => {
    await resetDemo();
    setLoaded(false);
    setMatchCount(0);
    load();
  };

  const top = cards[0];
  const next = cards[1];

  return (
    <section className="discover">
      <header className="topbar">
        <h1>Discover</h1>
        <div className="seg" role="tablist" aria-label="Discover views">
          <button role="tab" aria-selected={view === "swipe"} className={view === "swipe" ? "on" : ""} onClick={() => setView("swipe")}>
            Swipe
          </button>
          <button role="tab" aria-selected={view === "matches"} className={view === "matches" ? "on" : ""} onClick={() => setView("matches")}>
            Matches{matchCount > 0 && <b className="count">{matchCount}</b>}
          </button>
        </div>
      </header>

      {view === "matches" ? (
        <Matches key={matchCount} onGoSwipe={() => setView("swipe")} />
      ) : !loaded ? (
        <p className="notice">Finding people…</p>
      ) : !top ? (
        error ? (
          <div className="empty">
            <h2>Can’t reach the server</h2>
            <p>{error}</p>
            <button className="btn btn--primary" onClick={load}>Try again</button>
          </div>
        ) : (
          <div className="empty">
            <h2>You’re all caught up</h2>
            <p>No more profiles right now. Check your matches, or come back later.</p>
            <button className="btn btn--primary" onClick={() => setView("matches")}>View matches</button>
            <button className="btn btn--ghost" onClick={restart}>Start over (demo)</button>
          </div>
        )
      ) : (
        <>
          <div className="deck">
            {next && (
              <div className="card card--behind" aria-hidden="true">
                <img className="photo" src={next.photo} alt="" draggable={false} />
                <div className="card__shade" />
              </div>
            )}
            <SwipeCard key={top.id} profile={top} fly={fly} onDecide={decide} />
          </div>

          {error && <p className="notice notice--error" role="alert">{error}</p>}

          <div className="actions">
            <button className="round round--pass" onClick={() => decide("left")} aria-label="Pass" title="Pass (←)">
              <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
            <button className="round round--like" onClick={() => decide("right")} aria-label="Like" title="Like (→)">
              <svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor" aria-hidden="true">
                <path d="M12 21s-8-5.2-9.5-10C1.6 7.6 3.7 5 6.6 5c2 0 3.6 1 5.4 3 1.8-2 3.4-3 5.4-3 2.9 0 5 2.6 4.1 6-1.5 4.8-9.5 10-9.5 10z" />
              </svg>
            </button>
          </div>
        </>
      )}

      {match && (
        <MatchModal
          match={match}
          onKeepSwiping={() => setMatch(null)}
          onViewMatches={() => {
            setMatch(null);
            setView("matches");
          }}
        />
      )}
    </section>
  );
}

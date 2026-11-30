import { useEffect } from "react";
import Photo from "./Photo.jsx";

export default function MatchModal({ match, onKeepSwiping, onViewMatches }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onKeepSwiping();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onKeepSwiping]);

  return (
    <div className="modal" role="dialog" aria-modal="true" aria-labelledby="match-title">
      <div className="modal__panel">
        <h2 id="match-title" className="modal__title">It’s a match!</h2>
        <p className="modal__sub">You and {match.name} liked each other.</p>

        <div className="modal__pair">
          <div className="avatar avatar--me" aria-label="You">You</div>
          <div className="modal__heart" aria-hidden="true">♥</div>
          <Photo profile={match} className="avatar" />
        </div>

        <button className="btn btn--primary" onClick={onViewMatches}>View matches</button>
        <button className="btn btn--ghost" onClick={onKeepSwiping}>Keep swiping</button>
      </div>
    </div>
  );
}

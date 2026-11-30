import { useRef, useState } from "react";
import Photo from "./Photo.jsx";

const THRESHOLD = 100; // px of horizontal drag that counts as a decision

/**
 * One draggable profile card.
 * - Drag (touch or mouse) via pointer events; release past THRESHOLD to decide.
 * - `fly` ("left" | "right" | null) is set by the parent when a decision is made
 *   (from a drag release OR from the buttons / keyboard), which plays the exit.
 */
export default function SwipeCard({ profile, fly, onDecide }) {
  const [drag, setDrag] = useState({ x: 0, y: 0, active: false });
  const start = useRef(null);

  const onPointerDown = (e) => {
    if (fly) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    start.current = { x: e.clientX, y: e.clientY };
    setDrag({ x: 0, y: 0, active: true });
  };

  const onPointerMove = (e) => {
    if (!start.current) return;
    setDrag({
      x: e.clientX - start.current.x,
      y: e.clientY - start.current.y,
      active: true,
    });
  };

  const end = () => {
    if (!start.current) return;
    start.current = null;
    if (drag.x > THRESHOLD) onDecide("right");
    else if (drag.x < -THRESHOLD) onDecide("left");
    setDrag({ x: 0, y: 0, active: false }); // snap back if not decided
  };

  // While flying out, push the card off-screen; otherwise follow the finger.
  let x = drag.x;
  let y = drag.y * 0.3;
  let rotate = drag.x / 18;
  if (fly) {
    x = fly === "right" ? 600 : -600;
    y = 40;
    rotate = fly === "right" ? 22 : -22;
  }

  const likeOpacity = fly === "right" ? 1 : Math.min(Math.max(drag.x / THRESHOLD, 0), 1);
  const passOpacity = fly === "left" ? 1 : Math.min(Math.max(-drag.x / THRESHOLD, 0), 1);

  return (
    <article
      className="card"
      style={{
        transform: `translate(${x}px, ${y}px) rotate(${rotate}deg)`,
        transition: drag.active ? "none" : "transform 0.28s ease-out",
      }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={end}
      onPointerCancel={end}
    >
      <Photo profile={profile} />
      <div className="card__shade" />

      <div className="stamp stamp--like" style={{ opacity: likeOpacity }}>Like</div>
      <div className="stamp stamp--pass" style={{ opacity: passOpacity }}>Pass</div>

      <div className="card__info">
        <h2>
          {profile.name} <span className="age">{profile.age}</span>
        </h2>
        <p className="place">{profile.place}</p>
        <p className="bio">{profile.bio}</p>
        <ul className="chips">
          {profile.interests.map((i) => (
            <li key={i}>{i}</li>
          ))}
        </ul>
      </div>
    </article>
  );
}

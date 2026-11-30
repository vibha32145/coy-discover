import { useState } from "react";

// Deterministic gradient + initial, used when the placeholder image can't load
// (e.g. offline) so the demo never shows a broken image.
function hue(str) {
  let h = 0;
  for (const c of str) h = (h * 31 + c.charCodeAt(0)) % 360;
  return h;
}

export default function Photo({ profile, className = "" }) {
  const [failed, setFailed] = useState(false);
  const h = hue(profile.id + profile.name);

  if (failed) {
    return (
      <div
        className={`photo photo--fallback ${className}`}
        style={{ background: `linear-gradient(160deg, hsl(${h} 70% 70%), hsl(${(h + 50) % 360} 60% 45%))` }}
        role="img"
        aria-label={profile.name}
      >
        <span>{profile.name[0]}</span>
      </div>
    );
  }

  return (
    <img
      className={`photo ${className}`}
      src={profile.photo}
      alt={profile.name}
      draggable={false}
      onError={() => setFailed(true)}
    />
  );
}

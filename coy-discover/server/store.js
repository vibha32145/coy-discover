import fs from "node:fs";
import path from "node:path";

export class StoreError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

// Small deterministic PRNG so the feed order is random-looking but stable.
function mulberry32(seed) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle(arr, rand) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Strip server-only fields. `likesMe` must NEVER leave the server.
const toPublic = ({ likesMe, ...rest }) => rest;

/**
 * Persistence model: a single map  swipes[profileId] = { action, at }.
 * Matches are DERIVED from it (my like + their like), so there is one
 * source of truth and matches can never drift out of sync with swipes.
 */
export function createStore({ file, profiles }) {
  const byId = new Map(profiles.map((p) => [p.id, p]));

  // Fixed shuffled order: people who liked you are not clustered at the
  // front, so the order of the feed leaks nothing.
  const order = shuffle(
    profiles.map((p) => p.id),
    mulberry32(42)
  );

  let state = load();

  function load() {
    try {
      const raw = JSON.parse(fs.readFileSync(file, "utf8"));
      if (raw && typeof raw.swipes === "object" && raw.swipes !== null) {
        return { swipes: raw.swipes };
      }
    } catch {
      /* missing or corrupt file -> start fresh */
    }
    return { swipes: {} };
  }

  function save() {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const tmp = `${file}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(state, null, 2));
    fs.renameSync(tmp, file); // atomic replace, no half-written file
  }

  function isMatch(id) {
    const swipe = state.swipes[id];
    return Boolean(swipe && swipe.action === "like" && byId.get(id)?.likesMe);
  }

  return {
    /** Profiles the user has not swiped on yet. */
    getFeed() {
      return order
        .filter((id) => !state.swipes[id])
        .map((id) => toPublic(byId.get(id)));
    },

    /** Record a like/pass. Returns { matched, match? }. */
    swipe(profileId, action) {
      if (action !== "like" && action !== "pass") {
        throw new StoreError(400, 'action must be "like" or "pass"');
      }
      const profile = byId.get(profileId);
      if (!profile) throw new StoreError(404, "Profile not found");
      if (state.swipes[profileId]) {
        throw new StoreError(409, "Already swiped on this profile");
      }

      const at = new Date().toISOString();
      state.swipes[profileId] = { action, at };
      save();

      if (isMatch(profileId)) {
        return { matched: true, match: { ...toPublic(profile), matchedAt: at } };
      }
      return { matched: false };
    },

    /** All mutual matches, newest first. */
    getMatches() {
      return Object.keys(state.swipes)
        .filter(isMatch)
        .map((id) => ({
          ...toPublic(byId.get(id)),
          matchedAt: state.swipes[id].at,
        }))
        .sort((a, b) => b.matchedAt.localeCompare(a.matchedAt));
    },

    /** Demo helper: wipe all swipes. */
    reset() {
      state = { swipes: {} };
      save();
    },
  };
}

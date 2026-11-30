# Coy Discover

A swipe-based **Discover** tab built for the Coy SDE intern assignment (Part B).
Tab bar with a blank **Home** placeholder and a working **Discover** tab. Inside Discover you can switch between **Swipe** and **Matches**.

**Stack:** React 18 + Vite (mobile-first) · Node.js + Express · JSON-file persistence

## Run it

Requires Node 18+.

```bash
npm run setup     # installs root, server and client dependencies
npm run dev       # API on :4000, app on http://localhost:5173
npm test          # backend unit tests (no install needed beyond Node)
```

Open http://localhost:5173 (use your browser's mobile view to try touch drag).

## Demo script

1. Swipe right (drag, ← → keys, or the buttons) on a few people.
2. 12 of the 32 seeded profiles already liked you. Liking one of them shows **It's a match!**; liking anyone else just moves on, with no hint either way.
3. Open **Matches** to see mutual matches only.
4. Reload the page: swiped profiles stay gone and matches are still there.
5. Swipe through everyone to see the empty state; **Start over (demo)** resets the data.

## Folder structure

```
coy-discover/
├── package.json              # root scripts (setup / dev / test)
├── README.md
├── server/
│   ├── package.json
│   ├── index.js              # Express app + routes (/feed, /swipe, /matches, /reset)
│   ├── store.js              # all business logic + JSON persistence (framework-free)
│   ├── seed.js               # 32 mock profiles (12 have already liked you)
│   ├── data/db.json          # created on first swipe (gitignored)
│   └── test/store.test.js    # 11 unit tests
└── client/
    ├── package.json
    ├── vite.config.js        # proxies /api -> localhost:4000
    ├── index.html
    └── src/
        ├── main.jsx
        ├── App.jsx           # tab state: Home (blank) | Discover
        ├── api.js            # fetch wrapper
        ├── styles.css
        └── components/
            ├── TabBar.jsx
            ├── Discover.jsx  # swipe/matches views, decision flow, empty state
            ├── SwipeCard.jsx # drag gestures, rotation, LIKE/PASS stamps
            ├── MatchModal.jsx
            ├── Matches.jsx
            └── Photo.jsx     # image with gradient fallback if offline
```

## API

Available at `/api/...` (used by the app) and also at the plain paths below.

| Method | Path       | Body                                | Response                                   |
|--------|------------|-------------------------------------|--------------------------------------------|
| GET    | `/feed`    |                                     | `{ profiles: [...] }` not yet swiped on    |
| POST   | `/swipe`   | `{ profileId, action: "like"\|"pass" }` | `{ matched: false }` or `{ matched: true, match }` |
| GET    | `/matches` |                                     | `{ matches: [...] }` newest first          |
| POST   | `/reset`   |                                     | `{ ok: true }` (demo helper)               |

Errors: `400` bad input, `404` unknown profile, `409` already swiped.

## How the privacy promise is kept

- The "has already liked you" flag (`likesMe`) lives **only on the server** and is stripped from every response (`toPublic` in `store.js`). A test asserts it never appears in `/feed` or match payloads.
- `/swipe` returns `matched: true` **only** when you like someone who liked you. Passing on a person who liked you reveals nothing.
- The feed uses a fixed shuffled order, so people who liked you aren't clustered at the front (a test checks this).
- `/matches` is derived from swipes and filters on mutual likes, so a one-sided like can never appear there.

## Design decisions

- **One source of truth.** Only swipes are stored (`swipes[profileId] = { action, at }`). Matches are computed from them, so the two can't get out of sync.
- **Never shown twice.** The server excludes swiped IDs from `/feed`, rejects repeat swipes with `409`, and the client drops a card on `409`.
- **Safe writes.** The JSON file is written to a temp file and renamed, so a crash can't leave a half-written database.
- **No animation library.** Drag uses native pointer events (works for touch and mouse); the exit animation is a CSS transition. A double-tap guard prevents two swipes at once.
- **Failure handling.** If saving a swipe fails, the card snaps back and an error is shown rather than silently losing the swipe.
- Photos use picsum.photos placeholders; if the image can't load, a gradient with the initial is shown.

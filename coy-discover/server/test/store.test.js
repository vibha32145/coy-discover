import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createStore, StoreError } from "../store.js";
import { profiles } from "../seed.js";

const tmpFile = () =>
  path.join(fs.mkdtempSync(path.join(os.tmpdir(), "coy-")), "db.json");

const fresh = (file = tmpFile()) => createStore({ file, profiles });
const liker = profiles.find((p) => p.likesMe);
const nonLiker = profiles.find((p) => !p.likesMe);

test("seed has at least 30 profiles, some of whom already like the user", () => {
  assert.ok(profiles.length >= 30);
  assert.ok(profiles.filter((p) => p.likesMe).length >= 5);
});

test("feed returns every profile and never leaks likesMe", () => {
  const feed = fresh().getFeed();
  assert.equal(feed.length, profiles.length);
  for (const p of feed) assert.equal("likesMe" in p, false);
});

test("liking someone who liked you creates a match", () => {
  const store = fresh();
  const res = store.swipe(liker.id, "like");
  assert.equal(res.matched, true);
  assert.equal(res.match.id, liker.id);
  assert.equal("likesMe" in res.match, false);
  assert.equal(store.getMatches().length, 1);
});

test("liking someone who has NOT liked you does not match", () => {
  const store = fresh();
  assert.equal(store.swipe(nonLiker.id, "like").matched, false);
  assert.equal(store.getMatches().length, 0);
});

test("passing on someone who liked you never matches", () => {
  const store = fresh();
  assert.equal(store.swipe(liker.id, "pass").matched, false);
  assert.equal(store.getMatches().length, 0);
});

test("a swiped profile never appears in the feed again", () => {
  const store = fresh();
  store.swipe(liker.id, "like");
  store.swipe(nonLiker.id, "pass");
  const ids = store.getFeed().map((p) => p.id);
  assert.equal(ids.includes(liker.id), false);
  assert.equal(ids.includes(nonLiker.id), false);
  assert.equal(ids.length, profiles.length - 2);
});

test("swiping twice on the same profile is rejected (409)", () => {
  const store = fresh();
  store.swipe(nonLiker.id, "pass");
  assert.throws(
    () => store.swipe(nonLiker.id, "like"),
    (e) => e instanceof StoreError && e.status === 409
  );
});

test("invalid action and unknown profile are rejected", () => {
  const store = fresh();
  assert.throws(() => store.swipe(liker.id, "superlike"), { status: 400 });
  assert.throws(() => store.swipe("nope", "like"), { status: 404 });
});

test("swipes and matches persist across a restart", () => {
  const file = tmpFile();
  const a = fresh(file);
  a.swipe(liker.id, "like");
  a.swipe(nonLiker.id, "pass");

  const b = fresh(file); // simulates server restart / page reload
  assert.equal(b.getMatches().length, 1);
  assert.equal(b.getFeed().length, profiles.length - 2);
});

test("feed order does not cluster people who liked you", () => {
  const feed = fresh().getFeed();
  const firstTen = feed.slice(0, 10).map((p) => profiles.find((x) => x.id === p.id));
  const likers = firstTen.filter((p) => p.likesMe).length;
  assert.ok(likers > 0 && likers < 10, "order should be mixed");
});

test("reset clears swipes and matches", () => {
  const store = fresh();
  store.swipe(liker.id, "like");
  store.reset();
  assert.equal(store.getMatches().length, 0);
  assert.equal(store.getFeed().length, profiles.length);
});

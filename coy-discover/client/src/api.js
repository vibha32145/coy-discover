const BASE = "/api";

async function request(path, options) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  let data = null;
  try {
    data = await res.json();
  } catch {
    /* empty body */
  }
  if (!res.ok) {
    const err = new Error((data && data.error) || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}

export const getFeed = () => request("/feed").then((d) => d.profiles);
export const getMatches = () => request("/matches").then((d) => d.matches);
export const swipe = (profileId, action) =>
  request("/swipe", { method: "POST", body: JSON.stringify({ profileId, action }) });
export const resetDemo = () => request("/reset", { method: "POST" });

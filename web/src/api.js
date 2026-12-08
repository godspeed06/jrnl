async function request(path, options = {}) {
  const response = await fetch(path, {
    credentials: "same-origin",
    headers: options.body ? { "Content-Type": "application/json" } : undefined,
    ...options,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || "Something went wrong. Please try again.");
  }
  return data;
}

export const api = {
  config: () => request("/api/config"),
  me: () => request("/api/auth/me"),
  hikes: () => request("/api/hikes"),
  signIn: (credential) =>
    request("/api/auth/google", {
      method: "POST",
      body: JSON.stringify({ credential }),
    }),
  signOut: () => request("/api/auth/logout", { method: "POST" }),
  addHike: (hike) =>
    request("/api/hikes", { method: "POST", body: JSON.stringify(hike) }),
  deleteHike: (id) => request(`/api/hikes/${id}`, { method: "DELETE" }),
  broadcasts: () => request("/api/broadcasts"),
  addBroadcast: (broadcast) =>
    request("/api/broadcasts", {
      method: "POST",
      body: JSON.stringify(broadcast),
    }),
  deleteBroadcast: (id) =>
    request(`/api/broadcasts/${id}`, { method: "DELETE" }),
};

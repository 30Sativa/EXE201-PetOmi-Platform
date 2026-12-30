export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? "http://localhost:5273/api").replace(/\/+$/, "")

/** SignalR hubs are served next to `/api`, not below it. */
export const HUBS_URL = `${API_BASE_URL.replace(/\/api$/, "")}/hubs`

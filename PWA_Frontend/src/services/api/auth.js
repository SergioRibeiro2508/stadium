import { apiFetch } from "./config";

const jsonOrEmpty = (r) => r.json().catch(() => ({}));

export const login = (data) =>
  apiFetch("/auth/login", {
    headers: { "Content-Type": "application/json" },
    method: "POST",
    body: JSON.stringify(data),
  }).then(jsonOrEmpty);

export const registerUser = (data) =>
  apiFetch("/auth/register", {
    headers: { "Content-Type": "application/json" },
    method: "POST",
    body: JSON.stringify(data),
  }).then(jsonOrEmpty);

export const logout = () => apiFetch("/auth/logout").then(jsonOrEmpty);

export const me = () =>
  apiFetch("/auth/me", { headers: { Accept: "application/json" } }).then(jsonOrEmpty);

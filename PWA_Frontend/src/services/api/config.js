// Endereço do backend no Render. Usado no socket.io (que não passa pelo proxy do Vercel).
const RENDER_URL = "https://stadium-1-vgqw.onrender.com";

const apiOrigin = (
  import.meta.env.VITE_API_URL || (import.meta.env.PROD ? RENDER_URL : "")
).replace(/\/+$/, "");

// Os pedidos HTTP vão sempre por /api: em desenvolvimento pelo proxy do Vite e em
// produção pelo rewrite do vercel.json. Assim o cookie de login fica no mesmo
// domínio do site e não é bloqueado pelo browser (Safari, Firefox, etc.).
export function buildApiUrl(path) {
  return `/api${path}`;
}

export function apiFetch(path, options = {}) {
  return fetch(buildApiUrl(path), { ...options, credentials: "include" });
}

// Avisa o Header (e quem estiver a ouvir) que o login mudou
export function notifyAuthChange() {
  window.dispatchEvent(new Event("auth-changed"));
}

export { apiOrigin };

const API_BASE = "http://localhost:4000";

function getToken() {
  return localStorage.getItem("token");
}

export async function login(password) {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ password }),
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Login impossible");
  localStorage.setItem("token", data.token);
  return data.token;
}

export async function getItems() {
  const res = await fetch(`${API_BASE}/api/items`);
  if (!res.ok) throw new Error("Erreur GET");
  return res.json();
}

export async function createItem(name) {
  const token = getToken();

  const res = await fetch(`${API_BASE}/api/items`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ name }),
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Erreur POST");
  return data;
}



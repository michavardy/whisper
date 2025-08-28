import type * as ApiTypes from "./types";

const API_BASE = "http://127.0.0.1:8000";
const WHATSAPP_API_BASE = "http:/127.0.0.1:3006";

export async function disconnectDevice(child_name: string, parent_email: string) {
  const token = localStorage.getItem("token");
  const res = await fetch(`${API_BASE}/disconnect_device`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ child_name, parent_email }),
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(errText || "Failed to disconnect device");
  }
  const data = await res.json();
  return data;
}

export async function deleteDevice(child_name: string, parent_email: string) {
  const token = localStorage.getItem("token");
  const res = await fetch(`${API_BASE}/delete_device`, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ child_name, parent_email }),
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(errText || "Failed to delete device");
  }
  const data = await res.json();
  return data;
}

export async function getWhatsappSession(
  parent_email: string,
  child_name: string
) {
  const res = await fetch("http://127.0.0.1:3006/start-whatsapp-session", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ parent_email, child_name }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(errText || "Failed to start WhatsApp session");
  }

  const data = await res.json();
  return data;
}


export async function fetchQrcode(child_name: string, parent_email: string) {
  const token = localStorage.getItem("token");
  const res = await fetch(`${API_BASE}/get_qr_code_for_device`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      parent_email: parent_email,
      child_name: child_name,
    }),
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(errText || "Failed to fetch QR code");
  }
  const data = await res.json();
  return data;
}

export async function getDevices() {
  const token = localStorage.getItem("token");
  const res = await fetch(`${API_BASE}/devices`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(errText || "Failed to add device");
  }
  const json = await res.json(); // 👈 await here
  return json;
}

export async function addDevice(
  device: ApiTypes.components["schemas"]["Device"]
) {
  const token = localStorage.getItem("token");
  const res = await fetch(`${API_BASE}/new_device`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(device),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(errText || "Failed to add device");
  }
  const json = await res.json(); // 👈 await here
  return json;
}

export async function registerParent(data: ApiTypes.components["schemas"]["ParentRegistration"]) {
  const res = await fetch(`${API_BASE}/registration`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  const json = await res.json(); // 👈 await here
  return json;
}

export async function loginParent(
  data: ApiTypes.components["schemas"]["ParentLogin"]
) {
  const res = await fetch(`${API_BASE}/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  if (!res.ok) {
    throw new Error("Login failed");
  }
  const json = await res.json(); // 👈 await here
  return json;
}

// Function to handle Google OAuth (frontend placeholder)
export async function signInWithGoogle() {
  try {
    // You can implement OAuth redirect here, or call your backend endpoint
    const response = await fetch("/auth/google", { method: "GET" });
    if (!response.ok) throw new Error("Google sign-in failed");
    return await response.json();
  } catch (err) {
    console.error(err);
    throw err;
  }
}

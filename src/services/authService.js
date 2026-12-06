const API_URL = "http://127.0.0.1:8000/api/auth";

async function sendRequest(endpoint, options) {
  const response = await fetch(`${API_URL}${endpoint}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || "Something went wrong.");
  }

  return data;
}

export function registerUser(userData) {
  return sendRequest("/register/", {
    method: "POST",
    body: JSON.stringify(userData),
  });
}

export function loginUser(credentials) {
  return sendRequest("/login/", {
    method: "POST",
    body: JSON.stringify(credentials),
  });
}
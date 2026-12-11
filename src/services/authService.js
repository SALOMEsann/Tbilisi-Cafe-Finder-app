const API_URL = "http://127.0.0.1:8000/api/auth";

async function sendRequest(endpoint, options = {}) {
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail || "Something went wrong."
    );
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

export function getCurrentUser(token) {
  return sendRequest("/me/", {
    method: "GET",
    headers: {
      Authorization: `Token ${token}`,
    },
  });
}

export function getModeratorRequest(token) {
  return sendRequest("/moderator-request/", {
    method: "GET",
    headers: {
      Authorization: `Token ${token}`,
    },
  });
}

export function submitModeratorRequest(token, reason) {
  return sendRequest("/moderator-request/", {
    method: "POST",
    headers: {
      Authorization: `Token ${token}`,
    },
    body: JSON.stringify({ reason }),
  });
}

export function getModeratorRequests(token) {
  return sendRequest(
    "/admin/moderator-requests/",
    {
      method: "GET",
      headers: {
        Authorization: `Token ${token}`,
      },
    }
  );
}

export function reviewModeratorRequest(
  token,
  requestId,
  decision
) {
  return sendRequest(
    `/admin/moderator-requests/${requestId}/review/`,
    {
      method: "POST",
      headers: {
        Authorization: `Token ${token}`,
      },
      body: JSON.stringify({ decision }),
    }
  );
}
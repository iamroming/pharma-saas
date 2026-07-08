const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000";

export function getJwtToken(): string | null {
  return localStorage.getItem("jwt_token");
}

export function setJwtToken(token: string | null) {
  if (token) {
    localStorage.setItem("jwt_token", token);
  } else {
    localStorage.removeItem("jwt_token");
  }
}

export function getJwtUser(): { id: number; email: string; role: string } | null {
  const raw = localStorage.getItem("jwt_user");
  if (!raw) return null;
  try { return JSON.parse(raw); } catch { return null; }
}

export function setJwtUser(user: { id: number; email: string; role: string; full_name?: string; branch_id?: number | null } | null) {
  if (user) {
    localStorage.setItem("jwt_user", JSON.stringify(user));
  } else {
    localStorage.removeItem("jwt_user");
  }
}

export async function apiFetch<T = any>(
  url: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getJwtToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string> || {}),
  };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${url}`, {
    ...options,
    headers,
  });

  const raw = await response.text();

  let data: any = null;

  try {
    data = raw ? JSON.parse(raw) : {};
  } catch {
    data = { error: raw };
  }

  if (!response.ok) {
    throw new Error(
      data?.error ||
      data?.message ||
      raw ||
      "Request failed"
    );
  }

  return data;
}
export const buildQuery = (params: Record<string, any> = {}) => {
  const query = new URLSearchParams()

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      query.append(key, String(value))
    }
  })

  const qs = query.toString()
  return qs ? `?${qs}` : ''
}

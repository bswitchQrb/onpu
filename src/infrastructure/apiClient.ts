const TOKEN_KEY = "onpu_jwt";

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken(): void {
  localStorage.removeItem(TOKEN_KEY);
}

/** API がエラーを返したときの例外。通信自体の失敗（fetch の例外）と区別できるように、ステータスを持たせる */
export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...((options.headers as Record<string, string>) ?? {}),
  };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const apiBase = import.meta.env.VITE_API_BASE_URL ?? "";
  const res = await fetch(`${apiBase}${path}`, { ...options, headers });

  if (!res.ok) {
    const body = await res.json().catch(() => ({ error: "エラーが発生しました" }));
    throw new ApiError(body.error ?? `HTTP ${res.status}`, res.status);
  }

  return res.json();
}

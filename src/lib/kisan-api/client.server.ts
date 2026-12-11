const DEFAULT_BASE_URL = "http://api.kisan.capsley.net/Kisan_Vault_API";

function resolveKisanBaseUrl(): string {
  const raw = (process.env["KISAN_API_BASE_URL"] || DEFAULT_BASE_URL)
    .trim()
    .replace(/\/+$/, "")
    .replace(/\/Help$/i, "");
  // Live hosting blocks raw-IP URLs (error 1003) — always use the domain instead
  if (/^https?:\/\/\d{1,3}(\.\d{1,3}){3}/.test(raw)) {
    return DEFAULT_BASE_URL;
  }
  return raw;
}

type TokenCache = {
  accessToken: string;
  expiresAt: number;
};

const tokenCaches = new Map<string, TokenCache>();
let defaultCustomerIdCache: number | null = null;
const DEFAULT_TIMEOUT_MS = 120_000;

async function fetchTextWithTimeout(url: string, init: RequestInit, timeoutMs = DEFAULT_TIMEOUT_MS) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, { ...init, signal: controller.signal });
    const text = await response.text();
    return { response, text };
  } catch (error) {
    if (controller.signal.aborted) {
      throw new Error(`Kisan API request timed out after ${Math.max(1, Math.ceil(timeoutMs / 1000))} seconds.`);
    }
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

function getConfig() {
  const baseUrl = resolveKisanBaseUrl();
  const username = process.env["KISAN_API_USERNAME"] || "";
  const password = process.env["KISAN_API_PASSWORD"] || "";
  const grantType = process.env["KISAN_API_GRANT_TYPE"] || "password";
  if (!username || !password) {
    throw new Error("Kisan Vault API credentials are not configured.");
  }
  return { baseUrl, username, password, grantType };
}

function extractToken(payload: unknown): { accessToken: string; expiresIn: number } | null {
  if (!payload || typeof payload !== "object") return null;
  const obj = payload as Record<string, unknown>;
  const nested = obj["Data"] && typeof obj["Data"] === "object" ? (obj["Data"] as Record<string, unknown>) : null;
  const token =
    (typeof obj["access_token"] === "string" && obj["access_token"]) ||
    (typeof obj["Access_Token"] === "string" && obj["Access_Token"]) ||
    (typeof obj["token"] === "string" && obj["token"]) ||
    (typeof obj["Token"] === "string" && obj["Token"]) ||
    (nested && typeof nested["access_token"] === "string" && nested["access_token"]) ||
    (nested && typeof nested["Token"] === "string" && nested["Token"]) ||
    null;
  if (!token) return null;
  const rawExp = obj["expires_in"] ?? obj["Expires_In"] ?? nested?.["expires_in"];
  const expiresIn = typeof rawExp === "number" && rawExp > 0 ? rawExp : 3600;
  return { accessToken: token, expiresIn };
}

async function fetchToken(force = false, requestedBaseUrl?: string, timeoutMs = DEFAULT_TIMEOUT_MS): Promise<string> {
  const cached = requestedBaseUrl ? tokenCaches.get(requestedBaseUrl) : tokenCaches.get(getConfig().baseUrl);
  if (!force && cached && Date.now() < cached.expiresAt) {
    return cached.accessToken;
  }

  const config = getConfig();
  const baseUrl = requestedBaseUrl ?? config.baseUrl;
  const { username, password, grantType } = config;
  const params = new URLSearchParams({
    grant_type: grantType,
    username,
    password,
  });

  // Form-encoded body first (IIS rejects bodyless POSTs with 411); fall back to query params
  let result = await fetchTextWithTimeout(`${baseUrl}/api/token`, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Accept: "application/json",
    },
    body: params.toString(),
  }, timeoutMs);
  let res = result.response;
  let text = result.text;
  if (!res.ok || !text.trimStart().startsWith("{")) {
    result = await fetchTextWithTimeout(`${baseUrl}/api/token?${params.toString()}`, {
      method: "POST",
      headers: { Accept: "application/json" },
    }, timeoutMs);
    res = result.response;
    text = result.text;
  }
  if (!res.ok) {
    if (res.status === 403 && text.includes("1003")) {
      throw new Error(
        "Live hosting blocks direct IP API URLs (error 1003). Point a domain name (e.g. api.kisan.capsley.net) to 103.78.245.125 and update KISAN_API_BASE_URL.",
      );
    }
    throw new Error(`Kisan API token request failed (${res.status}): ${text.slice(0, 300)}`);
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error(`Kisan API token request returned an unexpected response (${res.status}).`);
  }

  const extracted = extractToken(parsed);
  if (!extracted) {
    throw new Error(`Kisan API token response did not contain a token field.`);
  }

  const nextCache = {
    accessToken: extracted.accessToken,
    expiresAt: Date.now() + Math.max(60, extracted.expiresIn - 60) * 1000,
  };
  tokenCaches.set(baseUrl, nextCache);
  return nextCache.accessToken;
}

export interface KisanEnvelope<T = unknown> {
  Status?: number;
  Message?: string;
  Data?: T;
}

export async function kisanRequest<T = unknown>(
  path: string,
  options: {
    method?: "GET" | "POST";
    query?: Record<string, string | number | boolean | undefined | null>;
    body?: unknown;
    baseUrl?: string;
    timeoutMs?: number;
  } = {},
): Promise<KisanEnvelope<T>> {
  const baseUrl = options.baseUrl ?? getConfig().baseUrl;
  const method = options.method ?? "GET";
  const cleanPath = path.replace(/^\/+/, "");
  const url = new URL(`${baseUrl}/${cleanPath}`);
  if (options.query) {
    for (const [k, v] of Object.entries(options.query)) {
      if (v !== undefined && v !== null) {
        url.searchParams.set(k, String(v));
      }
    }
  }

  const run = async (forceRefresh: boolean) => {
    const token = await fetchToken(forceRefresh, baseUrl, options.timeoutMs);
    const headers: Record<string, string> = {
      Authorization: `Bearer ${token}`,
      Accept: "application/json",
    };
    let bodyStr: string | undefined;
    if (method === "POST" && options.body !== undefined) {
      headers["Content-Type"] = "application/json";
      bodyStr = JSON.stringify(options.body);
    }
    return fetchTextWithTimeout(url.toString(), {
      method,
      headers,
      ...(bodyStr !== undefined ? { body: bodyStr } : {}),
    }, options.timeoutMs);
  };

  let result = await run(false);
  if (result.response.status === 401) {
    result = await run(true);
  }

  const res = result.response;
  const text = result.text;
  if (!res.ok) {
    throw new Error(`Kisan API ${cleanPath} failed (${res.status}): ${text.slice(0, 300)}`);
  }

  try {
    return JSON.parse(text) as KisanEnvelope<T>;
  } catch {
    throw new Error(`Kisan API ${cleanPath} returned non-JSON response.`);
  }
}

export function getKisanBaseUrl(): string {
  return resolveKisanBaseUrl();
}

export function normalizeKisanImageUrl(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const cleaned = raw.trim().replace(/\\/g, "/");
  if (!cleaned) return null;
  if (/^https:\/\/bmswellnest\.com\/Kisan_Vault_API\//i.test(cleaned)) {
    return cleaned.replace(/^https:\/\/bmswellnest\.com\/Kisan_Vault_API\//i, "https://kisanvault.com/Kisan_Vault_API/");
  }
  if (cleaned.startsWith("https://")) return cleaned;
  const uploadsIdx = cleaned.toLowerCase().indexOf("/uploads/");
  if (uploadsIdx !== -1) {
    const rel = cleaned.slice(uploadsIdx + 1);
    return `/api/public/kisan-media?path=${encodeURIComponent(rel)}`;
  }
  if (cleaned.toLowerCase().startsWith("uploads/")) {
    return `/api/public/kisan-media?path=${encodeURIComponent(cleaned)}`;
  }
  return null;
}

export async function getDefaultCustomerId(): Promise<number> {
  if (defaultCustomerIdCache && defaultCustomerIdCache > 0) {
    return defaultCustomerIdCache;
  }
  const { username, password } = getConfig();
  const res = await kisanRequest<Array<{ Cust_UID?: number }>>("api/UserManagement/GetLogin", {
    query: { sMobileNo: username, sPinNo: password },
  });
  const id = Array.isArray(res.Data) ? Number(res.Data[0]?.Cust_UID ?? 0) : 0;
  if (id > 0) defaultCustomerIdCache = id;
  return id;
}
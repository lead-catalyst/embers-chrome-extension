/**
 * Minimal, zero-cookie Embers REST API v1 client.
 *
 * Uses scoped Workspace Bearer API keys (`emb_live_...`) created under
 * Settings > Developers > API keys in Embers. Explicitly sets
 * `credentials: "omit"` on every request so browser cookies are never sent.
 */

import { API_BASE_URL } from "./links.js";

export const WATCHLIST_ROLES = [
  { value: "competitor", label: "Competitor" },
  { value: "influencer", label: "Influencer / creator" },
  { value: "investor", label: "Investor" },
  { value: "teammate", label: "Teammate" },
  { value: "advisor", label: "Advisor" },
  { value: "own", label: "Own profile" },
  { value: "other", label: "Other" },
];

export class EmbersApiError extends Error {
  /**
   * @param {string} message
   * @param {number} status
   * @param {string | null} [code]
   */
  constructor(message, status, code = null) {
    super(message);
    this.name = "EmbersApiError";
    this.status = status;
    this.code = code;
  }
}

/**
 * Validate a raw workspace API key format before sending.
 *
 * @param {string} rawKey
 * @returns {string}
 */
export function cleanApiKey(rawKey) {
  return String(rawKey || "").trim();
}

/**
 * @param {string} apiKey
 * @param {string} path
 * @param {{ method?: string, body?: unknown, fetchImpl?: typeof fetch }} [options]
 */
async function apiRequest(apiKey, path, { method = "GET", body, fetchImpl = fetch } = {}) {
  const token = cleanApiKey(apiKey);
  if (!token) {
    throw new EmbersApiError("Add a workspace API key first.", 401, "missing_key");
  }

  const headers = {
    Authorization: `Bearer ${token}`,
    Accept: "application/json",
  };
  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  let response;
  try {
    response = await fetchImpl(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      credentials: "omit",
    });
  } catch {
    throw new EmbersApiError(
      "Could not reach api.useembers.com. Check your internet connection.",
      0,
      "network_error"
    );
  }

  const text = await response.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }

  if (!response.ok) {
    const message = extractErrorMessage(data, response.status);
    const code = data && typeof data.code === "string" ? data.code : null;
    throw new EmbersApiError(message, response.status, code);
  }

  return data;
}

function extractErrorMessage(data, status) {
  if (data && typeof data === "object") {
    if (typeof data.detail === "string" && data.detail.trim()) return data.detail.trim();
    if (typeof data.error === "string" && data.error.trim()) return data.error.trim();
    if (Array.isArray(data.non_field_errors) && typeof data.non_field_errors[0] === "string") {
      return data.non_field_errors[0];
    }
    for (const key of ["linkedin_url", "role"]) {
      const val = data[key];
      if (Array.isArray(val) && typeof val[0] === "string") return val[0];
      if (typeof val === "string" && val.trim()) return val.trim();
    }
  }
  if (status === 401) return "API key is invalid or revoked. Generate a new key in Embers.";
  if (status === 403) {
    return "This API key needs Read and write access (or a Solo+ plan) to add profiles.";
  }
  if (status === 429) return "Too many requests. Wait a moment and try again.";
  return `Embers API returned HTTP ${status}.`;
}

/**
 * List workspaces accessible to this API key.
 *
 * @param {string} apiKey
 * @param {{ fetchImpl?: typeof fetch }} [options]
 * @returns {Promise<Array<{ uuid: string, name: string }>>}
 */
export async function listWorkspaces(apiKey, options = {}) {
  const data = await apiRequest(apiKey, "/accounts/", options);
  const raw = Array.isArray(data) ? data : data?.results || data?.accounts || [];
  return raw
    .filter((item) => item && item.uuid)
    .map((item) => ({
      uuid: String(item.uuid),
      name: String(item.name || "Workspace"),
    }));
}

/**
 * Fetch current Watchlist entries for a workspace to check if a profile is already watched.
 *
 * @param {string} apiKey
 * @param {string} workspaceUuid
 * @param {{ fetchImpl?: typeof fetch }} [options]
 * @returns {Promise<Array<{ uuid: string, linkedin_url: string, role: string, name?: string }>>}
 */
export async function listWatchlist(apiKey, workspaceUuid, options = {}) {
  const data = await apiRequest(
    apiKey,
    `/linkedin/${encodeURIComponent(workspaceUuid)}/watchlist/`,
    options
  );
  const entries = Array.isArray(data) ? data : data?.entries || data?.results || [];
  return entries.map((entry) => ({
    uuid: String(entry.uuid || ""),
    linkedin_url: String(entry.linkedin_url || entry.url || ""),
    role: String(entry.role || ""),
    name: entry.name ? String(entry.name) : undefined,
  }));
}

/**
 * Add a public LinkedIn profile or company URL to the workspace Watchlist.
 *
 * @param {string} apiKey
 * @param {string} workspaceUuid
 * @param {{ linkedinUrl: string, role: string }} params
 * @param {{ fetchImpl?: typeof fetch }} [options]
 */
export async function addToWatchlist(apiKey, workspaceUuid, { linkedinUrl, role }, options = {}) {
  return apiRequest(
    apiKey,
    `/linkedin/${encodeURIComponent(workspaceUuid)}/watchlist/`,
    {
      ...options,
      method: "POST",
      body: {
        linkedin_url: linkedinUrl,
        role,
      },
    }
  );
}

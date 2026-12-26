/**
 * Outbound URL builders for useembers.com and app.useembers.com.
 * Every click carries `utm_source=chrome_extension` for attribution.
 */

export const MARKETING_ORIGIN = "https://useembers.com";
export const APP_ORIGIN = "https://app.useembers.com";
export const API_BASE_URL = "https://api.useembers.com/api/v1";

/**
 * Append standard Chrome Extension UTM attribution parameters.
 *
 * @param {string} baseUrl
 * @param {string} campaign
 * @param {Record<string, string | undefined>} [extraParams]
 * @returns {string}
 */
export function withExtensionUtm(baseUrl, campaign, extraParams = {}) {
  const url = new URL(baseUrl);
  for (const [key, value] of Object.entries(extraParams)) {
    if (value !== undefined && value !== "") {
      url.searchParams.set(key, value);
    }
  }
  url.searchParams.set("utm_source", "chrome_extension");
  url.searchParams.set("utm_medium", "extension");
  url.searchParams.set("utm_campaign", campaign);
  return url.toString();
}

/**
 * Public Free Post Buyer Audit URL (works for non-users too -> ToFu signup loop).
 *
 * @param {string} [postUrl]
 * @returns {string}
 */
export function postBuyerAuditUrl(postUrl) {
  return withExtensionUtm(
    `${MARKETING_ORIGIN}/tools/linkedin-post-buyer-finder/`,
    "post_audit",
    postUrl ? { post_url: postUrl } : {}
  );
}

/**
 * In-app Qualify Post URL prefilled with the public LinkedIn post URL.
 *
 * @param {string} postUrl
 * @returns {string}
 */
export function qualifyPostAppUrl(postUrl) {
  return withExtensionUtm(`${APP_ORIGIN}/qualify-post`, "qualify_post", {
    post_url: postUrl,
  });
}

/**
 * In-app Watchlist page URL (with Add monitor panel open when adding without an API key).
 *
 * @param {{ openManage?: boolean }} [options]
 * @returns {string}
 */
export function watchlistAppUrl({ openManage = false } = {}) {
  return withExtensionUtm(
    `${APP_ORIGIN}/watchlist`,
    openManage ? "watch_profile_web" : "open_watchlist",
    openManage ? { manage: "profiles" } : {}
  );
}

/**
 * In-app Workspace API keys settings page URL.
 *
 * @returns {string}
 */
export function apiKeysSettingsUrl() {
  return withExtensionUtm(`${APP_ORIGIN}/developer/api-keys`, "connect_api_key");
}

/**
 * Embers signup URL with Chrome extension attribution.
 *
 * @returns {string}
 */
export function signupUrl() {
  return withExtensionUtm(`${APP_ORIGIN}/register`, "extension_signup");
}

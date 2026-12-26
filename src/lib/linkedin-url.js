/**
 * Pure URL classifier and canonicalizer for public LinkedIn URLs.
 *
 * Embers Companion only reads the active tab's public URL when the user clicks
 * the toolbar button. It never reads cookies, never injects content scripts,
 * and never touches the LinkedIn DOM.
 */

const LINKEDIN_HOST_RE = /^(?:[a-z0-9-]+\.)?linkedin\.com$/i;

/**
 * @typedef {'profile' | 'company' | 'post' | 'linkedin_other' | 'other'} LinkedInPageKind
 *
 * @typedef {Object} ParsedLinkedInUrl
 * @property {LinkedInPageKind} kind
 * @property {string} canonicalUrl
 * @property {string | null} handle
 * @property {string | null} label
 */

/**
 * Normalize and classify a browser tab URL.
 *
 * @param {string | null | undefined} rawUrl
 * @returns {ParsedLinkedInUrl}
 */
export function parseLinkedInUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== "string") {
    return { kind: "other", canonicalUrl: "", handle: null, label: null };
  }

  let parsed;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    return { kind: "other", canonicalUrl: "", handle: null, label: null };
  }

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    return { kind: "other", canonicalUrl: "", handle: null, label: null };
  }

  if (!LINKEDIN_HOST_RE.test(parsed.hostname)) {
    return { kind: "other", canonicalUrl: "", handle: null, label: null };
  }

  const pathname = parsed.pathname.replace(/\/+$/, "");
  const segments = pathname.split("/").filter(Boolean);

  // 1. Public LinkedIn posts:
  //    - /posts/<slug>-activity-<id>-<hash>
  //    - /feed/update/urn:li:activity:<id>
  //    - /feed/update/urn:li:ugcPost:<id>
  //    - /feed/update/urn:li:share:<id>
  //    - /pulse/<slug> (LinkedIn articles)
  if (
    (segments[0] === "posts" && segments.length >= 2) ||
    (segments[0] === "feed" && segments[1] === "update" && segments.length >= 3) ||
    (segments[0] === "pulse" && segments.length >= 2)
  ) {
    const cleanPath = `/${segments.join("/")}/`;
    const canonicalUrl = `https://www.linkedin.com${cleanPath}`;
    const activityMatch = cleanPath.match(/(?:activity|ugcPost|share)[:\-](\d+)/i);
    const label =
      segments[0] === "posts"
        ? decodeSafe(segments[1].split("_")[0] || segments[1])
        : activityMatch
          ? `Post #${activityMatch[1].slice(-6)}`
          : "LinkedIn post";
    return {
      kind: "post",
      canonicalUrl,
      handle: activityMatch ? activityMatch[1] : segments[1] ?? null,
      label,
    };
  }

  // 2. Personal LinkedIn profile: /in/<slug> (including subpaths like /in/<slug>/recent-activity/)
  if (segments[0] === "in" && segments.length >= 2) {
    const slug = decodeSafe(segments[1]);
    return {
      kind: "profile",
      canonicalUrl: `https://www.linkedin.com/in/${encodeURIComponent(slug)}/`,
      handle: slug,
      label: formatHandle(slug),
    };
  }

  // 3. Company or showcase page: /company/<slug> or /school/<slug>
  if ((segments[0] === "company" || segments[0] === "school") && segments.length >= 2) {
    const slug = decodeSafe(segments[1]);
    return {
      kind: "company",
      canonicalUrl: `https://www.linkedin.com/${segments[0]}/${encodeURIComponent(slug)}/`,
      handle: slug,
      label: formatHandle(slug),
    };
  }

  return {
    kind: "linkedin_other",
    canonicalUrl: `https://www.linkedin.com${pathname || "/"}`,
    handle: null,
    label: null,
  };
}

function decodeSafe(value) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function formatHandle(slug) {
  return slug
    .replace(/-[0-9a-f]{6,}$/i, "")
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (ch) => ch.toUpperCase())
    .trim() || slug;
}

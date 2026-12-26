import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, it } from "node:test";

import { parseLinkedInUrl } from "../src/lib/linkedin-url.js";
import {
  apiKeysSettingsUrl,
  postBuyerAuditUrl,
  qualifyPostAppUrl,
  signupUrl,
  watchlistAppUrl,
} from "../src/lib/links.js";
import {
  EmbersApiError,
  addToWatchlist,
  listWatchlist,
  listWorkspaces,
} from "../src/lib/embers-api.js";

const root = resolve(import.meta.dirname, "..");

describe("manifest.json safety moat", () => {
  const manifest = JSON.parse(readFileSync(resolve(root, "manifest.json"), "utf8"));

  it("uses Manifest V3 with minimal permissions and zero LinkedIn cookie/DOM access", () => {
    assert.equal(manifest.manifest_version, 3);
    assert.deepEqual(manifest.permissions, ["activeTab", "storage"]);
    assert.deepEqual(manifest.host_permissions, ["https://api.useembers.com/*"]);
    assert.equal(manifest.content_scripts, undefined);
    assert.equal(manifest.background, undefined);
  });

  it("tags homepage_url with utm_source=chrome_extension", () => {
    const url = new URL(manifest.homepage_url);
    assert.equal(url.hostname, "useembers.com");
    assert.equal(url.searchParams.get("utm_source"), "chrome_extension");
  });
});

describe("parseLinkedInUrl", () => {
  it("classifies personal LinkedIn profile URLs and strips subpaths/query params", () => {
    const parsed = parseLinkedInUrl(
      "https://www.linkedin.com/in/maya-chen-gtm/recent-activity/all/?trk=abc"
    );
    assert.equal(parsed.kind, "profile");
    assert.equal(parsed.canonicalUrl, "https://www.linkedin.com/in/maya-chen-gtm/");
    assert.equal(parsed.handle, "maya-chen-gtm");
    assert.equal(parsed.label, "Maya Chen Gtm");
  });

  it("classifies LinkedIn company pages", () => {
    const parsed = parseLinkedInUrl("https://linkedin.com/company/northwind-labs/posts/");
    assert.equal(parsed.kind, "company");
    assert.equal(parsed.canonicalUrl, "https://www.linkedin.com/company/northwind-labs/");
    assert.equal(parsed.handle, "northwind-labs");
  });

  it("classifies public LinkedIn post URLs (/posts/ and /feed/update/)", () => {
    const post = parseLinkedInUrl(
      "https://www.linkedin.com/posts/maya-chen_b2b-outbound-activity-7301234567890123456-XyZ1?utm_source=share"
    );
    assert.equal(post.kind, "post");
    assert.equal(
      post.canonicalUrl,
      "https://www.linkedin.com/posts/maya-chen_b2b-outbound-activity-7301234567890123456-XyZ1/"
    );
    assert.equal(post.handle, "7301234567890123456");

    const feedPost = parseLinkedInUrl(
      "https://www.linkedin.com/feed/update/urn:li:activity:7301234567890123456/"
    );
    assert.equal(feedPost.kind, "post");
    assert.equal(
      feedPost.canonicalUrl,
      "https://www.linkedin.com/feed/update/urn:li:activity:7301234567890123456/"
    );
  });

  it("handles non-profile LinkedIn pages and non-LinkedIn URLs safely", () => {
    assert.equal(parseLinkedInUrl("https://www.linkedin.com/feed/").kind, "linkedin_other");
    assert.equal(parseLinkedInUrl("https://news.ycombinator.com/").kind, "other");
    assert.equal(parseLinkedInUrl("chrome://extensions").kind, "other");
    assert.equal(parseLinkedInUrl("").kind, "other");
  });
});

describe("UTM link builders", () => {
  it("attaches utm_source=chrome_extension and prefills post_url on audit links", () => {
    const post = "https://www.linkedin.com/posts/maya-chen_activity-7301234567890/";
    const audit = new URL(postBuyerAuditUrl(post));
    assert.equal(audit.origin, "https://useembers.com");
    assert.equal(audit.pathname, "/tools/linkedin-post-buyer-finder/");
    assert.equal(audit.searchParams.get("post_url"), post);
    assert.equal(audit.searchParams.get("utm_source"), "chrome_extension");

    const qualify = new URL(qualifyPostAppUrl(post));
    assert.equal(qualify.origin, "https://app.useembers.com");
    assert.equal(qualify.pathname, "/qualify-post");
    assert.equal(qualify.searchParams.get("post_url"), post);
    assert.equal(qualify.searchParams.get("utm_source"), "chrome_extension");

    assert.equal(
      new URL(watchlistAppUrl({ openManage: true })).searchParams.get("manage"),
      "profiles"
    );
    assert.equal(
      new URL(apiKeysSettingsUrl()).pathname,
      "/developer/api-keys"
    );
    assert.equal(
      new URL(signupUrl()).searchParams.get("utm_source"),
      "chrome_extension"
    );
  });
});

describe("Embers cloud API client", () => {
  it("omits browser cookies and authenticates with Workspace Bearer API key", async () => {
    const calls = [];
    const fakeFetch = async (url, init) => {
      calls.push({ url, init });
      if (url.endsWith("/accounts/")) {
        return new Response(JSON.stringify([{ uuid: "ws-1", name: "Northwind" }]), { status: 200 });
      }
      if (url.endsWith("/watchlist/") && init.method === "GET") {
        return new Response(
          JSON.stringify({
            entries: [
              { uuid: "e-1", linkedin_url: "https://www.linkedin.com/in/maya-chen/", role: "competitor" },
            ],
          }),
          { status: 200 }
        );
      }
      return new Response(JSON.stringify({ uuid: "e-2", role: "competitor" }), { status: 201 });
    };

    const workspaces = await listWorkspaces("emb_live_test123", { fetchImpl: fakeFetch });
    assert.deepEqual(workspaces, [{ uuid: "ws-1", name: "Northwind" }]);

    const list = await listWatchlist("emb_live_test123", "ws-1", { fetchImpl: fakeFetch });
    assert.equal(list.length, 1);

    const added = await addToWatchlist(
      "emb_live_test123",
      "ws-1",
      { linkedinUrl: "https://www.linkedin.com/in/daniel-okafor/", role: "influencer" },
      { fetchImpl: fakeFetch }
    );
    assert.equal(added.uuid, "e-2");

    assert.equal(calls.length, 3);
    for (const call of calls) {
      assert.equal(call.init.credentials, "omit");
      assert.equal(call.init.headers.Authorization, "Bearer emb_live_test123");
    }
  });

  it("surfaces actionable DRF errors cleanly", async () => {
    const fakeFetch = async () =>
      new Response(JSON.stringify({ detail: "Already on your Watchlist." }), { status: 409 });

    await assert.rejects(
      () =>
        addToWatchlist(
          "emb_live_test123",
          "ws-1",
          { linkedinUrl: "https://www.linkedin.com/in/maya-chen/", role: "competitor" },
          { fetchImpl: fakeFetch }
        ),
      (err) => err instanceof EmbersApiError && err.status === 409 && err.message === "Already on your Watchlist."
    );
  });
});

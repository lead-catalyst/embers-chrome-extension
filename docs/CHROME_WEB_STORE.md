# Chrome Web Store Listing & Submission Kit

Build and test the upload archive with:

```bash
npm run check
# Outputs: dist/embers-companion-v1.0.0.zip
```

## 2-Minute Chrome Web Store Upload Checklist

1. Open [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole) and select **New item**.
2. Upload `dist/embers-companion-v1.0.0.zip`.
3. Under **Store listing**, paste the metadata and detailed description below.
4. Upload the 4 `1280x800` screenshots (and optional `440x280` small promo tile).
5. Under **Privacy**, paste the single purpose, permission justifications, select **No** for remote code, and certify data handling.
6. Select **Save draft**, then **Submit for review**.

## Store Listing Metadata

- **Name (max 75 chars):** `Embers Companion - LinkedIn Signal & Lead Tracker`
- **Short description (max 132 chars):** `Zero-cookie LinkedIn companion for Embers. Watch any profile in 1 click or audit ICP buyers on any public LinkedIn post.`
- **Category:** Workflow & Planning (or Productivity)
- **Language:** English
- **Homepage URL:** `https://useembers.com/?utm_source=chrome_extension&utm_medium=extension&utm_campaign=cws_listing`
- **Privacy Policy URL:** `https://useembers.com/privacy/`
- **Support Email:** `viraj@useembers.com`

## Detailed Description (Paste-Ready, Zero Em-Dashes)

```text
No Chrome extension required to find leads -- optional read-only Companion.

Embers Companion is an optional, zero-cookie LinkedIn URL helper for Embers (useembers.com), the all-in-one platform that turns live LinkedIn buying signals into booked meetings with Signals, Verified Emails, LinkedIn Outreach, Commenting, Warm Email, and MCP in one workspace.

Embers runs in the cloud and never needs a Chrome extension to discover leads. This optional Companion gives you a read-only toolbar button when you are already browsing a public LinkedIn profile or post.

TWO SAFE 1-CLICK ACTIONS

1. + Watch in Embers (LinkedIn Profiles & Company Pages)
Found a competitor, niche creator, investor, or founder whose audience overlaps your ICP? Click the Embers icon and send their public LinkedIn URL (/in/... or /company/...) to your Embers Watchlist in 1 click. Pick a role (Competitor, Influencer / creator, Investor, Teammate, Advisor, Own profile, or Other) and let Embers monitor public engagement in the cloud and rank ICP buyers in your daily queue. Works without an API key too: copies the URL and opens Embers Watchlist directly.

2. Audit ICP Buyers on this Post (Public LinkedIn Posts)
Spotted a high-engagement post in your niche? Click "Audit ICP buyers on this post" to open Embers' free LinkedIn Post Buyer Finder prefilled with the post URL and see the top 5 ICP buyers who liked or commented, with non-ICP noise filtered out. Works free with no login required, or click "Qualify full post in Embers" to send the full post into your workspace.

SAFETY & MINIMAL PERMISSIONS (MANIFEST V3)
- Zero LinkedIn cookie access: never reads li_at or any browser cookie (credentials: "omit" on every API request)
- Zero DOM scraping: no content scripts are injected into LinkedIn or any webpage
- Zero browser automation: never clicks, scrolls, messages, or acts inside your LinkedIn session
- Minimal permissions: activeTab (reads the current tab's public URL only on click), storage (saves your optional Workspace API key locally in Chrome), and host_permissions limited strictly to https://api.useembers.com/*
- No background service worker and no remote code execution
- Light and dark mode support built in
- Open-source under MIT: https://github.com/lead-catalyst/embers-chrome-extension

ABOUT EMBERS (ALL-IN-ONE WORKSPACE)
Embers bundles LinkedIn Buying Signals, 1,000 to 10,000 verified ICP emails/mo (only ICP buyers enriched, already-found emails free), LinkedIn Outreach, Commenting, Warm Email, and an official remote MCP server (42 OAuth 2.1 tools) in one workspace. Start with a 7-day free trial, no card, no LinkedIn login to scan.

Learn more: https://useembers.com/
Free Post Buyer Finder: https://useembers.com/tools/linkedin-post-buyer-finder/
Support: viraj@useembers.com
Privacy Policy: https://useembers.com/privacy/
```

## Permission Justifications (Chrome Web Store Privacy Tab)

- **Single purpose:** Read the active tab's public LinkedIn URL only when the user clicks the toolbar icon, to add a public profile/company URL to an Embers Watchlist or open Embers' ICP Post Buyer Audit.
- **`activeTab` justification:** Used only when the user explicitly clicks the Embers toolbar icon to inspect the active tab's URL and determine whether it is a public LinkedIn profile, company page, or post URL. No background tab reading occurs.
- **`storage` justification:** Used only to store the user's optional Embers Workspace API key (`emb_live_...`) and selected workspace UUID/name locally in `chrome.storage.local` so 1-click Watchlist additions work across popup opens.
- **Host permission (`https://api.useembers.com/*`) justification:** Used only when the user connects an optional Embers Workspace API key to list their Embers workspaces (`GET /api/v1/accounts/`) and read/add Watchlist entries (`GET`/`POST /api/v1/linkedin/{workspace_id}/watchlist/`) with `credentials: "omit"`. No permissions are requested for `linkedin.com` or any other third-party site.
- **Remote code:** No remote code is loaded or executed. All JavaScript is bundled in the extension package.

## Screenshot Checklist (1280x800 PNG + Optional 440x280 Promo Tile)

1. Popup open on a LinkedIn profile page showing **+ Watch in Embers**, role selector, and `"Read-only URL helper · Zero LinkedIn cookies"` badge.
2. Popup open on a LinkedIn post showing **Audit ICP buyers on this post** and **Qualify full post in Embers**.
3. Embers Free Post Buyer Finder showing top 5 ICP buyers prefilled from the clicked post (sample result).
4. Popup **Connect** settings panel in light and dark mode showing optional Workspace API key verification and `manifest.json` minimal permissions.
5. Small promo tile (`440x280`): Embers Companion icon, zero-cookie read-only badge, and `useembers.com`.

## GitHub Release Upload

After merging documentation updates on `main`, attach the built zip as a GitHub Release:

```bash
gh release create v1.0.0 dist/embers-companion-v1.0.0.zip \
  --repo lead-catalyst/embers-chrome-extension \
  --title "Embers Companion v1.0.0" \
  --notes "Optional, zero-cookie, read-only Manifest V3 Chrome extension for Embers."
```

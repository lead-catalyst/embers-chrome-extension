# Chrome Web Store Listing & Submission Kit

Build the upload archive with:

```bash
npm run check
# Outputs: dist/embers-companion-v1.0.0.zip
```

## Store Listing Metadata

- **Name (max 75 chars):** `Embers Companion - LinkedIn Signal & Lead Tracker`
- **Short description (max 132 chars):** `Zero-cookie LinkedIn companion for Embers. Watch any profile in 1 click or audit ICP buyers on any public LinkedIn post.`
- **Category:** Workflow & Planning (or Productivity)
- **Homepage URL:** `https://useembers.com/?utm_source=chrome_extension&utm_medium=extension&utm_campaign=cws_listing`
- **Privacy Policy URL:** `https://useembers.com/privacy/`
- **Support Email:** `viraj@useembers.com`

## Detailed Description (SEO-Optimized)

```text
Embers Companion is the optional, zero-cookie LinkedIn signal tracker and competitor tracker for Embers (useembers.com).

Unlike Chrome extensions that hijack your LinkedIn session cookie or scrape your browser DOM, Embers Companion is 100% read-only. It only reads the public URL of the current tab when you click the toolbar button: zero cookies, zero content scripts, zero LinkedIn automation.

TWO SAFE 1-CLICK ACTIONS:

1. + Watch in Embers (LinkedIn Profiles & Company Pages)
Found a competitor, niche creator, investor, or founder whose audience overlaps your ICP? Click the Embers icon and add their public LinkedIn URL to your Embers Watchlist in 1 click. Embers monitors their public posts in the cloud and surfaces ICP-matched buyers in your daily Priority Queue.

2. Audit ICP Buyers on this Post (Public LinkedIn Posts)
Spotted a high-engagement LinkedIn post in your niche? Click "Audit ICP buyers on this post" to inspect the top 5 ICP buyers who liked or commented, with non-ICP noise filtered out. Works free with no login required, or open Qualify Post directly in your Embers workspace.

WHY TEAMS TRUST EMBERS COMPANION:
- Zero LinkedIn cookie access (never touches li_at or browser cookies)
- Zero DOM scraping or content scripts injected into LinkedIn
- Minimal Chrome permissions (activeTab + local storage only)
- Optional Workspace API key stored locally in Chrome for 1-click Watchlist adds
- Full light and dark mode support

Start finding warm LinkedIn buyers without risking your account: https://useembers.com/
```

## Permission Justifications (Chrome Web Store Privacy Tab)

- **Single purpose:** Read the active tab's public LinkedIn URL on user click to add a profile to an Embers Watchlist or open Embers' ICP Post Buyer Audit.
- **`activeTab` justification:** Used only when the user explicitly clicks the Embers toolbar icon to inspect the active tab's URL and determine whether it is a public LinkedIn profile, company page, or post URL. No background tab reading occurs.
- **`storage` justification:** Used only to store the user's optional Embers Workspace API key (`emb_live_...`) and selected workspace ID locally in `chrome.storage.local` so 1-click Watchlist additions work across popup opens.
- **Host permission (`https://api.useembers.com/*`) justification:** Used only when the user connects an optional Embers Workspace API key to list their Embers workspaces (`GET /api/v1/accounts/`) and read/add Watchlist entries (`GET`/`POST /api/v1/linkedin/{workspace_id}/watchlist/`). No permissions are requested for `linkedin.com` or any other third-party site.
- **Remote code:** No remote code is loaded or executed. All JavaScript is bundled in the extension package.

## Screenshot Checklist (1280x800 PNG)

1. Popup open on a LinkedIn profile page showing **+ Watch in Embers**, role selector, and `"Read-only URL helper · Zero LinkedIn cookies"` badge.
2. Popup open on a LinkedIn post showing **Audit ICP buyers on this post** and **Qualify full post in Embers**.
3. Embers Free Post Buyer Finder showing top 5 ICP buyers prefilled from the clicked post.
4. Popup **Connect** settings panel showing optional Workspace API key verification.

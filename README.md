# Embers Companion (Chrome Extension)

No Chrome extension required to find leads -- optional read-only Companion for [Embers](https://useembers.com/?utm_source=github&utm_medium=readme&utm_campaign=chrome_extension).

Embers runs in the cloud as an all-in-one LinkedIn signal-to-meeting workspace: LinkedIn Buying Signals, 1,000 to 10,000 verified ICP emails/mo (only ICP buyers enriched, already-found emails free), LinkedIn Outreach, Commenting, Warm Email, and an official remote MCP server (42 OAuth 2.1 tools). Start with a 7-day free trial, no card, no LinkedIn login to scan.

## Safety First (Zero LinkedIn Risk)

Embers never requires a Chrome extension. **Embers Companion** is strictly an optional, read-only toolbar button with minimal permissions:

- **Zero LinkedIn cookies:** Never reads `li_at` or any browser cookie (`credentials: "omit"` on every API call).
- **Zero DOM scraping:** No content scripts are injected into LinkedIn or any other webpage.
- **Zero browser automation:** Never clicks, scrolls, messages, or acts inside your LinkedIn session.
- **Minimal permissions:** Uses `activeTab` (reads the current tab's public URL only when you click the toolbar icon), `storage` (stores your optional Embers Workspace API key locally in Chrome), and `host_permissions` limited strictly to `https://api.useembers.com/*`.
- **No background service worker and no remote code execution.**

## What It Does

1. **+ Watch in Embers (on any LinkedIn profile or company page):**
   - Sends the public LinkedIn profile URL (`/in/...` or `/company/...`) to Embers' cloud Watchlist API (`POST /api/v1/linkedin/{workspace_id}/watchlist/`) in 1 click using an optional scoped Workspace API key (`emb_live_...`).
   - Works without an API key too: copies the URL and opens Embers Watchlist directly.
2. **Audit ICP Buyers on this Post (on any public LinkedIn post):**
   - Opens Embers' free [LinkedIn Post Buyer Finder](https://useembers.com/tools/linkedin-post-buyer-finder/) prefilled with the post URL so anyone (even non-users) can see the top 5 ICP buyers who liked or commented.
   - Embers customers also get a 1-click **Qualify full post in Embers** shortcut opening `/qualify-post` with the post URL preloaded.

## Local Development

Requires Node.js 20+. Zero runtime dependencies.

```bash
# Run unit tests (URL parser, UTM attribution, API client, Manifest V3 safety checks)
npm test

# Build the Chrome Web Store upload package (dist/embers-companion-v1.0.0.zip)
npm run build
```

### Load Unpacked in Chrome

1. Open `chrome://extensions` and enable **Developer mode**.
2. Click **Load unpacked** and select this repository folder (or download `embers-companion-v1.0.0.zip` from GitHub Releases once published).
3. Visit any public LinkedIn profile or post and click the **Embers** toolbar icon.

To enable 1-click Watchlist adds, open **Settings > Developers > API keys** in Embers (`https://app.useembers.com/developer/api-keys`), create a **Read and write** workspace API key, and paste it in the extension's **Connect** panel.

## Chrome Web Store Publishing

See [docs/CHROME_WEB_STORE.md](docs/CHROME_WEB_STORE.md) for the paste-ready store listing copy, permission justifications, privacy disclosures, and 2-minute upload checklist, and [PRIVACY.md](PRIVACY.md) for the extension privacy policy.

## License

MIT

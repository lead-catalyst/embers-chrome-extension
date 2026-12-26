import { parseLinkedInUrl } from "../lib/linkedin-url.js";
import {
  apiKeysSettingsUrl,
  postBuyerAuditUrl,
  qualifyPostAppUrl,
  signupUrl,
  watchlistAppUrl,
} from "../lib/links.js";
import {
  EmbersApiError,
  WATCHLIST_ROLES,
  addToWatchlist,
  cleanApiKey,
  listWatchlist,
  listWorkspaces,
} from "../lib/embers-api.js";

const STORAGE_KEYS = ["apiKey", "workspaceUuid", "workspaceName"];

const els = {
  mainView: document.getElementById("main-view"),
  settingsView: document.getElementById("settings-view"),
  toggleSettings: document.getElementById("toggle-settings"),
  closeSettings: document.getElementById("close-settings"),
  connDot: document.getElementById("conn-dot"),
  connLabel: document.getElementById("conn-label"),
  pageBadge: document.getElementById("page-badge"),
  alreadyWatchedBadge: document.getElementById("already-watched-badge"),
  pageTitle: document.getElementById("page-title"),
  pageUrl: document.getElementById("page-url"),
  pageDesc: document.getElementById("page-desc"),
  roleRow: document.getElementById("role-row"),
  roleSelect: document.getElementById("watchlist-role"),
  statusBanner: document.getElementById("status-banner"),
  actions: document.getElementById("actions"),
  openAuditTool: document.getElementById("open-audit-tool"),
  openWatchlist: document.getElementById("open-watchlist"),
  openSignup: document.getElementById("open-signup"),
  openApiKeys: document.getElementById("open-api-keys"),
  apiKeyForm: document.getElementById("api-key-form"),
  apiKeyInput: document.getElementById("api-key-input"),
  workspaceField: document.getElementById("workspace-field"),
  workspaceSelect: document.getElementById("workspace-select"),
  settingsStatus: document.getElementById("settings-status"),
  saveKeyBtn: document.getElementById("save-key-btn"),
  disconnectBtn: document.getElementById("disconnect-btn"),
};

let state = {
  apiKey: "",
  workspaceUuid: "",
  workspaceName: "",
  workspaces: [],
  page: parseLinkedInUrl(""),
  alreadyWatched: false,
};

function openTab(url) {
  chrome.tabs.create({ url });
}

function setBanner(el, message, tone = "") {
  if (!message) {
    el.className = "banner hidden";
    el.textContent = "";
    return;
  }
  el.className = `banner ${tone}`.trim();
  el.textContent = message;
}

function populateRoles() {
  els.roleSelect.textContent = "";
  for (const role of WATCHLIST_ROLES) {
    const opt = document.createElement("option");
    opt.value = role.value;
    opt.textContent = role.label;
    els.roleSelect.appendChild(opt);
  }
  els.roleSelect.value = "competitor";
}

function renderConnectionBadge() {
  const connected = Boolean(state.apiKey && state.workspaceUuid);
  els.connDot.classList.toggle("connected", connected);
  els.connLabel.textContent = connected ? state.workspaceName || "Connected" : "Connect";
  els.disconnectBtn.classList.toggle("hidden", !connected);
}

function makeButton(label, variant, onClick) {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = `btn btn-${variant}`;
  btn.textContent = label;
  btn.addEventListener("click", onClick);
  return btn;
}

function showSettings(open) {
  els.mainView.classList.toggle("hidden", open);
  els.settingsView.classList.toggle("hidden", !open);
  setBanner(els.settingsStatus, "");
  if (open) {
    els.apiKeyInput.value = state.apiKey;
    renderWorkspacesSelect();
  }
}

function renderWorkspacesSelect() {
  if (state.workspaces.length <= 1) {
    els.workspaceField.classList.add("hidden");
    return;
  }
  els.workspaceField.classList.remove("hidden");
  els.workspaceSelect.textContent = "";
  for (const ws of state.workspaces) {
    const opt = document.createElement("option");
    opt.value = ws.uuid;
    opt.textContent = ws.name;
    els.workspaceSelect.appendChild(opt);
  }
  if (state.workspaceUuid) {
    els.workspaceSelect.value = state.workspaceUuid;
  }
}

async function handleWatchProfile(button) {
  const url = state.page.canonicalUrl;
  const role = els.roleSelect.value || "competitor";

  // Zero-setup fallback: open Watchlist in Embers if no API key is saved yet.
  if (!state.apiKey || !state.workspaceUuid) {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // Clipboard write is best-effort only.
    }
    openTab(watchlistAppUrl({ openManage: true }));
    return;
  }

  button.disabled = true;
  button.textContent = "Adding to Watchlist...";
  setBanner(els.statusBanner, "");
  try {
    await addToWatchlist(state.apiKey, state.workspaceUuid, {
      linkedinUrl: url,
      role,
    });
    state.alreadyWatched = true;
    els.alreadyWatchedBadge.classList.remove("hidden");
    setBanner(
      els.statusBanner,
      `Added to ${state.workspaceName || "your"} Watchlist. Embers will surface ICP engagers in the cloud.`,
      "success"
    );
    renderMainView();
  } catch (err) {
    const message =
      err instanceof EmbersApiError ? err.message : "Could not add this profile right now.";
    setBanner(els.statusBanner, message, "error");
    button.disabled = false;
    button.textContent = "+ Watch in Embers";
  }
}

function renderMainView() {
  renderConnectionBadge();
  const { kind, canonicalUrl, label } = state.page;
  const connected = Boolean(state.apiKey && state.workspaceUuid);

  els.actions.textContent = "";
  els.roleRow.classList.add("hidden");
  els.alreadyWatchedBadge.classList.toggle("hidden", !state.alreadyWatched);

  if (kind === "profile" || kind === "company") {
    els.pageBadge.textContent = kind === "company" ? "LinkedIn company" : "LinkedIn profile";
    els.pageTitle.textContent = label || canonicalUrl;
    els.pageUrl.textContent = canonicalUrl;
    els.pageUrl.classList.remove("hidden");
    els.pageDesc.textContent = connected
      ? "Track public engagers on this profile in Embers' cloud without touching your LinkedIn session."
      : "Open Embers Watchlist to track this profile (we copy the URL for you), or connect a workspace API key for 1-click adds.";

    if (!state.alreadyWatched) {
      els.roleRow.classList.remove("hidden");
      const watchBtn = makeButton(
        connected ? "+ Watch in Embers" : "+ Watch in Embers (opens app)",
        "primary",
        () => void handleWatchProfile(watchBtn)
      );
      els.actions.appendChild(watchBtn);
    } else {
      els.actions.appendChild(
        makeButton("View in Embers Watchlist", "primary", () => openTab(watchlistAppUrl()))
      );
    }

    if (!connected) {
      els.actions.appendChild(
        makeButton("Connect API key for 1-click adding", "secondary", () => showSettings(true))
      );
    }
    return;
  }

  if (kind === "post") {
    els.pageBadge.textContent = "LinkedIn post";
    els.pageTitle.textContent = label || "Public LinkedIn post";
    els.pageUrl.textContent = canonicalUrl;
    els.pageUrl.classList.remove("hidden");
    els.pageDesc.textContent =
      "See which public likers and commenters match your ICP. Works without a login or LinkedIn cookie.";

    els.actions.appendChild(
      makeButton("Audit ICP buyers on this post", "primary", () =>
        openTab(postBuyerAuditUrl(canonicalUrl))
      )
    );
    els.actions.appendChild(
      makeButton("Qualify full post in Embers", "secondary", () =>
        openTab(qualifyPostAppUrl(canonicalUrl))
      )
    );
    return;
  }

  // Non-LinkedIn or LinkedIn feed/home page
  els.pageBadge.textContent = kind === "linkedin_other" ? "LinkedIn" : "Ready";
  els.pageTitle.textContent =
    kind === "linkedin_other"
      ? "Open a LinkedIn profile or post"
      : "Navigate to a LinkedIn profile or post";
  els.pageUrl.classList.add("hidden");
  els.pageDesc.textContent =
    "Visit any public LinkedIn profile (/in/...) to add it to your Watchlist in 1 click, or open a LinkedIn post to audit ICP buyers.";

  els.actions.appendChild(
    makeButton("Audit any LinkedIn post free", "primary", () => openTab(postBuyerAuditUrl()))
  );
  if (!connected) {
    els.actions.appendChild(
      makeButton("Connect workspace API key", "secondary", () => showSettings(true))
    );
  }
}

async function checkAlreadyWatched() {
  if (!state.apiKey || !state.workspaceUuid) return;
  if (state.page.kind !== "profile" && state.page.kind !== "company") return;
  try {
    const entries = await listWatchlist(state.apiKey, state.workspaceUuid);
    const target = state.page.canonicalUrl.toLowerCase().replace(/\/+$/, "");
    state.alreadyWatched = entries.some(
      (entry) => entry.linkedin_url.toLowerCase().replace(/\/+$/, "") === target
    );
    renderMainView();
  } catch {
    // Non-fatal: keep Watch button enabled if check fails.
  }
}

async function loadState() {
  const stored = await chrome.storage.local.get(STORAGE_KEYS);
  state.apiKey = cleanApiKey(stored.apiKey || "");
  state.workspaceUuid = stored.workspaceUuid || "";
  state.workspaceName = stored.workspaceName || "";

  const [activeTab] = await chrome.tabs.query({ active: true, currentWindow: true });
  state.page = parseLinkedInUrl(activeTab?.url || "");
  renderMainView();
  void checkAlreadyWatched();
}

els.toggleSettings.addEventListener("click", () => {
  const isOpen = !els.settingsView.classList.contains("hidden");
  showSettings(!isOpen);
});
els.closeSettings.addEventListener("click", () => showSettings(false));
els.openAuditTool.addEventListener("click", () => openTab(postBuyerAuditUrl()));
els.openWatchlist.addEventListener("click", () => openTab(watchlistAppUrl()));
els.openSignup.addEventListener("click", () => openTab(signupUrl()));
els.openApiKeys.addEventListener("click", () => openTab(apiKeysSettingsUrl()));

els.workspaceSelect.addEventListener("change", async () => {
  const selected = state.workspaces.find((ws) => ws.uuid === els.workspaceSelect.value);
  if (!selected) return;
  state.workspaceUuid = selected.uuid;
  state.workspaceName = selected.name;
  await chrome.storage.local.set({
    workspaceUuid: selected.uuid,
    workspaceName: selected.name,
  });
  renderConnectionBadge();
});

els.apiKeyForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const key = cleanApiKey(els.apiKeyInput.value);
  if (!key) {
    setBanner(els.settingsStatus, "Paste an emb_live_ workspace API key.", "error");
    return;
  }

  els.saveKeyBtn.disabled = true;
  els.saveKeyBtn.textContent = "Verifying...";
  setBanner(els.settingsStatus, "");

  try {
    const workspaces = await listWorkspaces(key);
    if (workspaces.length === 0) {
      throw new EmbersApiError("No workspaces found for this API key.", 404);
    }
    const chosen =
      workspaces.find((ws) => ws.uuid === els.workspaceSelect.value) || workspaces[0];
    state.apiKey = key;
    state.workspaces = workspaces;
    state.workspaceUuid = chosen.uuid;
    state.workspaceName = chosen.name;

    await chrome.storage.local.set({
      apiKey: key,
      workspaceUuid: chosen.uuid,
      workspaceName: chosen.name,
    });
    renderWorkspacesSelect();
    renderConnectionBadge();
    setBanner(els.settingsStatus, `Connected to ${chosen.name}.`, "success");
    void checkAlreadyWatched();
    window.setTimeout(() => showSettings(false), 650);
  } catch (err) {
    const message = err instanceof EmbersApiError ? err.message : "Could not verify API key.";
    setBanner(els.settingsStatus, message, "error");
  } finally {
    els.saveKeyBtn.disabled = false;
    els.saveKeyBtn.textContent = "Save & verify key";
  }
});

els.disconnectBtn.addEventListener("click", async () => {
  state.apiKey = "";
  state.workspaceUuid = "";
  state.workspaceName = "";
  state.workspaces = [];
  state.alreadyWatched = false;
  await chrome.storage.local.remove(STORAGE_KEYS);
  els.apiKeyInput.value = "";
  renderWorkspacesSelect();
  renderMainView();
  setBanner(els.settingsStatus, "Disconnected API key.", "success");
});

populateRoles();
void loadState();

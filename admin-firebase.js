import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";
import { getDatabase, ref, onValue, update, remove } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-database.js";
import { firebaseConfig, firebasePaths } from "./firebase-config.js";

const byId = (id) => document.getElementById(id);
let db = null;
let liveDoc = null;
let requestsRef = null;

const defaults = {
  newsUrl: "https://www.youtube.com/embed/lHxuE0Qf7sg?autoplay=1&mute=1&enablejsapi=1&rel=0",
  sportsUrl: "https://www.youtube.com/embed/9Tce7rnobzA?autoplay=1&mute=1&enablejsapi=1&rel=0"
};

function setStatus(text) {
  if (byId("liveStatus")) byId("liveStatus").textContent = text;
}

function buildProfile() {
  return {
    guestName: byId("guestName")?.value.trim() || "Guest",
    trip: byId("trip")?.value.trim() || "Luxury Ride",
    mode: byId("mode")?.value || "executive",
    chauffeurName: byId("chauffeurName")?.value.trim() || "Ayo",
    vehicleName: byId("vehicleName")?.value.trim() || "Chevrolet Suburban",
    welcomeNote: byId("welcomeNote")?.value.trim() || "Your STYL luxury experience is ready.",
    scrollingMessage: byId("scrollingMessage")?.value.trim() || "",
    newsUrl: byId("newsUrl")?.value.trim() || defaults.newsUrl,
    sportsUrl: byId("sportsUrl")?.value.trim() || defaults.sportsUrl,
    executiveMusicUrl: byId("executiveMusicUrl")?.value.trim() || "https://www.youtube.com/embed/videoseries?list=PL8F6B0753B2CCA128&enablejsapi=1&rel=0",
    vibeMusicUrl: byId("vibeMusicUrl")?.value.trim() || "https://www.youtube.com/embed/videoseries?list=PLFgquLnL59alCl_2TQvOiD5Vgm1hCaGSI&enablejsapi=1&rel=0",
    partyMusicUrl: byId("partyMusicUrl")?.value.trim() || "https://www.youtube.com/embed/videoseries?list=PLFgquLnL59amEA53azfP6qWD5F3eVQfmx&enablejsapi=1&rel=0",
    rnb80sMusicUrl: byId("rnb80sMusicUrl")?.value.trim() || "https://www.youtube.com/embed/3Fm8tKhqYx0?enablejsapi=1&rel=0",
    afrobeatsMusicUrl: byId("afrobeatsMusicUrl")?.value.trim() || "https://www.youtube.com/embed/videoseries?list=PL64A9CBCC4F3BA5B2&enablejsapi=1&rel=0",
    spotifyMusicUrl: byId("spotifyMusicUrl")?.value.trim() || "https://open.spotify.com/embed/playlist/37i9dQZF1DX4UtSsGT1Sbe?utm_source=generator",
    youtubeEliteMusicUrl: byId("youtubeEliteMusicUrl")?.value.trim() || "https://www.youtube.com/embed?listType=search&list=smooth%20jazz%20lounge%20music&autoplay=1&rel=0",
    spotifyRiderUrl: byId("spotifyRiderUrl")?.value.trim() || "https://demarksinvestment-hash.github.io/Media_home/request.html",
    musicRequestUrl: byId("musicRequestUrl")?.value.trim() || "https://demarksinvestment-hash.github.io/Media_home/request.html",
    spotifySyncEnabled: (byId("spotifySyncEnabled")?.value || "true") === "true",
    spotifySyncIntervalSeconds: Number(byId("spotifySyncIntervalSeconds")?.value || 25),
    newsLiveOverride: byId("newsLiveOverride")?.value.trim() || "",
    sportsLiveOverride: byId("sportsLiveOverride")?.value.trim() || "",
    vipFormUrl: byId("vipFormUrl")?.value.trim() || "https://stylblackcar.com/contact/",
    bookingUrl: byId("bookingUrl")?.value.trim() || "https://stylblackcar.com/",
    remoteCommand: "",
    updatedAt: new Date().toISOString()
  };
}

function renderPreview(modeText = "Idle") {
  const p = buildProfile();
  if (byId("previewGreeting")) byId("previewGreeting").textContent = `Good afternoon ${p.guestName}`;
  if (byId("previewMode")) byId("previewMode").textContent = modeText;
  if (byId("jsonOutput")) byId("jsonOutput").textContent = JSON.stringify(p, null, 2);
  return p;
}

async function savePayload(payload, statusText = "Saved") {
  if (!db || !liveDoc) {
    setStatus("Firebase not configured");
    return;
  }
  await update(liveDoc, { ...payload, updatedAt: new Date().toISOString() });
  setStatus(statusText);
}

async function saveLiveProfile() {
  const payload = renderPreview("Profile Saved");
  await savePayload(payload, "Profile settings saved");
}

async function saveSources() {
  const payload = renderPreview("Stable Sources Saved");
  await savePayload(payload, "Stable sources saved");
}

async function sendRemote(command, extra = {}, label = "Remote Sent") {
  const payload = buildProfile();
  payload.remoteCommand = command;
  Object.assign(payload, extra);
  renderPreview(label);
  await savePayload(payload, label);
}

async function sendMusicMode(modeValue, label) {
  if (byId("mode")) byId("mode").value = modeValue;
  await sendRemote("music", { mode: modeValue }, label);
}

async function goLive(kind) {
  const payload = buildProfile();
  if (kind === "news") {
    if (!payload.newsLiveOverride) { setStatus("Paste a News live override link first"); return; }
    payload.remoteCommand = "news";
    renderPreview("Go Live News");
    await savePayload(payload, "Live news sent");
  } else if (kind === "sports") {
    if (!payload.sportsLiveOverride) { setStatus("Paste a Sports live override link first"); return; }
    payload.remoteCommand = "sports";
    renderPreview("Go Live Sports");
    await savePayload(payload, "Live sports sent");
  }
}

async function clearLiveOverride() {
  if (byId("newsLiveOverride")) byId("newsLiveOverride").value = "";
  if (byId("sportsLiveOverride")) byId("sportsLiveOverride").value = "";
  const payload = buildProfile();
  payload.remoteCommand = "home";
  renderPreview("Home / Stop Media");
  await savePayload(payload, "Live overrides cleared");
}


function escapeHtml(value) {
  return String(value || "").replace(/[&<>"']/g, (ch) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#039;"
  }[ch]));
}

function renderRequests(data = {}) {
  const list = byId("requestsList");
  if (!list) return;

  const items = Object.entries(data || {})
    .map(([id, item]) => ({ id, ...(item || {}) }))
    .sort((a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || "")))
    .slice(0, 10);

  if (!items.length) {
    list.textContent = "No requests yet.";
    return;
  }

  list.innerHTML = items.map(item => {
    const title = escapeHtml(item.title || "Unknown song");
    const artist = escapeHtml(item.artist || "Unknown artist");
    const query = `${title} ${artist}`.trim();
    const url = String(item.link || "").trim();
    const safeUrl = url && /^https?:\/\//i.test(url) ? url : "";
    const link = safeUrl ? `<a href="${escapeHtml(safeUrl)}" target="_blank" rel="noopener">Open link</a>` : "";
    const time = item.createdAt ? new Date(item.createdAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) : "";
    return `<div class="request-item">
      <div><strong>${title}</strong></div>
      <div>${artist}</div>
      <div class="request-meta">${escapeHtml(time)} ${link}</div>
      <button class="admin-btn request-play-btn" type="button" data-query="${escapeHtml(query)}">Play on Tablet</button>
    </div>`;
  }).join("");

  list.querySelectorAll(".request-play-btn").forEach(btn => {
    btn.addEventListener("click", () => playRequestOnTablet(btn.dataset.query || ""));
  });
}

async function playRequestOnTablet(query) {
  const q = encodeURIComponent(String(query || "").trim() || "smooth jazz lounge music");
  const url = `https://www.youtube.com/embed?listType=search&list=${q}&autoplay=1&rel=0`;
  if (byId("youtubeEliteMusicUrl")) byId("youtubeEliteMusicUrl").value = url;
  if (byId("mode")) byId("mode").value = "youtubeElite";
  await sendRemote("music", { mode: "youtubeElite", youtubeEliteMusicUrl: url, remoteNonce: Date.now() }, "Playing request");
}

function listenForRequests() {
  if (!db) return;
  requestsRef = ref(db, `${firebasePaths.collection}/musicRequests`);
  onValue(requestsRef, (snap) => renderRequests(snap.exists() ? (snap.val() || {}) : {}), (err) => {
    console.error("Music request sync error", err);
  });
}

async function clearRequests() {
  if (!requestsRef) return;
  await remove(requestsRef);
  renderRequests({});
}

async function loadLiveProfile() {
  const app = initializeApp(firebaseConfig);
  db = getDatabase(app);
  liveDoc = ref(db, `${firebasePaths.collection}/${firebasePaths.doc}`);
  listenForRequests();

  onValue(liveDoc, (snap) => {
    const data = snap.exists() ? (snap.val() || {}) : {};
    if ("guestName" in data) byId("guestName").value = data.guestName || "";
    if ("trip" in data) byId("trip").value = data.trip || "";
    if ("mode" in data) byId("mode").value = data.mode || "executive";
    if ("chauffeurName" in data) byId("chauffeurName").value = data.chauffeurName || "";
    if ("vehicleName" in data) byId("vehicleName").value = data.vehicleName || "";
    if ("welcomeNote" in data) byId("welcomeNote").value = data.welcomeNote || "";
    if ("scrollingMessage" in data && byId("scrollingMessage")) byId("scrollingMessage").value = data.scrollingMessage || "";
    if ("newsUrl" in data) byId("newsUrl").value = data.newsUrl || "";
    if ("sportsUrl" in data) byId("sportsUrl").value = data.sportsUrl || "";
    if ("executiveMusicUrl" in data && byId("executiveMusicUrl")) byId("executiveMusicUrl").value = data.executiveMusicUrl || "";
    if ("vibeMusicUrl" in data && byId("vibeMusicUrl")) byId("vibeMusicUrl").value = data.vibeMusicUrl || "";
    if ("partyMusicUrl" in data && byId("partyMusicUrl")) byId("partyMusicUrl").value = data.partyMusicUrl || "";
    if ("rnb80sMusicUrl" in data && byId("rnb80sMusicUrl")) byId("rnb80sMusicUrl").value = data.rnb80sMusicUrl || "";
    if ("afrobeatsMusicUrl" in data && byId("afrobeatsMusicUrl")) byId("afrobeatsMusicUrl").value = data.afrobeatsMusicUrl || "";
    if ("spotifyMusicUrl" in data && byId("spotifyMusicUrl")) byId("spotifyMusicUrl").value = data.spotifyMusicUrl || "";
    if ("youtubeEliteMusicUrl" in data && byId("youtubeEliteMusicUrl")) byId("youtubeEliteMusicUrl").value = data.youtubeEliteMusicUrl || "";
    if ("spotifyRiderUrl" in data && byId("spotifyRiderUrl")) byId("spotifyRiderUrl").value = data.spotifyRiderUrl || "";
    if ("musicRequestUrl" in data && byId("musicRequestUrl")) byId("musicRequestUrl").value = data.musicRequestUrl || "https://demarksinvestment-hash.github.io/Media_home/request.html";
    if ("spotifySyncEnabled" in data && byId("spotifySyncEnabled")) byId("spotifySyncEnabled").value = data.spotifySyncEnabled ? "true" : "false";
    if ("spotifySyncIntervalSeconds" in data && byId("spotifySyncIntervalSeconds")) byId("spotifySyncIntervalSeconds").value = data.spotifySyncIntervalSeconds || 25;
    if ("newsLiveOverride" in data) byId("newsLiveOverride").value = data.newsLiveOverride || "";
    if ("sportsLiveOverride" in data) byId("sportsLiveOverride").value = data.sportsLiveOverride || "";
    if ("vipFormUrl" in data) byId("vipFormUrl").value = data.vipFormUrl || "";
    if ("bookingUrl" in data) byId("bookingUrl").value = data.bookingUrl || "";
    renderPreview(data.remoteCommand ? `Live: ${data.remoteCommand}` : "Idle");
    setStatus("Connected to live sync");
  }, (err) => { console.error("Live sync error", err); setStatus("Live sync error: " + (err?.code || err?.message || "unknown")); });
}

window.addEventListener("load", async () => {
  ["guestName","trip","mode","chauffeurName","vehicleName","welcomeNote","newsUrl","sportsUrl","newsLiveOverride","sportsLiveOverride","vipFormUrl","bookingUrl"].forEach(id => {
    const el = byId(id);
    if (el) {
      el.addEventListener("input", () => renderPreview("Editing"));
      el.addEventListener("change", () => renderPreview("Editing"));
    }
  });

  byId("remoteHomeBtn")?.addEventListener("click", () => sendRemote("home", { newsLiveOverride: "", sportsLiveOverride: "" }, "Home / Stop Media"));
  byId("remoteYoutubeBtn")?.addEventListener("click", () => sendRemote("youtube", {}, "YouTube"));
  byId("remoteNewsBtn")?.addEventListener("click", () => sendRemote("news", {}, "News"));
  byId("remoteSportsBtn")?.addEventListener("click", () => sendRemote("sports", {}, "Sports"));
  byId("remoteMusicBtn")?.addEventListener("click", () => sendRemote("music", { mode: byId("mode")?.value || "executive" }, "Music"));
  byId("remoteBookBtn")?.addEventListener("click", () => sendRemote("book", {}, "Book"));
  byId("remoteVipBtn")?.addEventListener("click", () => sendRemote("vip", {}, "VIP"));

  byId("musicExecutiveBtn")?.addEventListener("click", () => sendMusicMode("executive", "Music: Executive"));
  byId("musicVibeBtn")?.addEventListener("click", () => sendMusicMode("vibe", "Music: Vibe"));
  byId("musicPartyBtn")?.addEventListener("click", () => sendMusicMode("party", "Music: Party"));
  byId("music80sBtn")?.addEventListener("click", () => sendMusicMode("rnb80s", "Music: R&B 80s"));
  byId("musicAfrobeatsBtn")?.addEventListener("click", () => sendMusicMode("afrobeats", "Music: Afrobeats"));
  byId("musicSpotifyBtn")?.addEventListener("click", () => sendMusicMode("spotify", "Music: Spotify"));
  byId("musicYoutubeEliteBtn")?.addEventListener("click", () => sendMusicMode("youtubeElite", "Music: YouTube Elite"));

  byId("goLiveNewsBtn")?.addEventListener("click", () => goLive("news"));
  byId("goLiveSportsBtn")?.addEventListener("click", () => goLive("sports"));
  byId("clearLiveBtn")?.addEventListener("click", clearLiveOverride);

  byId("saveSourcesBtn")?.addEventListener("click", saveSources);
  byId("clearRequestsBtn")?.addEventListener("click", clearRequests);
  byId("saveMusicLinksBtn")?.addEventListener("click", async () => { const payload = renderPreview("Music Links Saved"); await savePayload(payload, "Music links saved"); });
  byId("saveLiveBtn")?.addEventListener("click", saveLiveProfile);
  byId("copyNewsBtn")?.addEventListener("click", () => navigator.clipboard.writeText(byId("newsUrl")?.value || ""));
  byId("copySportsBtn")?.addEventListener("click", () => navigator.clipboard.writeText(byId("sportsUrl")?.value || ""));

  renderPreview("Idle");
  await loadLiveProfile();
});

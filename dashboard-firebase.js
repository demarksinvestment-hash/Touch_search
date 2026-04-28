import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";
import { getDatabase, ref, onValue, update } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-database.js";
import { firebaseConfig, firebasePaths } from "./firebase-config.js";

const byId = (id) => document.getElementById(id);

const config = {
  guestName: "Guest",
  trip: "Luxury Ride",
  mode: "executive",
  chauffeurName: "Ayo",
  vehicleName: "Chevrolet Suburban",
  welcomeNote: "Your STYL luxury experience is ready.",
  scrollingMessage: "",
  executiveMusicUrl: "https://www.youtube.com/embed/videoseries?list=PL8F6B0753B2CCA128&enablejsapi=1&rel=0",
  vibeMusicUrl: "https://www.youtube.com/embed/videoseries?list=PLFgquLnL59alCl_2TQvOiD5Vgm1hCaGSI&enablejsapi=1&rel=0",
  partyMusicUrl: "https://www.youtube.com/embed/videoseries?list=PLFgquLnL59amEA53azfP6qWD5F3eVQfmx&enablejsapi=1&rel=0",
  rnb80sMusicUrl: "https://www.youtube.com/embed/3Fm8tKhqYx0?enablejsapi=1&rel=0",
  afrobeatsMusicUrl: "https://www.youtube.com/embed/videoseries?list=PL64A9CBCC4F3BA5B2&enablejsapi=1&rel=0",
  spotifyMusicUrl: "https://open.spotify.com/embed/playlist/37i9dQZF1DX4UtSsGT1Sbe?utm_source=generator",
  youtubeEliteMusicUrl: "https://www.youtube.com/embed?listType=search&list=styl%20black%20car%20smooth%20music&autoplay=1&rel=0",
  spotifyRiderUrl: "https://demarksinvestment-hash.github.io/Media_home/request.html",
  musicRequestUrl: "https://demarksinvestment-hash.github.io/Media_home/request.html",
  spotifySyncEnabled: true,
  spotifySyncIntervalSeconds: 25,
  bookingUrl: "https://stylblackcar.com/",
  vipFormUrl: "https://stylblackcar.com/contact/",
  youtubeLoungeUrl: "https://www.youtube.com/embed/jfKfPfyJRdk?enablejsapi=1&rel=0",
  newsUrl: "https://www.youtube.com/embed/lHxuE0Qf7sg?enablejsapi=1&rel=0",
  sportsUrl: "https://www.youtube.com/embed/9Tce7rnobzA?enablejsapi=1&rel=0",
  newsLiveOverride: "",
  sportsLiveOverride: "",
  remoteCommand: "",
  musicModes: {
    executive: {
      title: "Executive Mode",
      description: "Smooth jazz, neo-soul, and refined lounge vibes for executive rides.",
      embedUrl: "https://www.youtube.com/embed/videoseries?list=PL8F6B0753B2CCA128&enablejsapi=1&rel=0"
    },
    vibe: {
      title: "Vibe Mode",
      description: "Afrobeats, R&B, and chill global sounds for everyday luxury rides.",
      embedUrl: "https://www.youtube.com/embed/videoseries?list=PLFgquLnL59alCl_2TQvOiD5Vgm1hCaGSI&enablejsapi=1&rel=0"
    },
    party: {
      title: "Party Mode",
      description: "Hip hop, afrobeats hits, and high-energy mixes for nightlife and group rides.",
      embedUrl: "https://www.youtube.com/embed/videoseries?list=PLFgquLnL59amEA53azfP6qWD5F3eVQfmx&enablejsapi=1&rel=0"
    },
    rnb80s: {
      title: "R&B 80s",
      description: "Classic 80s R&B for timeless luxury rides.",
      embedUrl: "https://www.youtube.com/embed/3Fm8tKhqYx0?enablejsapi=1&rel=0"
    },
    afrobeats: {
      title: "Afrobeats",
      description: "Afrobeats favorites for an energetic global vibe.",
      embedUrl: "https://www.youtube.com/embed/videoseries?list=PL64A9CBCC4F3BA5B2&enablejsapi=1&rel=0"
    },
    spotify: {
      title: "Spotify",
      description: "Let riders choose their own music on Spotify.",
      embedUrl: "https://open.spotify.com/embed/playlist/37i9dQZF1DX4UtSsGT1Sbe?utm_source=generator"
    },
    youtubeElite: {
      title: "YouTube Elite",
      description: "Search and play YouTube music, videos, trailers, and live content.",
      embedUrl: "https://www.youtube.com/embed?listType=search&list=styl%20black%20car%20smooth%20music&autoplay=1&rel=0"
    }
  },
  weatherFallback: { temp: "--", icon: "☀️", text: "Weather unavailable" }
};

const viewNames = ["home","youtube","news","sports","music","vip","book"];
const views = Object.fromEntries(viewNames.map(name => [name, byId(name + "View")]));
let currentView = "home";
let currentMusicMode = "executive";
let spotifySyncTimer = null;
let suppressRemoteCommand = false;
let suppressBroadcast = false;
let dbRef = null;


async function broadcastRemoteCommand(command, extra = {}) {
  if (!dbRef || suppressBroadcast) return;
  try {
    await update(dbRef, { remoteCommand: command, updatedAt: new Date().toISOString(), ...extra });
  } catch (e) {
    console.error("Broadcast command failed", e);
  }
}

function refreshMusicModeUrls() {
  if (!config.musicModes) return;
  if (config.musicModes.executive) config.musicModes.executive.embedUrl = config.executiveMusicUrl;
  if (config.musicModes.vibe) config.musicModes.vibe.embedUrl = config.vibeMusicUrl;
  if (config.musicModes.party) config.musicModes.party.embedUrl = config.partyMusicUrl;
  if (config.musicModes.rnb80s) config.musicModes.rnb80s.embedUrl = config.rnb80sMusicUrl;
  if (config.musicModes.afrobeats) config.musicModes.afrobeats.embedUrl = config.afrobeatsMusicUrl;
  if (config.musicModes.spotify) config.musicModes.spotify.embedUrl = config.spotifyMusicUrl;
  if (config.musicModes.youtubeElite) config.musicModes.youtubeElite.embedUrl = config.youtubeEliteMusicUrl;
}

function isSpotifyUrl(url) {
  return typeof url === "string" && url.includes("open.spotify.com/embed");
}

function forceAutoplay(url) {
  if (!url) return url;
  if (isSpotifyUrl(url)) return url;
  let finalUrl = url;
  if (!/autoplay=1/.test(finalUrl)) finalUrl += (finalUrl.includes("?") ? "&" : "?") + "autoplay=1";
  if (!/mute=1/.test(finalUrl)) finalUrl += "&mute=1";
  if (!/enablejsapi=1/.test(finalUrl)) finalUrl += "&enablejsapi=1";
  if (!/rel=0/.test(finalUrl)) finalUrl += "&rel=0";
  return finalUrl;
}

function safeEmbed(url) {
  if (!url) return url;
  if (isSpotifyUrl(url)) return url;
  let finalUrl = url;
  if (!/enablejsapi=1/.test(finalUrl)) finalUrl += (finalUrl.includes("?") ? "&" : "?") + "enablejsapi=1";
  if (!/rel=0/.test(finalUrl)) finalUrl += "&rel=0";
  finalUrl = finalUrl.replace(/([?&])autoplay=1/g, "$1").replace(/[?&]mute=1/g, "");
  finalUrl = finalUrl.replace(/[?&]{2,}/g, "&").replace(/\?&/, "?").replace(/[?&]$/, "");
  return finalUrl;
}

function playerCommand(frameId, func, args = []) {
  const frame = byId(frameId);
  if (!frame || !frame.contentWindow) return;
  try {
    frame.contentWindow.postMessage(JSON.stringify({ event: "command", func, args }), "*");
  } catch (e) {}
}

function stopAllPlayers() {
  stopSpotifyLiveSync();
  ["youtubeFrame","newsFrame","sportsFrame","musicFrame","splitPrimaryFrame","splitSecondaryFrame"].forEach((id) => {
    playerCommand(id, "pauseVideo");
    playerCommand(id, "mute");
  });
}

function tryAutoSound(frameId, delay = 1400) {
  setTimeout(() => {
    playerCommand(frameId, "playVideo");
    playerCommand(frameId, "unMute");
    playerCommand(frameId, "setVolume", [100]);
  }, delay);
}

function resolveNewsUrl() {
  return (config.newsLiveOverride || "").trim() || config.newsUrl;
}
function resolveSportsUrl() {
  return (config.sportsLiveOverride || "").trim() || config.sportsUrl;
}

function updateMediaMode(name) {
  const frame = document.querySelector(".frame");
  if (!frame) return;
  const mediaViews = ["youtube","news","sports","music","book","vip"];
  frame.classList.toggle("media-mode", mediaViews.includes(name));
}

function setActiveTab(id) {
  document.querySelectorAll(".tab-btn").forEach(btn => btn.classList.remove("active"));
  const tab = byId(id);
  if (tab) tab.classList.add("active");
}

function afterViewAudioKick(name) {
  if (name === "youtube") {
    const f = byId("youtubeFrame");
    if (f) f.src = forceAutoplay(config.youtubeLoungeUrl);
    tryAutoSound("youtubeFrame");
  } else if (name === "news") {
    const f = byId("newsFrame");
    if (f) f.src = forceAutoplay(resolveNewsUrl());
    tryAutoSound("newsFrame");
  } else if (name === "sports") {
    const f = byId("sportsFrame");
    if (f) f.src = forceAutoplay(resolveSportsUrl());
    tryAutoSound("sportsFrame");
  } else if (name === "music") {
    const f = byId("musicFrame");
    if (f) f.src = forceAutoplay(config.musicModes[currentMusicMode].embedUrl);
    tryAutoSound("musicFrame");
  }
}

function showView(name, title, tabId, subtitle = "Everything opens inside the dashboard.") {
  Object.values(views).forEach(v => v && v.classList.remove("active"));
  if (views[name]) views[name].classList.add("active");
  currentView = name;
  if (byId("panelTitle")) byId("panelTitle").textContent = title;
  if (byId("panelSubtitle")) byId("panelSubtitle").textContent = subtitle;
  if (tabId && tabId !== "vipBtn") setActiveTab(tabId);
  updateMediaMode(name);
  stopAllPlayers();
  afterViewAudioKick(name);
}


function setSpotifySyncStatus(text) {
  const el = byId("spotifySyncStatus");
  if (el) el.textContent = text;
}

function updateSpotifyRiderPanel() {
  const panel = byId("spotifyRiderPanel");
  const qr = byId("spotifyRiderQr");
  const link = byId("spotifyRiderLink");
  if (!panel || !qr || !link) return;

  const isSpotify = currentMusicMode === "spotify";
  panel.classList.toggle("hidden", !isSpotify);

  const riderUrl = config.musicRequestUrl || config.spotifyRiderUrl || "https://demarksinvestment-hash.github.io/Media_home/request.html";
  link.href = riderUrl;
  qr.src = "https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=" + encodeURIComponent(riderUrl);
}

function refreshSpotifyFrameForLiveSync() {
  if (currentMusicMode !== "spotify") return;
  const frame = byId("musicFrame");
  if (!frame) return;
  const mode = config.musicModes?.spotify;
  const url = mode?.embedUrl || config.spotifyMusicUrl;
  if (!url) return;
  frame.src = url;
  const time = new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  setSpotifySyncStatus("Music Request Mode: refreshed at " + time);
}

function startSpotifyLiveSync() {
  stopSpotifyLiveSync();
  if (!config.spotifySyncEnabled || currentMusicMode !== "spotify") return;
  const interval = Math.max(15, Number(config.spotifySyncIntervalSeconds || 25)) * 1000;
  setSpotifySyncStatus("Music Request Mode: active");
  spotifySyncTimer = setInterval(refreshSpotifyFrameForLiveSync, interval);
}

function stopSpotifyLiveSync() {
  if (spotifySyncTimer) {
    clearInterval(spotifySyncTimer);
    spotifySyncTimer = null;
  }
  if (currentMusicMode !== "spotify") setSpotifySyncStatus("Music Request Mode: Ready");
}


const youtubeEliteSuggestions = [
  "afrobeats latest hits",
  "Burna Boy Last Last",
  "Wizkid Essence",
  "Rema Calm Down",
  "Davido Unavailable",
  "smooth jazz lounge music",
  "Kenny G greatest hits",
  "R&B 80s classics",
  "Sade No Ordinary Love",
  "Anita Baker Sweet Love",
  "movie trailers 2026",
  "latest action movie trailers",
  "live news",
  "NBA highlights today"
];

function buildYouTubeEliteUrl(query) {
  const q = encodeURIComponent(String(query || "").trim() || "smooth jazz lounge music");
  return `https://www.youtube.com/embed?listType=search&list=${q}&autoplay=1&rel=0`;
}

function buildYouTubeSearchPageUrl(query) {
  const q = encodeURIComponent(String(query || "").trim() || "smooth jazz lounge music");
  return `https://www.youtube.com/results?search_query=${q}`;
}

function toggleYouTubeElitePanel() {
  const panel = byId("youtubeElitePanel");
  if (panel) panel.classList.toggle("hidden", currentMusicMode !== "youtubeElite");
}

function renderYouTubeEliteSuggestions(query) {
  const box = byId("youtubeEliteSuggestions");
  if (!box) return;
  const q = String(query || "").trim().toLowerCase();
  if (!q) {
    box.classList.add("hidden");
    box.innerHTML = "";
    return;
  }
  const matches = youtubeEliteSuggestions
    .filter(item => item.toLowerCase().includes(q))
    .slice(0, 6);
  const options = matches.length ? matches : [query];
  box.innerHTML = options.map(item => `<button type="button" class="youtube-suggestion" data-query="${String(item).replace(/"/g, '&quot;')}">${item}</button>`).join("");
  box.classList.remove("hidden");
  box.querySelectorAll(".youtube-suggestion").forEach(btn => {
    btn.addEventListener("click", () => {
      const input = byId("youtubeEliteInput");
      const value = btn.dataset.query || btn.textContent || "";
      if (input) input.value = value;
      playYouTubeElite(value);
      box.classList.add("hidden");
    });
  });
}

function playYouTubeElite(query) {
  const frame = byId("musicFrame");
  const searchQuery = String(query || byId("youtubeEliteInput")?.value || "").trim() || "smooth jazz lounge music";
  const url = buildYouTubeEliteUrl(searchQuery);
  const openLink = byId("youtubeOpenLink");
  if (openLink) openLink.href = buildYouTubeSearchPageUrl(searchQuery);

  if (!frame) return;
  frame.src = "about:blank";
  setTimeout(() => {
    frame.src = url;
  }, 120);

  if (config.musicModes?.youtubeElite) config.musicModes.youtubeElite.embedUrl = url;
}

function initYouTubeEliteControls() {
  byId("youtubeElitePlayBtn")?.addEventListener("click", () => playYouTubeElite());
  byId("youtubeEliteInput")?.addEventListener("input", (e) => renderYouTubeEliteSuggestions(e.target.value));
  byId("youtubeEliteInput")?.addEventListener("focus", (e) => renderYouTubeEliteSuggestions(e.target.value));
  byId("youtubeEliteInput")?.addEventListener("keydown", (e) => {
    if (e.key === "Enter") playYouTubeElite();
  });
  byId("youtubeClearBtn")?.addEventListener("click", () => {
    const input = byId("youtubeEliteInput");
    if (input) input.value = "";
    renderYouTubeEliteSuggestions("");
    playYouTubeElite("smooth jazz lounge music");
  });
  document.querySelectorAll(".youtube-quick").forEach(btn => {
    btn.addEventListener("click", () => {
      const query = btn.dataset.query || "";
      const input = byId("youtubeEliteInput");
      if (input) input.value = query;
      renderYouTubeEliteSuggestions("");
      playYouTubeElite(query);
    });
  });
}

function normalizeMusicModeKey(key) {
  if (key === "youtubeelite") return "youtubeElite";
  return key;
}

function setMusicMode(key) {
  key = normalizeMusicModeKey(key);
  currentMusicMode = config.musicModes[key] ? key : "executive";
  const mode = config.musicModes[currentMusicMode];
  if (currentView === "music") stopAllPlayers();
  if (byId("musicModeTitle")) byId("musicModeTitle").textContent = mode.title;
  if (byId("musicModeCopy")) byId("musicModeCopy").textContent = mode.description;
  toggleYouTubeElitePanel();
  if (byId("musicFrame")) {
    if (currentMusicMode === "youtubeElite") {
      byId("musicFrame").src = mode.embedUrl || buildYouTubeEliteUrl("");
    } else {
      byId("musicFrame").src = currentView === "music" ? forceAutoplay(mode.embedUrl) : safeEmbed(mode.embedUrl);
    }
  }
  document.querySelectorAll(".music-mode-btn").forEach(btn => btn.classList.toggle("active", btn.dataset.musicMode === currentMusicMode));
  updateSpotifyRiderPanel();
  if (currentMusicMode === "spotify") startSpotifyLiveSync();
  else stopSpotifyLiveSync();
  if (currentView === "music") {
    afterViewAudioKick("music");
  }
}

function updateGreetingHighlight() {
  const el = byId("greetingHighlight");
  if (!el) return;
  const hour = new Date().getHours();
  let prefix = "Good evening";
  if (hour < 12) prefix = "Good morning";
  else if (hour < 18) prefix = "Good afternoon";
  const guest = config.guestName || "Guest";
  el.textContent = `${prefix} ${guest}`;
  el.classList.remove("entrance");
  void el.offsetWidth;
  el.classList.add("entrance");
}

function updateLuxuryScroll() {
  const el = byId("luxuryScrollText");
  if (!el) return;
  if (config.scrollingMessage && String(config.scrollingMessage).trim()) {
    el.textContent = String(config.scrollingMessage).trim();
    return;
  }
  const hour = new Date().getHours();
  let prefix = "Good evening";
  if (hour < 12) prefix = "Good morning";
  else if (hour < 18) prefix = "Good afternoon";
  const guest = config.guestName || "Guest";
  const chauffeur = config.chauffeurName || "Ayo";
  const segments = [
    `${prefix} ${guest}`,
    `Your STYL luxury experience is ready`,
    `${chauffeur} is your chauffeur today`,
    `Enjoy the ride in comfort and style`,
    `Join our VIP to receive exclusive discount offers`
  ];
  el.textContent = " • " + segments.join(" • ") + " • " + segments.join(" • ") + " • ";
}

function updateClock() {
  const now = new Date();
  if (byId("clockTime")) byId("clockTime").textContent = now.toLocaleTimeString([], {hour:"numeric", minute:"2-digit"});
  if (byId("clockDate")) byId("clockDate").textContent = now.toLocaleDateString([], {weekday:"long", month:"long", day:"numeric"});
  let greeting = "Good evening";
  const hour = now.getHours();
  if (hour < 12) greeting = "Good morning";
  else if (hour < 18) greeting = "Good afternoon";
  if (byId("greetingText")) byId("greetingText").textContent = greeting;
  if (byId("greetingSub")) byId("greetingSub").textContent = config.welcomeNote;
  updateGreetingHighlight();
  updateLuxuryScroll();
}

function weatherCodeToText(code) {
  const map = {
    0:["Clear skies","☀️"],1:["Mostly clear","🌤️"],2:["Partly cloudy","⛅"],3:["Overcast","☁️"],
    45:["Foggy","🌫️"],48:["Foggy","🌫️"],51:["Light drizzle","🌦️"],53:["Drizzle","🌦️"],
    55:["Heavy drizzle","🌧️"],61:["Light rain","🌧️"],63:["Rain","🌧️"],65:["Heavy rain","🌧️"],
    71:["Light snow","🌨️"],73:["Snow","🌨️"],75:["Heavy snow","❄️"],80:["Rain showers","🌦️"],
    81:["Rain showers","🌦️"],82:["Heavy showers","⛈️"],95:["Thunderstorm","⛈️"]
  };
  return map[code] || ["Weather unavailable","☀️"];
}

function setWeatherDisplay(temp, icon, text) {
  if (byId("weatherTemp")) byId("weatherTemp").textContent = temp;
  if (byId("weatherIcon")) byId("weatherIcon").textContent = icon;
  if (byId("weatherText")) byId("weatherText").textContent = text;
}

async function fetchWeatherForPosition(lat, lon, locationName = "") {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(lat)}&longitude=${encodeURIComponent(lon)}&current=temperature_2m,weather_code&temperature_unit=fahrenheit`;
  const response = await fetch(url, { cache:"no-store" });
  const data = await response.json();
  const current = data.current || {};
  const [textBase, icon] = weatherCodeToText(current.weather_code);
  const tempText = current.temperature_2m == null ? "--" : `${Math.round(current.temperature_2m)}°F`;
  setWeatherDisplay(tempText, icon, locationName ? `${textBase} · ${locationName}` : textBase);
}

async function requestBrowserWeather() {
  try {
    if ("geolocation" in navigator) {
      const geo = await new Promise(resolve => navigator.geolocation.getCurrentPosition(
        pos => resolve({ok:true, lat:pos.coords.latitude, lon:pos.coords.longitude}),
        () => resolve({ok:false}),
        {enableHighAccuracy:false, timeout:10000, maximumAge:1800000}
      ));
      if (geo.ok) { await fetchWeatherForPosition(geo.lat, geo.lon); return; }
    }
    const geoResponse = await fetch("https://ipapi.co/json/", { cache:"no-store" });
    const geoData = await geoResponse.json();
    await fetchWeatherForPosition(geoData.latitude, geoData.longitude, geoData.city || "Dallas");
  } catch {
    setWeatherDisplay(config.weatherFallback.temp, config.weatherFallback.icon, config.weatherFallback.text);
  }
}

function applyProfile(data = {}) {
  Object.assign(config, data || {});
  refreshMusicModeUrls();

  if (byId("chauffeurName")) byId("chauffeurName").textContent = config.chauffeurName || "Ayo";
  if (byId("vehicleName")) byId("vehicleName").textContent = config.vehicleName || "Chevrolet Suburban";
  if (byId("driverCard")) byId("driverCard").textContent = config.chauffeurName || "Ayo";
  if (byId("vehicleCard")) byId("vehicleCard").textContent = config.vehicleName || "Chevrolet Suburban";
  if (byId("wifiName")) byId("wifiName").textContent = "stylblackcar";
  if (byId("wifiPassword")) byId("wifiPassword").textContent = "rideinluxury";
  if (byId("wifiCardName")) byId("wifiCardName").textContent = "stylblackcar";
  if (byId("wifiCardPass")) byId("wifiCardPass").textContent = "rideinluxury";

  if (byId("youtubeFrame")) byId("youtubeFrame").src = safeEmbed(config.youtubeLoungeUrl);
  if (byId("newsFrame")) byId("newsFrame").src = safeEmbed(resolveNewsUrl());
  if (byId("sportsFrame")) byId("sportsFrame").src = safeEmbed(resolveSportsUrl());
  if (byId("bookFrame")) byId("bookFrame").src = config.bookingUrl;
  if (byId("vipFrame")) byId("vipFrame").src = config.vipFormUrl;
  if (byId("splitPrimaryFrame")) byId("splitPrimaryFrame").src = safeEmbed(resolveNewsUrl());
  if (byId("splitSecondaryFrame")) byId("splitSecondaryFrame").src = safeEmbed(config.musicModes.executive.embedUrl);

  setMusicMode(config.mode || "executive");
  updateClock();

  if (!suppressRemoteCommand) {
    const cmd = (config.remoteCommand || "").toLowerCase();
    suppressBroadcast = true;
    try {
      if (cmd === "news") showView("news", "Watch News", "newsBtn");
      else if (cmd === "sports") showView("sports", "Watch Sports", "sportsBtn");
      else if (cmd === "music") showView("music", "Play Music", "musicBtn");
      else if (cmd === "youtube") showView("youtube", "YouTube Lounge", "youtubeBtn");
      else if (cmd === "book") showView("book", "Book Next Ride", "bookBtn");
      else if (cmd === "vip") showView("vip", "Join Our VIP", "vipBtn", "Guests can register for exclusive discount offers.");
      else if (cmd === "home") showView("home", "STYL Home", "homeBtn");
    } finally {
      setTimeout(() => { suppressBroadcast = false; }, 350);
    }
  }
}

function initFirebaseSync() {
  const app = initializeApp(firebaseConfig);
  const db = getDatabase(app);
  const liveDoc = ref(db, `${firebasePaths.collection}/${firebasePaths.doc}`);
  dbRef = liveDoc;
  onValue(liveDoc, (snap) => applyProfile(snap.exists() ? (snap.val() || {}) : {}), (err) => {
    console.error("Realtime sync error", err);
    applyProfile({});
  });
}


function initMusicModeTouchFix() {
  const bar = document.querySelector(".music-mode-bar");
  if (!bar) return;

  const handle = (e) => {
    const btn = e.target.closest(".music-mode-btn");
    if (!btn) return;
    e.preventDefault();
    e.stopPropagation();
    setMusicMode(btn.dataset.musicMode);
    if (currentView === "music") {
      broadcastRemoteCommand("music", { mode: currentMusicMode });
    }
  };

  bar.addEventListener("pointerup", handle, { passive:false });
  bar.addEventListener("touchend", handle, { passive:false });
}

function initTabs() {
  const tabs = [
    ["homeBtn","home","STYL Home"],
    ["youtubeBtn","youtube","YouTube Lounge"],
    ["newsBtn","news","Watch News"],
    ["sportsBtn","sports","Watch Sports"],
    ["musicBtn","music","Play Music"],
    ["bookBtn","book","Book Next Ride"]
  ];
  tabs.forEach(([id, view, title]) => {
    const btn = byId(id);
    if (btn) btn.addEventListener("click", () => {
      showView(view, title, id);
      if (["home","youtube","news","sports","music"].includes(view)) {
        const extra = view === "music" ? { mode: currentMusicMode } : {};
        broadcastRemoteCommand(view, extra);
      }
    });
  });

  const vipBtn = byId("vipBtn");
  if (vipBtn) vipBtn.addEventListener("click", () => showView("vip", "Join Our VIP", "vipBtn", "Guests can register for exclusive discount offers."));

  const splitToggleBtn = byId("splitToggleBtn");
  if (splitToggleBtn) splitToggleBtn.addEventListener("click", () => byId("splitPanel")?.classList.remove("hidden"));

  const closeSplitBtn = byId("closeSplitBtn");
  if (closeSplitBtn) closeSplitBtn.addEventListener("click", () => byId("splitPanel")?.classList.add("hidden"));

  document.querySelectorAll(".music-mode-btn").forEach(btn => btn.addEventListener("click", () => {
    setMusicMode(btn.dataset.musicMode);
    if (currentView === "music") broadcastRemoteCommand("music", { mode: currentMusicMode });
  }));
}

function initSwipe() {
  const panel = byId("panelBody");
  if (!panel) return;
  let startX = 0, startY = 0;
  panel.addEventListener("touchstart", (e) => {
    startX = e.changedTouches[0].clientX;
    startY = e.changedTouches[0].clientY;
  }, { passive:true });

  panel.addEventListener("touchend", (e) => {
    const dx = e.changedTouches[0].clientX - startX;
    const dy = e.changedTouches[0].clientY - startY;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy)) {
      const idx = viewNames.indexOf(currentView);
      const next = dx < 0 ? (idx + 1) % viewNames.length : (idx - 1 + viewNames.length) % viewNames.length;
      const map = {
        home:["STYL Home","homeBtn"],
        youtube:["YouTube Lounge","youtubeBtn"],
        news:["Watch News","newsBtn"],
        sports:["Watch Sports","sportsBtn"],
        music:["Play Music","musicBtn"],
        vip:["Join Our VIP","vipBtn"],
        book:["Book Next Ride","bookBtn"]
      };
      showView(viewNames[next], map[viewNames[next]][0], map[viewNames[next]][1]);
      if (["home","youtube","news","sports","music"].includes(viewNames[next])) {
        const extra = viewNames[next] === "music" ? { mode: currentMusicMode } : {};
        broadcastRemoteCommand(viewNames[next], extra);
      }
    }
  }, { passive:true });
}

window.addEventListener("load", () => {
  refreshMusicModeUrls();
  initTabs();
  initYouTubeEliteControls();
  initMusicModeTouchFix();
  initSwipe();
  requestBrowserWeather();
  updateClock();
  setInterval(updateClock, 30000);
  setInterval(requestBrowserWeather, 1800000);
  showView("home", "STYL Home", "homeBtn");
  initFirebaseSync();

  const splash = byId("welcomeSplash");
  if (splash) {
    setTimeout(() => splash.classList.add("hide"), 1000);
    setTimeout(() => splash.classList.add("force-hide"), 1600);
    setTimeout(() => { splash.style.display = "none"; }, 2200);
  }
  setTimeout(() => {
    const splash2 = byId("welcomeSplash");
    if (splash2) {
      splash2.classList.add("force-hide");
      splash2.style.display = "none";
    }
  }, 3500);
});

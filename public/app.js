// Deobfuscated from mangandade-hub/Nova-Proxy (public/app.js).
// Original copyright: 満俺電池. License: Custom Non-Commercial Copyleft License (see LICENSE).
// String-array/XOR decoding reversed; behavior unchanged.
window.__NOVA_SHELL__ = true;
const byId = _mB => document.getElementById(_mB);
const JS_PROXY_PREFIX = "/p/js/https/";
const NO_JS_PROXY_PREFIX = "/p/https/";
const settings = {
  engine: "google",
  ua: "auto",
  jsEnabled: true,
  swLargeScriptRewrite: true,
  adblockEnabled: true,
  adblockMode: "standard",
  adblockAllowlist: [],
  cosmetic: true,
  showBookmarksBar: false,
  drawerWidth: 380
};
try {
  const _jZ = JSON.parse(localStorage.getItem("nova-prefs-v52") || "{}");
  if (_jZ && typeof _jZ === "object") {
    if (["google", "bing", "duckduckgo", "brave"].includes(_jZ.engine)) {
      settings.engine = _jZ.engine;
    }
    if (["auto", "win-chrome", "mac-safari", "android", "iphone"].includes(_jZ.ua)) {
      settings.ua = _jZ.ua;
    }
    if (typeof _jZ.jsEnabled === "boolean") {
      settings.jsEnabled = _jZ.jsEnabled;
    }
    if (typeof _jZ.swLargeScriptRewrite === "boolean") {
      settings.swLargeScriptRewrite = _jZ.swLargeScriptRewrite;
    }
    if (typeof _jZ.adblockEnabled === "boolean") {
      settings.adblockEnabled = _jZ.adblockEnabled;
    }
    if (["standard", "strict"].includes(_jZ.adblockMode)) {
      settings.adblockMode = _jZ.adblockMode;
    }
    if (Array.isArray(_jZ.adblockAllowlist)) {
      settings.adblockAllowlist = [...new Set(_jZ.adblockAllowlist.filter(_Xh => typeof _Xh === "string" && _Xh.includes(".")).map(_Xh => _Xh.toLowerCase()))].slice(0, 80);
    }
    if (typeof _jZ.cosmetic === "boolean") {
      settings.cosmetic = _jZ.cosmetic;
    }
    if (typeof _jZ.showBookmarksBar === "boolean") {
      settings.showBookmarksBar = _jZ.showBookmarksBar;
    }
    if (typeof _jZ.drawerWidth === "number" && Number.isFinite(_jZ.drawerWidth)) {
      settings.drawerWidth = _jZ.drawerWidth;
    }
  }
} catch {}
function saveSettings() {
  try {
    localStorage.setItem("nova-prefs-v52", JSON.stringify(settings));
  } catch {}
}
function setCookie(_NY, _Q3) {
  try {
    const _T8 = location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `${_NY}=${encodeURIComponent(_Q3)}; Path=/; SameSite=Lax; Max-Age=31536000${_T8}`;
  } catch {}
}
function syncPreferenceCookies() {
  setCookie("__nova_ua", settings.ua);
  setCookie("__nova_adblock", settings.adblockEnabled ? "1" : "0");
  setCookie("__nova_ab_mode", settings.adblockMode);
  setCookie("__nova_ab_allow", settings.adblockAllowlist.join(","));
  setCookie("__nova_cosmetic", settings.cosmetic ? "1" : "0");
}
const appState = {
  tabs: [],
  closedTabs: [],
  active: null,
  nextId: 1,
  swReady: false,
  adblockHits: 0
};
function isAdblockAllowlisted(_Ld) {
  const _Xh = String(_Ld || "").toLowerCase().replace(/\.$/, "");
  if (!_Xh) {
    return false;
  }
  return settings.adblockAllowlist.some(_eb => _Xh === _eb || _Xh.endsWith(`.${_eb}`));
}
function updateAdblockUi() {
  const _YO = getActiveTab();
  let _J = "";
  try {
    if (_YO?.url && /^https:\/\//i.test(_YO.url)) {
      _J = new URL(_YO.url).hostname.toLowerCase().replace(/\.$/, "");
    }
  } catch {
    _J = "";
  }
  const _iR = !settings.adblockEnabled || _J && isAdblockAllowlisted(_J);
  const _Y = byId("adblockBadge");
  if (_Y) {
    _Y.classList.toggle("paused", Boolean(_iR));
  }
  const _r = byId("toggleSiteAdblockBtn");
  if (_r) {
    if (!_J) {
      _r.textContent = "⏸ このサイトで広告ブロックを一時停止";
      _r.disabled = true;
    } else if (isAdblockAllowlisted(_J)) {
      _r.textContent = `▶ ${_J} で広告ブロックを再開`;
      _r.disabled = false;
    } else {
      _r.textContent = `⏸ ${_J} で広告ブロックを一時停止`;
      _r.disabled = false;
    }
  }
  const _SJ = byId("adblockAllowList");
  if (_SJ) {
    _SJ.replaceChildren();
    for (const _Ld of settings.adblockAllowlist) {
      const _M = document.createElement("span");
      _M.className = "ab-chip";
      _M.textContent = _Ld;
      const _yD = document.createElement("button");
      _yD.type = "button";
      _yD.textContent = "×";
      _yD.title = "一時停止を解除";
      _yD.addEventListener("click", () => {
        settings.adblockAllowlist = settings.adblockAllowlist.filter(_Xh => _Xh !== _Ld);
        saveSettings();
        syncPreferenceCookies();
        updateAdblockUi();
        const _cT = getActiveTab();
        if (_cT && _cT.index >= 0) {
          navigateToHistoryEntry(_cT, _cT.history[_cT.index]);
        }
      });
      _M.append(_yD);
      _SJ.append(_M);
    }
  }
}
function incrementAdblockHits() {
  appState.adblockHits += 1;
  const _R = byId("adblockCount");
  if (_R) {
    _R.textContent = String(appState.adblockHits);
  }
}
let browsingHistory = [];
try {
  const _tZ = JSON.parse(localStorage.getItem("nova-history") || "[]");
  if (Array.isArray(_tZ)) {
    browsingHistory = _tZ.filter(_ft => typeof _ft === "string").slice(0, 120);
  }
} catch {
  browsingHistory = [];
}
let bookmarks = [];
try {
  const _tZ = JSON.parse(localStorage.getItem("nova-bookmarks") || "[]");
  if (Array.isArray(_tZ)) {
    bookmarks = _tZ.filter(_e => _e && typeof _e.url === "string" && typeof _e.title === "string").slice(0, 80);
  }
} catch {
  bookmarks = [];
}
function saveBookmarks() {
  try {
    localStorage.setItem("nova-bookmarks", JSON.stringify(bookmarks));
  } catch {}
}
function getActiveTab() {
  return appState.tabs.find(_YO => _YO.id === appState.active) || null;
}
const BASE32_ALPHABET = "abcdefghijklmnopqrstuvwxyz234567";
function encodeBase32(_I2) {
  let _5 = 0;
  let _Q3 = 0;
  let _Hh = "";
  for (let _GB = 0; _GB < _I2.length; _GB++) {
    _Q3 = _Q3 << 8 | _I2.charCodeAt(_GB) & 255;
    _5 += 8;
    while (_5 >= 5) {
      _Hh += BASE32_ALPHABET[_Q3 >>> _5 - 5 & 31];
      _5 -= 5;
      _Q3 = _5 === 0 ? 0 : _Q3 & (1 << _5) - 1;
    }
  }
  if (_5 > 0) {
    _Hh += BASE32_ALPHABET[_Q3 << 5 - _5 & 31];
  }
  return _Hh;
}
function decodeBase32(_I) {
  let _5 = 0;
  let _Q3 = 0;
  let _Hh = "";
  const _RF = String(_I || "").toLowerCase();
  for (let _GB = 0; _GB < _RF.length; _GB++) {
    const _Tx = BASE32_ALPHABET.indexOf(_RF[_GB]);
    if (_Tx === -1) {
      return null;
    }
    _Q3 = _Q3 << 5 | _Tx;
    _5 += 5;
    if (_5 >= 8) {
      _Hh += String.fromCharCode(_Q3 >>> _5 - 8 & 255);
      _5 -= 8;
      _Q3 = _5 === 0 ? 0 : _Q3 & (1 << _5) - 1;
    }
  }
  return _Hh;
}
function encodeHostnameLabel(_Ld) {
  const _zm = String(_Ld || "").toLowerCase().replace(/\.$/, "");
  return "h0" + encodeBase32(_zm);
}
function decodeHostnameLabel(_yk) {
  if (typeof _yk !== "string" || !_yk) {
    return null;
  }
  const _ET = _yk.trim();
  if (!_ET) {
    return null;
  }
  if (/^h0[a-z2-7]+$/i.test(_ET)) {
    const _Q = decodeBase32(_ET.slice(2));
    if (!_Q) {
      return null;
    }
    const _NI = _Q.toLowerCase().replace(/\.$/, "");
    if (/^[a-z0-9.-]+$/.test(_NI) && _NI.includes(".") && !_NI.includes("..")) {
      return _NI;
    }
    return null;
  }
  if (!_ET.includes(".") && /^[A-Za-z0-9_-]+$/.test(_ET)) {
    try {
      const _b = _ET.replace(/-/g, "+").replace(/_/g, "/");
      const _Fs = _b + "=".repeat((4 - _b.length % 4) % 4);
      const _Q = atob(_Fs).toLowerCase().replace(/\.$/, "");
      if (/^[a-z0-9.-]+$/.test(_Q) && _Q.includes(".") && !_Q.includes("..")) {
        return _Q;
      }
    } catch {}
  }
  if (_ET.includes(".")) {
    const _wZ = _ET.toLowerCase().replace(/\.$/, "");
    if (/^[a-z0-9.-]+$/.test(_wZ) && !_wZ.includes("..")) {
      return _wZ;
    }
  }
  return null;
}
function buildProxyUrl(_BV, _eW = settings.jsEnabled) {
  const _tZ = new URL(_BV);
  const _qW = encodeHostnameLabel(_tZ.hostname);
  const _tx = _tZ.pathname || "/";
  const _JQ = _eW ? JS_PROXY_PREFIX : NO_JS_PROXY_PREFIX;
  return `${_JQ}${_qW}${_tx}${_tZ.search}${_tZ.hash}`;
}
function decodeProxyUrl(_lY) {
  try {
    const _tZ = new URL(_lY, location.origin);
    if (_tZ.origin !== location.origin) {
      return null;
    }
    for (const _JQ of [JS_PROXY_PREFIX, NO_JS_PROXY_PREFIX]) {
      if (_tZ.pathname.startsWith(_JQ)) {
        const _x8 = _tZ.pathname.slice(_JQ.length);
        const _WX = _x8.indexOf("/");
        const _w5 = _WX === -1 ? _x8 : _x8.slice(0, _WX);
        const _Ld = decodeHostnameLabel(_w5);
        const _tx = _WX === -1 ? "/" : _x8.slice(_WX);
        if (!_Ld) {
          return null;
        }
        return `https://${_Ld}${_tx}${_tZ.search}${_tZ.hash}`;
      }
    }
    if (_tZ.pathname === "/api/page") {
      return _tZ.searchParams.get("url");
    }
    return null;
  } catch {
    return null;
  }
}
function setTabStatus(_YO, _Ni) {
  if (!_YO) {
    return;
  }
  _YO.statusMessage = _Ni;
  if (_YO.id === appState.active) {
    byId("message").textContent = _Ni;
  }
}
function setTabUrl(_YO, _Id) {
  if (!_YO) {
    return;
  }
  _YO.url = _Id;
  if (_YO.id === appState.active) {
    byId("address").value = _Id;
    updateBookmarkButton();
    updateAdblockUi();
  }
}
function updateBookmarkButton() {
  const _YO = getActiveTab();
  const _r = byId("bookmarkBtn");
  if (!_r) {
    return;
  }
  const _za = Boolean(_YO?.url && bookmarks.some(_e => _e.url === _YO.url));
  _r.classList.toggle("starred", _za);
  _r.textContent = _za ? "★" : "☆";
  _r.title = _za ? "ブックマークから削除" : "このページをブックマーク";
}
function renderBookmarksBar() {
  const _W = byId("bookmarksBar");
  const _SJ = byId("bookmarksList");
  const _Sl = byId("bookmarksToggle");
  if (!_W || !_SJ) {
    return;
  }
  const _pB = settings.showBookmarksBar;
  _W.classList.toggle("hidden", !_pB);
  if (_Sl) {
    _Sl.classList.toggle("active-tool", _pB);
  }
  _SJ.replaceChildren();
  if (bookmarks.length === 0) {
    const _K = document.createElement("span");
    _K.className = "bm-empty";
    _K.textContent = "左の「＋ 追加」またはアドレスバーの ☆ で現在のページを登録できます";
    _SJ.append(_K);
    return;
  }
  for (const _m of bookmarks) {
    const _ft = document.createElement("div");
    _ft.className = "bm-item";
    _ft.title = _m.url;
    const _FS = document.createElement("span");
    _FS.className = "bm-label";
    _FS.textContent = _m.title;
    _ft.addEventListener("click", () => handleAddressInput(_m.url, true, getActiveTab()));
    const _4 = document.createElement("button");
    _4.type = "button";
    _4.className = "bm-del";
    _4.textContent = "×";
    _4.title = "削除";
    _4.addEventListener("click", _Z => {
      _Z.stopPropagation();
      bookmarks = bookmarks.filter(_e => _e.url !== _m.url);
      saveBookmarks();
      renderBookmarksBar();
      updateBookmarkButton();
    });
    _ft.append(_FS, _4);
    _SJ.append(_ft);
  }
}
function createTab(_B = true, _b5 = "") {
  const _mB = appState.nextId++;
  const _V1 = document.createElement("div");
  _V1.className = "tab-pane hidden";
  _V1.dataset.tabId = String(_mB);
  byId("viewport").append(_V1);
  const _YO = {
    id: _mB,
    title: "新しいタブ",
    url: "",
    favicon: "",
    loading: false,
    history: [],
    index: -1,
    navigationToken: 0,
    statusMessage: "待機中",
    pane: _V1,
    frame: null
  };
  appState.tabs.push(_YO);
  if (_b5) {
    if (_B) {
      activateTab(_mB);
    } else {
      renderTabs();
    }
    handleAddressInput(_b5, true, _YO);
  } else {
    renderWelcomePage(_YO);
    if (_B) {
      activateTab(_mB);
    } else {
      renderTabs();
    }
  }
  if (_B) {
    const _L2 = byId("tabs");
    if (_L2) {
      _L2.scrollLeft = _L2.scrollWidth;
    }
  }
  return _YO;
}
function activateTab(_pM) {
  const _KE = appState.tabs.find(_YO => _YO.id === _pM);
  if (!_KE) {
    return;
  }
  appState.active = _pM;
  for (const _YO of appState.tabs) {
    _YO.pane.classList.toggle("hidden", _YO.id !== _pM);
  }
  byId("address").value = _KE.url || "";
  byId("message").textContent = _KE.statusMessage || "待機中";
  updateBookmarkButton();
  updateAdblockUi();
  renderTabs();
}
function closeTab(_pM) {
  const _Tx = appState.tabs.findIndex(_YO => _YO.id === _pM);
  if (_Tx === -1) {
    return;
  }
  const [_hi] = appState.tabs.splice(_Tx, 1);
  if (_hi.url) {
    appState.closedTabs.unshift({
      url: _hi.url,
      title: _hi.title
    });
    appState.closedTabs = appState.closedTabs.slice(0, 20);
  }
  _hi.navigationToken += 1;
  _hi.frame = null;
  _hi.pane.remove();
  if (appState.tabs.length === 0) {
    createTab(true);
    return;
  }
  if (appState.active === _pM) {
    const _Ji = appState.tabs[Math.min(_Tx, appState.tabs.length - 1)];
    activateTab(_Ji.id);
  } else {
    renderTabs();
  }
}
function reopenClosedTab() {
  const _Ok = appState.closedTabs.shift();
  if (!_Ok || !_Ok.url) {
    setTabStatus(getActiveTab(), "復元できる閉じたタブがありません");
    return;
  }
  createTab(true, _Ok.url);
}
function setServiceWorkerStatus(_FS, _sH) {
  appState.swReady = Boolean(_sH);
  const _Y = byId("swStatus");
  if (!_Y) {
    return;
  }
  _Y.textContent = _FS;
  _Y.classList.toggle("pill-active", appState.swReady);
}
function postMessageToServiceWorker(_EZ) {
  if (!("serviceWorker" in navigator)) {
    return;
  }
  navigator.serviceWorker.getRegistration("/p/js/").then(_Lo => {
    const _KE = _Lo?.active || navigator.serviceWorker.controller;
    if (_KE) {
      _KE.postMessage(_EZ);
    }
  }).catch(() => {});
}
async function registerServiceWorker() {
  if (!("serviceWorker" in navigator)) {
    setServiceWorkerStatus("未対応", false);
    return false;
  }
  try {
    const _Lo = await navigator.serviceWorker.register("/sw.js", {
      scope: "/p/js/",
      updateViaCache: "none"
    });
    const _Gv = _Lo.installing || _Lo.waiting;
    if (_Lo.active && !_Gv) {
      setServiceWorkerStatus("稼働中", true);
      _Lo.active.postMessage({
        type: "nova:sw-config",
        swLargeScriptRewrite: settings.swLargeScriptRewrite
      });
      return true;
    }
    const _YB = _Gv;
    if (!_YB) {
      setServiceWorkerStatus("待機", false);
      return false;
    }
    setServiceWorkerStatus("起動中...", false);
    await new Promise(_mw => {
      const _BE = () => {
        if (_YB.state === "activated" || _YB.state === "redundant") {
          _YB.removeEventListener("statechange", _BE);
          _mw();
        }
      };
      _YB.addEventListener("statechange", _BE);
      _BE();
      setTimeout(_mw, 4000);
    });
    const _c = Boolean(_Lo.active);
    setServiceWorkerStatus(_c ? "稼働中" : "待機", _c);
    if (_Lo.active) {
      _Lo.active.postMessage({
        type: "nova:sw-config",
        swLargeScriptRewrite: settings.swLargeScriptRewrite
      });
    }
    return _c;
  } catch (_s6) {
    setServiceWorkerStatus("登録失敗", false);
    return false;
  }
}
async function clearSiteData() {
  let _Ds = 0;
  for (const [_rt, _JQ] of [[localStorage, "__np_ls_"], [sessionStorage, "__np_ss_"]]) {
    try {
      const _vC = [];
      for (let _GB = 0; _GB < _rt.length; _GB++) {
        const _xC = _rt.key(_GB);
        if (_xC && _xC.startsWith(_JQ)) {
          _vC.push(_xC);
        }
      }
      for (const _xC of _vC) {
        _rt.removeItem(_xC);
        _Ds += 1;
      }
    } catch {}
  }
  let _wk = 0;
  try {
    if (indexedDB && typeof indexedDB.databases === "function") {
      const _U = await indexedDB.databases();
      for (const _S of _U) {
        if (_S.name && _S.name.startsWith("__np_idb_")) {
          indexedDB.deleteDatabase(_S.name);
          _wk += 1;
        }
      }
    }
  } catch {}
  let _s = 0;
  try {
    if (window.caches) {
      const _vC = await caches.keys();
      for (const _xC of _vC) {
        if (_xC.startsWith("__np_c_") || _xC.startsWith("nova-rw-")) {
          await caches.delete(_xC);
          _s += 1;
        }
      }
    }
  } catch {}
  postMessageToServiceWorker({
    type: "nova:sw-clear-cache"
  });
  let _E = 0;
  try {
    const _Ma = await fetch("/p/__clear_cookies", {
      method: "POST",
      credentials: "same-origin",
      headers: {
        ["x-nova-shell"]: "1"
      }
    });
    const _p = await _Ma.json();
    _E = _p.cleared || 0;
  } catch {}
  return {
    cookieCount: _E,
    storageCount: _Ds,
    idbCount: _wk,
    cacheCount: _s
  };
}
let draggedTabId = null;
function clearTabDragStyles() {
  document.querySelectorAll("#tabs .tab").forEach(_d => {
    _d.classList.remove("dragging", "drag-over-left", "drag-over-right");
  });
}
function moveTab(_D3, _cN) {
  const _Mg = appState.tabs.findIndex(_cT => _cT.id === _D3);
  if (_Mg === -1) {
    return;
  }
  let _Rb = Math.max(0, Math.min(_cN, appState.tabs.length));
  if (_Mg === _Rb || _Mg + 1 === _Rb) {
    return;
  }
  const [_oL] = appState.tabs.splice(_Mg, 1);
  if (_Mg < _Rb) {
    _Rb -= 1;
  }
  appState.tabs.splice(_Rb, 0, _oL);
  renderTabs();
}
function renderTabs() {
  const _A5 = byId("tabs");
  _A5.replaceChildren();
  appState.tabs.forEach((_YO, _xy) => {
    const _V6 = document.createElement("div");
    _V6.className = "tab" + (_YO.id === appState.active ? " active" : "");
    _V6.draggable = true;
    _V6.dataset.tabId = String(_YO.id);
    _V6.addEventListener("auxclick", _yw => {
      if (_yw.button === 1) {
        _yw.preventDefault();
        closeTab(_YO.id);
      }
    });
    _V6.addEventListener("dragstart", _yw => {
      draggedTabId = _YO.id;
      _V6.classList.add("dragging");
      if (_yw.dataTransfer) {
        _yw.dataTransfer.effectAllowed = "move";
        _yw.dataTransfer.setData("text/plain", String(_YO.id));
      }
    });
    _V6.addEventListener("dragover", _yw => {
      if (draggedTabId === null || draggedTabId === _YO.id) {
        return;
      }
      _yw.preventDefault();
      if (_yw.dataTransfer) {
        _yw.dataTransfer.dropEffect = "move";
      }
      const _AB = _V6.getBoundingClientRect();
      const _wO = _yw.clientX >= _AB.left + _AB.width / 2;
      _V6.classList.toggle("drag-over-left", !_wO);
      _V6.classList.toggle("drag-over-right", _wO);
    });
    _V6.addEventListener("dragleave", () => {
      _V6.classList.remove("drag-over-left", "drag-over-right");
    });
    _V6.addEventListener("drop", _yw => {
      _yw.preventDefault();
      _yw.stopPropagation();
      const _D3 = draggedTabId !== null ? draggedTabId : Number(_yw.dataTransfer?.getData("text/plain"));
      if (!Number.isFinite(_D3)) {
        return;
      }
      const _AB = _V6.getBoundingClientRect();
      const _wO = _yw.clientX >= _AB.left + _AB.width / 2;
      const _YC = _wO ? _xy + 1 : _xy;
      draggedTabId = null;
      clearTabDragStyles();
      moveTab(_D3, _YC);
    });
    _V6.addEventListener("dragend", () => {
      draggedTabId = null;
      clearTabDragStyles();
    });
    if (_YO.loading) {
      const _xn = document.createElement("span");
      _xn.className = "tab-spinner";
      _V6.append(_xn);
    } else if (_YO.favicon) {
      const _qJ = document.createElement("img");
      _qJ.className = "tab-icon";
      _qJ.src = _YO.favicon;
      _qJ.alt = "";
      _qJ.draggable = false;
      _qJ.addEventListener("error", () => _qJ.remove());
      _V6.append(_qJ);
    }
    const _G6 = document.createElement("button");
    _G6.type = "button";
    _G6.className = "tab-title";
    _G6.textContent = _YO.title;
    _G6.title = _YO.url || "新しいタブ";
    _G6.addEventListener("click", () => {
      if (_YO.id !== appState.active) {
        activateTab(_YO.id);
      }
    });
    const _A = document.createElement("button");
    _A.type = "button";
    _A.className = "tab-close";
    _A.draggable = false;
    _A.textContent = "×";
    _A.title = "タブを閉じる";
    _A.setAttribute("aria-label", `${_YO.title} を閉じる`);
    _A.addEventListener("mousedown", _yw => _yw.stopPropagation());
    _A.addEventListener("click", _yw => {
      _yw.stopPropagation();
      closeTab(_YO.id);
    });
    _V6.append(_G6, _A);
    _A5.append(_V6);
  });
}
function renderHistoryList() {
  const _SJ = byId("historyList");
  _SJ.replaceChildren();
  if (browsingHistory.length === 0) {
    const _K = document.createElement("p");
    _K.className = "sec-note";
    _K.textContent = "履歴はまだありません。";
    _SJ.append(_K);
    return;
  }
  for (const _ft of browsingHistory.slice(0, 50)) {
    const _y = document.createElement("button");
    _y.className = "history-item";
    _y.textContent = _ft;
    _y.addEventListener("click", () => {
      byId("address").value = _ft;
      byId("historyPanel").classList.add("hidden");
      handleAddressInput(_ft, true, getActiveTab());
    });
    _SJ.append(_y);
  }
}
function addToHistory(_Vm) {
  browsingHistory = [_Vm, ...browsingHistory.filter(_ft => _ft !== _Vm)].slice(0, 120);
  try {
    localStorage.setItem("nova-history", JSON.stringify(browsingHistory));
  } catch {}
  renderHistoryList();
}
function pushHistoryEntry(_YO, _eb, _KH, _T) {
  _YO.history = _YO.history.slice(0, _YO.index + 1);
  _YO.history.push(_eb);
  _YO.index = _YO.history.length - 1;
  _YO.title = _KH;
  setTabUrl(_YO, _T);
  renderTabs();
}
function handleTabUrlChange(_YO, _3, _oK) {
  if (!_YO || !_3) {
    return;
  }
  setTabUrl(_YO, _3);
  const _N = _YO.index >= 0 ? _YO.history[_YO.index] : null;
  const _u = _N?.kind === "page" ? _N.url : "";
  if (_oK && _3 !== _u) {
    let _CK = _3;
    try {
      _CK = new URL(_3).hostname;
    } catch {}
    pushHistoryEntry(_YO, {
      kind: "page",
      url: _3
    }, _CK, _3);
    addToHistory(_3);
  } else if (_N && _N.kind === "page" && _3 !== _u) {
    _N.url = _3;
    renderTabs();
    addToHistory(_3);
  }
}
function normalizeHttpsUrl(_Q3) {
  const _HW = _Q3.trim();
  if (!_HW) {
    return "";
  }
  if (/^https:\/\//i.test(_HW)) {
    return _HW;
  }
  if (/^http:\/\//i.test(_HW)) {
    throw new Error("HTTPSのURLを入力してください。");
  }
  if (/^[\w.-]+\.[a-z]{2,}([/:?#]|$)/i.test(_HW)) {
    return "https://" + _HW;
  }
  return "";
}
function buildSearchUrl(_Dl, _q1) {
  const _l3 = encodeURIComponent(_q1);
  switch (_Dl) {
    case "google":
      return `https://www.google.com/search?q=${_l3}`;
    case "bing":
      return `https://www.bing.com/search?q=${_l3}`;
    case "duckduckgo":
      return `https://html.duckduckgo.com/html/?q=${_l3}`;
    case "brave":
      return `https://search.brave.com/search?q=${_l3}&source=web`;
    default:
      return `https://www.google.com/search?q=${_l3}`;
  }
}
function createLoadingElement(_nA = "ページを取得しています...") {
  const _b4 = document.createElement("div");
  _b4.className = "loading-state";
  _b4.textContent = _nA;
  return _b4;
}
function showTabLoading(_YO, _Ni) {
  _YO.loading = true;
  renderTabs();
  setTabStatus(_YO, _Ni);
  _YO.frame = null;
  _YO.pane.replaceChildren(createLoadingElement());
}
function renderWelcomePage(_YO = getActiveTab()) {
  if (!_YO) {
    return;
  }
  _YO.navigationToken += 1;
  _YO.frame = null;
  _YO.loading = false;
  _YO.favicon = "";
  setTabUrl(_YO, "");
  setTabStatus(_YO, "待機中");
  renderTabs();
  _YO.pane.innerHTML = `<div class="welcome"><div class="globe">◎</div><h2>NOVA Proxy v2.0.3</h2><p>URL または検索ワードを上のバーに入力してください。</p><div class="notice"><b>NOVA Proxy v2.0.3</b><ul><li>URL入力・Web検索に対応したブラウザ型Webプロキシです</li><li>広告ブロック機能（右上の 🛡 から切替・サイト別一時停止が可能）</li><li>タブ管理・ブックマーク（🔖）・閲覧履歴・設定パネル（⚙）を搭載</li></ul></div><div class="quick-list"><button class="quick" data-url="https://ja.wikipedia.org/wiki/">Wikipedia</button><button class="quick" data-url="https://developer.mozilla.org/ja/">MDN Web Docs</button><button class="quick" data-url="https://www.youtube.com/">YouTube</button><button class="quick" data-url="https://example.com">example.com</button></div></div>`;
  _YO.pane.querySelectorAll("[data-url]").forEach(_y => {
    _y.addEventListener("click", () => handleAddressInput(_y.dataset.url, true, _YO));
  });
}
function showTabError(_YO, _Ni, _Iu = false) {
  if (!_YO) {
    return;
  }
  _YO.frame = null;
  _YO.loading = false;
  renderTabs();
  const _V6 = document.createElement("div");
  _V6.className = "error-wrap";
  const _s6 = document.createElement("div");
  _s6.className = "error";
  _s6.style.padding = "0";
  _s6.textContent = "接続できません: " + _Ni;
  _V6.append(_s6);
  if (_YO.url && /^https:\/\//i.test(_YO.url)) {
    const _O = document.createElement("div");
    _O.className = "error-actions";
    const _vF = document.createElement("button");
    _vF.type = "button";
    _vF.className = "error-btn";
    _vF.textContent = "↻ 再読み込み";
    _vF.addEventListener("click", () => loadUrlInTab(_YO.url, false, _YO));
    _O.append(_vF);
    if (settings.jsEnabled) {
      const _x6 = document.createElement("button");
      _x6.type = "button";
      _x6.className = "error-btn secondary";
      _x6.textContent = "🛡 このタブをJS OFF（安全モード）で開く";
      _x6.addEventListener("click", () => {
        settings.jsEnabled = false;
        saveSettings();
        if (byId("jsToggle")) {
          byId("jsToggle").checked = false;
        }
        loadUrlInTab(_YO.url, false, _YO);
      });
      _O.append(_x6);
    }
    _V6.append(_O);
  }
  _YO.pane.replaceChildren(_V6);
  setTabStatus(_YO, "エラー");
}
function handleFrameLoad(_YO, _SB, _Xx) {
  _YO.loading = false;
  try {
    const _l = _SB.contentDocument;
    if (!_l) {
      showTabError(_YO, "このページは相手サイトの制限またはリダイレクトにより表示できませんでした。");
      return;
    }
    const _s6 = _l.querySelector("[data-nova-error]");
    if (_s6) {
      const _z = _s6.innerText || _s6.textContent || "ページの取得に失敗しました。";
      showTabError(_YO, _z.trim());
      return;
    }
    const _3 = decodeProxyUrl(_SB.contentWindow.location.href);
    const _P = (() => {
      try {
        if (_3) {
          return new URL(_3).hostname.toLowerCase();
        } else {
          return "";
        }
      } catch {
        return "";
      }
    })();
    if (_3) {
      handleTabUrlChange(_YO, _3, _Xx);
    }
    const _T6 = _yw => {
      if (_yw.button !== 0 || _yw.altKey) {
        return null;
      }
      let _zg = _yw.target;
      if (_zg && _zg.nodeType === Node.TEXT_NODE) {
        _zg = _zg.parentElement;
      }
      const _2 = _zg?.closest?.("a[href]");
      if (!_2) {
        return null;
      }
      const _lY = _2.getAttribute("href") || "";
      if (!_lY || _lY.startsWith("#") || /^javascript:/i.test(_lY.trim())) {
        return null;
      }
      try {
        const _iT = new URL(_lY, _SB.contentWindow.location.href).href;
        const _KE = decodeProxyUrl(_iT);
        if (!_KE) {
          return null;
        }
        const _Se = Boolean(_yw.ctrlKey || _yw.metaKey || _2.getAttribute("data-nova-blank") === "1");
        return {
          target: _KE,
          openNewTab: _Se
        };
      } catch {
        return null;
      }
    };
    _l.addEventListener("click", _yw => {
      const _id = _T6(_yw);
      if (!_id) {
        return;
      }
      if (_id.openNewTab) {
        _yw.preventDefault();
        _yw.stopImmediatePropagation();
        createTab(!_yw.ctrlKey && !_yw.metaKey, _id.target);
        return;
      }
      if (_yw.shiftKey) {
        return;
      }
      let _AQ = "";
      try {
        _AQ = new URL(_id.target).hostname.toLowerCase();
      } catch {
        return;
      }
      if (_P && _AQ && _AQ !== _P) {
        _yw.preventDefault();
        _yw.stopImmediatePropagation();
        handleAddressInput(_id.target, true, _YO);
      }
    }, true);
    _l.addEventListener("click", _yw => {
      if (_yw.defaultPrevented || _yw.shiftKey) {
        return;
      }
      const _id = _T6(_yw);
      if (!_id) {
        return;
      }
      _yw.preventDefault();
      _yw.stopPropagation();
      handleAddressInput(_id.target, true, _YO);
    }, false);
    _l.addEventListener("submit", _yw => {
      if (!_yw.defaultPrevented) {
        setTabStatus(_YO, "フォーム送信中...");
      }
    }, false);
    const _cW = settings.ua === "auto" ? "" : ` / UA:${settings.ua}`;
    setTabStatus(_YO, `表示中（v2.0.3${_cW}）`);
    if (_l.title && _YO.index >= 0) {
      _YO.title = _l.title.slice(0, 42) || _YO.title;
    }
    renderTabs();
  } catch (_s6) {
    showTabError(_YO, "ページの表示確認に失敗しました。");
  }
}
async function loadUrlInTab(_Vm, _vM = true, _YO = getActiveTab()) {
  if (!_YO) {
    return;
  }
  let _KE;
  try {
    _KE = normalizeHttpsUrl(_Vm);
    if (!_KE) {
      throw new Error("URLを入力してください。");
    }
    const _tZ = new URL(_KE);
    if (_tZ.protocol !== "https:") {
      throw new Error("HTTPSのURLのみ利用できます。");
    }
  } catch (_s6) {
    showTabError(_YO, _s6.message);
    return;
  }
  const _yk = ++_YO.navigationToken;
  try {
    sessionStorage.removeItem("__nova_reload_guard");
    sessionStorage.removeItem("__nova_nav_bounces");
  } catch {}
  const _eW = settings.jsEnabled;
  const _Ld = new URL(_KE).hostname.toLowerCase().replace(/\.$/, "");
  _YO.loading = true;
  _YO.favicon = `${_eW ? JS_PROXY_PREFIX : NO_JS_PROXY_PREFIX}${encodeHostnameLabel(_Ld)}/favicon.ico`;
  if (_vM) {
    pushHistoryEntry(_YO, {
      kind: "page",
      url: _KE
    }, _Ld, _KE);
  } else {
    setTabUrl(_YO, _KE);
    renderTabs();
  }
  if (_eW) {
    setTabStatus(_YO, "準備中...");
    await registerServiceWorker();
    if (_yk !== _YO.navigationToken) {
      return;
    }
  }
  setTabStatus(_YO, "接続中...");
  const _NV = createLoadingElement();
  _NV.classList.add("loading-overlay");
  const _SB = document.createElement("iframe");
  _SB.className = "page-frame";
  _SB.title = "NOVA Proxy page";
  _SB.setAttribute("sandbox", _eW ? "allow-same-origin allow-scripts allow-forms allow-modals allow-downloads allow-presentation" : "allow-same-origin allow-forms allow-downloads");
  _SB.setAttribute("allow", "fullscreen; autoplay; encrypted-media; picture-in-picture; clipboard-read; clipboard-write");
  _SB.setAttribute("allowfullscreen", "");
  _SB.setAttribute("referrerpolicy", "same-origin");
  let _Il = false;
  const _AW = setTimeout(() => {
    if (_yk !== _YO.navigationToken || !_SB.isConnected) {
      return;
    }
    if (_YO.statusMessage === "接続中...") {
      showTabError(_YO, "ページの読み込みがタイムアウトしました。");
    }
  }, 25000);
  _SB.addEventListener("load", () => {
    clearTimeout(_AW);
    _NV.remove();
    if (_yk !== _YO.navigationToken) {
      return;
    }
    const _xS = _Il;
    _Il = true;
    handleFrameLoad(_YO, _SB, _xS);
  });
  _SB.addEventListener("error", () => {
    clearTimeout(_AW);
    _NV.remove();
    if (_yk === _YO.navigationToken) {
      showTabError(_YO, "iframeの読み込みに失敗しました。");
    }
  });
  _YO.frame = _SB;
  _SB.src = buildProxyUrl(_KE, _eW);
  _YO.pane.replaceChildren(_SB, _NV);
  addToHistory(_KE);
}
function renderBraveSearchResults(_YO, _q1, _p, _vM = true) {
  _YO.loading = false;
  _YO.favicon = "";
  const _T = `nova-search://brave?q=${encodeURIComponent(_q1)}`;
  if (_vM) {
    pushHistoryEntry(_YO, {
      kind: "brave-search",
      query: _q1
    }, `Brave: ${_q1}`.slice(0, 42), _T);
  } else {
    setTabUrl(_YO, _T);
    renderTabs();
  }
  _YO.frame = null;
  _YO.pane.replaceChildren();
  const _cD = document.createElement("div");
  _cD.className = "search-results";
  const _mx = document.createElement("div");
  _mx.className = "search-heading";
  const _pc = document.createElement("h2");
  _pc.textContent = `Brave検索: ${_q1}`;
  const _AE = document.createElement("p");
  _AE.textContent = "検索結果はNOVA内に表示されています。";
  _mx.append(_pc, _AE);
  _cD.append(_mx);
  if (!Array.isArray(_p.results) || _p.results.length === 0) {
    const _K = document.createElement("p");
    _K.className = "empty-results";
    _K.textContent = "検索結果がありませんでした。";
    _cD.append(_K);
  } else {
    for (const _Rc of _p.results) {
      const _C = document.createElement("article");
      _C.className = "result-card";
      const _pR = document.createElement("button");
      _pR.className = "result-title";
      _pR.textContent = _Rc.title || _Rc.url;
      _pR.addEventListener("click", () => handleAddressInput(_Rc.url, true, _YO));
      const _7 = document.createElement("div");
      _7.className = "result-domain";
      _7.textContent = _Rc.domain || _Rc.url;
      const _D = document.createElement("p");
      _D.textContent = _Rc.description || "説明はありません。";
      _C.append(_pR, _7, _D);
      _cD.append(_C);
    }
  }
  _YO.pane.append(_cD);
  setTabStatus(_YO, `Brave検索完了 / ${_p.results?.length || 0}件`);
  addToHistory(`Brave検索: ${_q1}`);
}
async function performSearch(_q1, _vM = true, _tw = null, _YO = getActiveTab()) {
  if (!_YO) {
    return;
  }
  const _xe = _q1.trim();
  if (!_xe) {
    return;
  }
  const _Dl = _tw || byId("searchEngine").value;
  if (_Dl === "brave") {
    const _yk = ++_YO.navigationToken;
    showTabLoading(_YO, "Braveで検索中...");
    try {
      const _zI = await fetch("/api/search?q=" + encodeURIComponent(_xe), {
        headers: {
          ["x-nova-shell"]: "1"
        }
      });
      const _p = await _zI.json();
      if (_yk !== _YO.navigationToken) {
        return;
      }
      if (_p.configured && _zI.ok) {
        renderBraveSearchResults(_YO, _xe, _p, _vM);
        return;
      }
      if (_p.configured && !_zI.ok) {
        throw new Error(_p.error || "Brave Search APIでエラーが発生しました。");
      }
      await loadUrlInTab(buildSearchUrl("brave", _xe), _vM, _YO);
      return;
    } catch (_s6) {
      showTabError(_YO, _s6.message || "検索に失敗しました。");
      return;
    }
  }
  await loadUrlInTab(buildSearchUrl(_Dl, _xe), _vM, _YO);
}
function navigateToHistoryEntry(_YO, _eb) {
  if (!_YO) {
    return;
  }
  if (!_eb) {
    renderWelcomePage(_YO);
    return;
  }
  if (_eb.kind === "brave-search") {
    performSearch(_eb.query, false, "brave", _YO);
  } else {
    loadUrlInTab(_eb.url, false, _YO);
  }
}
async function handleAddressInput(_HW, _vM = true, _YO = getActiveTab()) {
  if (!_YO) {
    return;
  }
  const _Q3 = String(_HW || "").trim();
  if (!_Q3) {
    return;
  }
  if (_Q3.toLowerCase() === "nova://settings") {
    openSettingsDrawer();
    return;
  }
  if (_Q3.startsWith("nova-search://brave")) {
    const _q1 = new URL(_Q3).searchParams.get("q") || "";
    await performSearch(_q1, _vM, "brave", _YO);
    return;
  }
  let _Vm;
  try {
    _Vm = normalizeHttpsUrl(_Q3);
  } catch (_s6) {
    showTabError(_YO, _s6.message);
    return;
  }
  if (_Vm) {
    await loadUrlInTab(_Vm, _vM, _YO);
    return;
  }
  if (/^http:\/\//i.test(_Q3)) {
    showTabError(_YO, "HTTPSのURLのみ利用できます。");
    return;
  }
  await performSearch(_Q3, _vM, null, _YO);
}
const DEFAULT_DRAWER_WIDTH = 380;
const MIN_DRAWER_WIDTH = 280;
let ignoreDocumentClicksUntil = 0;
function clampDrawerWidth(_hh) {
  const _wc = Math.max(MIN_DRAWER_WIDTH, Math.min(Math.floor(window.innerWidth * 0.94), 1200));
  return Math.max(MIN_DRAWER_WIDTH, Math.min(Math.round(_hh), _wc));
}
function applyDrawerWidth(_hh) {
  const _i = byId("settingsDrawer");
  if (!_i) {
    return;
  }
  const _F = clampDrawerWidth(_hh);
  _i.style.width = `${_F}px`;
  settings.drawerWidth = _F;
}
function openSettingsDrawer() {
  byId("historyPanel").classList.add("hidden");
  applyDrawerWidth(settings.drawerWidth || DEFAULT_DRAWER_WIDTH);
  byId("settingsDrawer").classList.remove("hidden");
  updateAdblockUi();
}
try {
  if (typeof BroadcastChannel === "function") {
    const _xA = new BroadcastChannel("nova-shell-telemetry");
    _xA.addEventListener("message", _yw => {
      if (_yw.data?.type === "nova:adblock-hit") {
        incrementAdblockHits();
      }
    });
  }
} catch {}
window.addEventListener("message", _yw => {
  if (_yw.origin !== location.origin) {
    return;
  }
  const _zp = appState.tabs.find(_YO => _YO.frame && _YO.frame.contentWindow === _yw.source);
  if (!_zp) {
    return;
  }
  const _p = _yw.data;
  if (!_p || typeof _p !== "object") {
    return;
  }
  if (_p.type === "nova:url-change" && typeof _p.url === "string") {
    handleTabUrlChange(_zp, _p.url, Boolean(_p.push));
  }
  if ((_p.type === "nova:url-change" || _p.type === "nova:title-change" || _p.type === "nova:meta") && typeof _p.title === "string" && _p.title.trim()) {
    if (_zp.index >= 0) {
      _zp.title = _p.title.trim().slice(0, 42) || _zp.title;
    }
  }
  if (_p.type === "nova:meta" && typeof _p.favicon === "string" && _p.favicon) {
    _zp.favicon = _p.favicon;
  }
  if (_p.type === "nova:navigate" && typeof _p.targetUrl === "string") {
    handleAddressInput(_p.targetUrl, true, _zp);
  }
  if (_p.type === "nova:open-tab" && typeof _p.targetUrl === "string") {
    createTab(true, _p.targetUrl);
  }
  if (_p.type === "nova:adblock-hit") {
    incrementAdblockHits();
    return;
  }
  renderTabs();
});
byId("addressForm").addEventListener("submit", _yw => {
  _yw.preventDefault();
  handleAddressInput(byId("address").value, true, getActiveTab());
});
byId("searchEngine").addEventListener("change", () => {
  settings.engine = byId("searchEngine").value;
  saveSettings();
});
function getBookmarkableUrl(_YO) {
  if (_YO?.url && /^https:\/\//i.test(_YO.url)) {
    return _YO.url;
  }
  const _RA = (byId("address")?.value || "").trim();
  if (!_RA) {
    return "";
  }
  try {
    const _zm = normalizeHttpsUrl(_RA);
    if (_zm && /^https:\/\//i.test(_zm)) {
      return _zm;
    } else {
      return "";
    }
  } catch {
    return "";
  }
}
function toggleCurrentPageBookmark(_t3 = false) {
  const _YO = getActiveTab();
  const _Wy = getBookmarkableUrl(_YO);
  if (!_Wy) {
    setTabStatus(_YO, "ブックマークするHTTPSページを開いてから押してください");
    return;
  }
  const _rf = bookmarks.some(_e => _e.url === _Wy);
  if (_rf && !_t3) {
    bookmarks = bookmarks.filter(_e => _e.url !== _Wy);
    setTabStatus(_YO, "ブックマークから削除しました");
  } else if (!_rf) {
    let _KH = _YO?.title || "";
    if (!_KH || _KH === "新しいタブ") {
      try {
        _KH = new URL(_Wy).hostname;
      } catch {
        _KH = _Wy;
      }
    }
    bookmarks.unshift({
      title: _KH.slice(0, 40),
      url: _Wy
    });
    bookmarks = bookmarks.slice(0, 80);
    settings.showBookmarksBar = true;
    saveSettings();
    setTabStatus(_YO, `ブックマークに追加しました: ${_KH.slice(0, 30)}`);
  } else {
    settings.showBookmarksBar = true;
    saveSettings();
    setTabStatus(_YO, "このページはすでにブックマーク済みです");
  }
  saveBookmarks();
  renderBookmarksBar();
  updateBookmarkButton();
}
byId("bookmarkBtn").addEventListener("click", _yw => {
  _yw.preventDefault();
  _yw.stopPropagation();
  toggleCurrentPageBookmark(false);
});
byId("addBookmarkBarBtn").addEventListener("click", _yw => {
  _yw.preventDefault();
  toggleCurrentPageBookmark(true);
});
byId("bookmarksToggle").addEventListener("click", () => {
  const _W = byId("bookmarksBar");
  const _zs = _W.classList.contains("hidden");
  settings.showBookmarksBar = _zs;
  saveSettings();
  _W.classList.toggle("hidden", !_zs);
  byId("bookmarksToggle").classList.toggle("active-tool", _zs);
});
byId("tabs").addEventListener("dragover", _yw => {
  if (draggedTabId === null) {
    return;
  }
  _yw.preventDefault();
  if (_yw.dataTransfer) {
    _yw.dataTransfer.dropEffect = "move";
  }
});
byId("tabs").addEventListener("drop", _yw => {
  if (draggedTabId === null) {
    return;
  }
  _yw.preventDefault();
  const _D3 = draggedTabId;
  draggedTabId = null;
  clearTabDragStyles();
  moveTab(_D3, appState.tabs.length);
});
byId("newTab").addEventListener("click", () => createTab(true));
byId("tabbar").addEventListener("dblclick", _yw => {
  if (_yw.target === byId("tabbar") || _yw.target === byId("tabs")) {
    createTab(true);
  }
});
byId("back").addEventListener("click", () => {
  const _YO = getActiveTab();
  if (_YO && _YO.index > 0) {
    _YO.index -= 1;
    navigateToHistoryEntry(_YO, _YO.history[_YO.index]);
    renderTabs();
  }
});
byId("forward").addEventListener("click", () => {
  const _YO = getActiveTab();
  if (_YO && _YO.index < _YO.history.length - 1) {
    _YO.index += 1;
    navigateToHistoryEntry(_YO, _YO.history[_YO.index]);
    renderTabs();
  }
});
byId("reload").addEventListener("click", () => {
  const _YO = getActiveTab();
  if (_YO && _YO.index >= 0) {
    navigateToHistoryEntry(_YO, _YO.history[_YO.index]);
  }
});
byId("historyToggle").addEventListener("click", _yw => {
  _yw.stopPropagation();
  byId("settingsDrawer").classList.add("hidden");
  byId("historyPanel").classList.toggle("hidden");
});
byId("reopenClosedBtn").addEventListener("click", () => {
  byId("historyPanel").classList.add("hidden");
  reopenClosedTab();
});
byId("clearHistory").addEventListener("click", () => {
  browsingHistory = [];
  try {
    localStorage.removeItem("nova-history");
  } catch {}
  renderHistoryList();
});
byId("settingsToggle").addEventListener("click", _yw => {
  _yw.stopPropagation();
  const settingsDrawer = byId("settingsDrawer");
  if (settingsDrawer.classList.contains("hidden")) {
    openSettingsDrawer();
  } else {
    settingsDrawer.classList.add("hidden");
  }
});
byId("closeSettings").addEventListener("click", () => byId("settingsDrawer").classList.add("hidden"));
(() => {
  const settingsResizeHandle = byId("settingsResizeHandle");
  const settingsDrawer = byId("settingsDrawer");
  if (!settingsResizeHandle || !settingsDrawer) {
    return;
  }
  let activeResizePointerId = null;
  const finishDrawerResize = () => {
    if (activeResizePointerId === null) {
      return;
    }
    activeResizePointerId = null;
    settingsResizeHandle.classList.remove("dragging");
    document.body.classList.remove("nova-resizing");
    ignoreDocumentClicksUntil = Date.now() + 250;
    saveSettings();
  };
  settingsResizeHandle.addEventListener("pointerdown", _yw => {
    if (_yw.button !== 0 && _yw.pointerType === "mouse") {
      return;
    }
    _yw.preventDefault();
    _yw.stopPropagation();
    activeResizePointerId = _yw.pointerId;
    settingsResizeHandle.classList.add("dragging");
    document.body.classList.add("nova-resizing");
    try {
      settingsResizeHandle.setPointerCapture(_yw.pointerId);
    } catch {}
  });
  settingsResizeHandle.addEventListener("pointermove", _yw => {
    if (activeResizePointerId !== _yw.pointerId) {
      return;
    }
    _yw.preventDefault();
    applyDrawerWidth(window.innerWidth - _yw.clientX);
  });
  settingsResizeHandle.addEventListener("pointerup", _yw => {
    if (activeResizePointerId !== _yw.pointerId) {
      return;
    }
    try {
      settingsResizeHandle.releasePointerCapture(_yw.pointerId);
    } catch {}
    finishDrawerResize();
  });
  settingsResizeHandle.addEventListener("pointercancel", () => finishDrawerResize());
  settingsResizeHandle.addEventListener("dblclick", _yw => {
    _yw.preventDefault();
    _yw.stopPropagation();
    applyDrawerWidth(DEFAULT_DRAWER_WIDTH);
    saveSettings();
  });
  window.addEventListener("resize", () => {
    if (!settingsDrawer.classList.contains("hidden")) {
      applyDrawerWidth(settings.drawerWidth || DEFAULT_DRAWER_WIDTH);
    }
  });
})();
byId("uaSelect").addEventListener("change", () => {
  settings.ua = byId("uaSelect").value;
  saveSettings();
  syncPreferenceCookies();
  const _YO = getActiveTab();
  if (_YO && _YO.index >= 0) {
    navigateToHistoryEntry(_YO, _YO.history[_YO.index]);
  }
});
byId("jsToggle").addEventListener("change", async () => {
  settings.jsEnabled = byId("jsToggle").checked;
  saveSettings();
  if (settings.jsEnabled) {
    await registerServiceWorker();
  }
  const _YO = getActiveTab();
  if (_YO && _YO.index >= 0) {
    navigateToHistoryEntry(_YO, _YO.history[_YO.index]);
  }
});
byId("swLargeJsToggle").addEventListener("change", () => {
  settings.swLargeScriptRewrite = byId("swLargeJsToggle").checked;
  saveSettings();
  postMessageToServiceWorker({
    type: "nova:sw-config",
    swLargeScriptRewrite: settings.swLargeScriptRewrite
  });
  const _YO = getActiveTab();
  if (_YO && _YO.index >= 0) {
    navigateToHistoryEntry(_YO, _YO.history[_YO.index]);
  }
});
byId("adblockBadge").addEventListener("click", _yw => {
  _yw.stopPropagation();
  const settingsDrawer = byId("settingsDrawer");
  if (settingsDrawer.classList.contains("hidden")) {
    openSettingsDrawer();
  } else {
    settingsDrawer.classList.add("hidden");
  }
});
byId("adblockToggle").addEventListener("change", () => {
  settings.adblockEnabled = byId("adblockToggle").checked;
  saveSettings();
  syncPreferenceCookies();
  updateAdblockUi();
  const _YO = getActiveTab();
  if (_YO && _YO.index >= 0) {
    navigateToHistoryEntry(_YO, _YO.history[_YO.index]);
  }
});
byId("adblockModeSelect").addEventListener("change", () => {
  settings.adblockMode = byId("adblockModeSelect").value;
  saveSettings();
  syncPreferenceCookies();
  updateAdblockUi();
  const _YO = getActiveTab();
  if (_YO && _YO.index >= 0) {
    navigateToHistoryEntry(_YO, _YO.history[_YO.index]);
  }
});
byId("toggleSiteAdblockBtn").addEventListener("click", () => {
  const _YO = getActiveTab();
  if (!_YO?.url || !/^https:\/\//i.test(_YO.url)) {
    return;
  }
  const _Ld = new URL(_YO.url).hostname.toLowerCase().replace(/\.$/, "");
  if (isAdblockAllowlisted(_Ld)) {
    settings.adblockAllowlist = settings.adblockAllowlist.filter(_eb => _Ld !== _eb && !_Ld.endsWith(`.${_eb}`));
  } else {
    settings.adblockAllowlist.push(_Ld);
  }
  saveSettings();
  syncPreferenceCookies();
  updateAdblockUi();
  loadUrlInTab(_YO.url, false, _YO);
});
byId("cosmeticToggle").addEventListener("change", () => {
  settings.cosmetic = byId("cosmeticToggle").checked;
  saveSettings();
  syncPreferenceCookies();
  const _YO = getActiveTab();
  if (_YO && _YO.index >= 0) {
    navigateToHistoryEntry(_YO, _YO.history[_YO.index]);
  }
});
byId("clearSiteData").addEventListener("click", async () => {
  const _YO = getActiveTab();
  const _pF = await clearSiteData();
  setTabStatus(_YO, `サイトデータとキャッシュを消去しました`);
});
byId("fullscreen").addEventListener("click", async () => {
  try {
    if (!document.fullscreenElement) {
      await byId("viewport").requestFullscreen();
    } else {
      await document.exitFullscreen();
    }
  } catch {
    setTabStatus(getActiveTab(), "全画面表示を開始できませんでした");
  }
});
document.addEventListener("click", _yw => {
  if (Date.now() < ignoreDocumentClicksUntil) {
    return;
  }
  const _Yi = byId("historyPanel");
  if (_Yi && !_Yi.classList.contains("hidden") && !_Yi.contains(_yw.target) && _yw.target !== byId("historyToggle")) {
    _Yi.classList.add("hidden");
  }
  const settingsDrawer = byId("settingsDrawer");
  if (settingsDrawer && !settingsDrawer.classList.contains("hidden") && !settingsDrawer.contains(_yw.target) && _yw.target !== byId("settingsToggle") && !byId("adblockBadge").contains(_yw.target)) {
    settingsDrawer.classList.add("hidden");
  }
});
window.addEventListener("keydown", _yw => {
  if (!_yw.altKey || _yw.ctrlKey || _yw.metaKey) {
    return;
  }
  const _xC = _yw.key.toLowerCase();
  if (_xC === "t" && _yw.shiftKey) {
    _yw.preventDefault();
    reopenClosedTab();
  } else if (_xC === "t") {
    _yw.preventDefault();
    createTab(true);
  } else if (_xC === "w") {
    _yw.preventDefault();
    const _YO = getActiveTab();
    if (_YO) {
      closeTab(_YO.id);
    }
  } else if (_xC === "l") {
    _yw.preventDefault();
    byId("address").focus();
    byId("address").select();
  } else if (_xC === "d") {
    _yw.preventDefault();
    toggleCurrentPageBookmark(false);
  } else if (_xC === "r") {
    _yw.preventDefault();
    const _YO = getActiveTab();
    if (_YO && _YO.index >= 0) {
      navigateToHistoryEntry(_YO, _YO.history[_YO.index]);
    }
  } else if (/^[1-9]$/.test(_xC)) {
    const _Tx = Number(_xC) - 1;
    if (appState.tabs[_Tx]) {
      _yw.preventDefault();
      activateTab(appState.tabs[_Tx].id);
    }
  }
});
byId("searchEngine").value = settings.engine;
byId("uaSelect").value = settings.ua;
byId("jsToggle").checked = settings.jsEnabled;
byId("swLargeJsToggle").checked = settings.swLargeScriptRewrite;
byId("adblockToggle").checked = settings.adblockEnabled;
byId("adblockModeSelect").value = settings.adblockMode;
updateAdblockUi();
byId("cosmeticToggle").checked = settings.cosmetic;
syncPreferenceCookies();
byId("viewport").replaceChildren();
if (bookmarks.length > 0 && !localStorage.getItem("nova-prefs-v52")) {
  settings.showBookmarksBar = true;
}
renderHistoryList();
renderBookmarksBar();
applyDrawerWidth(settings.drawerWidth || DEFAULT_DRAWER_WIDTH);
createTab(true);
registerServiceWorker();

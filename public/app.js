// Deobfuscated from mangandade-hub/Nova-Proxy (public/app.js).
// Original copyright: 満俺電池. License: Custom Non-Commercial Copyleft License (see LICENSE).
// String-array/XOR decoding reversed; behavior unchanged.
window.__NOVA_SHELL__ = true;
const _8 = _mB => document.getElementById(_mB);
const _a = "/p/js/https/";
const _L = "/p/https/";
const _s7 = {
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
      _s7.engine = _jZ.engine;
    }
    if (["auto", "win-chrome", "mac-safari", "android", "iphone"].includes(_jZ.ua)) {
      _s7.ua = _jZ.ua;
    }
    if (typeof _jZ.jsEnabled === "boolean") {
      _s7.jsEnabled = _jZ.jsEnabled;
    }
    if (typeof _jZ.swLargeScriptRewrite === "boolean") {
      _s7.swLargeScriptRewrite = _jZ.swLargeScriptRewrite;
    }
    if (typeof _jZ.adblockEnabled === "boolean") {
      _s7.adblockEnabled = _jZ.adblockEnabled;
    }
    if (["standard", "strict"].includes(_jZ.adblockMode)) {
      _s7.adblockMode = _jZ.adblockMode;
    }
    if (Array.isArray(_jZ.adblockAllowlist)) {
      _s7.adblockAllowlist = [...new Set(_jZ.adblockAllowlist.filter(_Xh => typeof _Xh === "string" && _Xh.includes(".")).map(_Xh => _Xh.toLowerCase()))].slice(0, 80);
    }
    if (typeof _jZ.cosmetic === "boolean") {
      _s7.cosmetic = _jZ.cosmetic;
    }
    if (typeof _jZ.showBookmarksBar === "boolean") {
      _s7.showBookmarksBar = _jZ.showBookmarksBar;
    }
    if (typeof _jZ.drawerWidth === "number" && Number.isFinite(_jZ.drawerWidth)) {
      _s7.drawerWidth = _jZ.drawerWidth;
    }
  }
} catch {}
function _y7() {
  try {
    localStorage.setItem("nova-prefs-v52", JSON.stringify(_s7));
  } catch {}
}
function _z4(_NY, _Q3) {
  try {
    const _T8 = location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `${_NY}=${encodeURIComponent(_Q3)}; Path=/; SameSite=Lax; Max-Age=31536000${_T8}`;
  } catch {}
}
function _oY() {
  {
    _z4("__nova_ua", _s7.ua);
    _z4("__nova_adblock", _s7.adblockEnabled ? "1" : "0");
    _z4("__nova_ab_mode", _s7.adblockMode);
    _z4("__nova_ab_allow", _s7.adblockAllowlist.join(","));
    _z4("__nova_cosmetic", _s7.cosmetic ? "1" : "0");
  }
}
const _xY = {
  tabs: [],
  closedTabs: [],
  active: null,
  nextId: 1,
  swReady: false,
  adblockHits: 0
};
function _Uw(_Ld) {
  const _Xh = String(_Ld || "").toLowerCase().replace(/\.$/, "");
  if (!_Xh) {
    return false;
  }
  return _s7.adblockAllowlist.some(_eb => _Xh === _eb || _Xh.endsWith(`.${_eb}`));
}
function _gh() {
  const _YO = _j();
  let _J = "";
  try {
    if (_YO?.url && /^https:\/\//i.test(_YO.url)) {
      _J = new URL(_YO.url).hostname.toLowerCase().replace(/\.$/, "");
    }
  } catch {
    _J = "";
  }
  const _iR = !_s7.adblockEnabled || _J && _Uw(_J);
  const _Y = _8("adblockBadge");
  if (_Y) {
    _Y.classList.toggle("paused", Boolean(_iR));
  }
  const _r = _8("toggleSiteAdblockBtn");
  if (_r) {
    if (!_J) {
      _r.textContent = "⏸ このサイトで広告ブロックを一時停止";
      _r.disabled = true;
    } else if (_Uw(_J)) {
      _r.textContent = `▶ ${_J} で広告ブロックを再開`;
      _r.disabled = false;
    } else {
      _r.textContent = `⏸ ${_J} で広告ブロックを一時停止`;
      _r.disabled = false;
    }
  }
  const _SJ = _8("adblockAllowList");
  if (_SJ) {
    _SJ.replaceChildren();
    for (const _Ld of _s7.adblockAllowlist) {
      const _M = document.createElement("span");
      _M.className = "ab-chip";
      _M.textContent = _Ld;
      const _yD = document.createElement("button");
      _yD.type = "button";
      _yD.textContent = "×";
      _yD.title = "一時停止を解除";
      _yD.addEventListener("click", () => {
        {
          _s7.adblockAllowlist = _s7.adblockAllowlist.filter(_Xh => _Xh !== _Ld);
          _y7();
          _oY();
          _gh();
        }
        const _cT = _j();
        if (_cT && _cT.index >= 0) {
          _FE(_cT, _cT.history[_cT.index]);
        }
      });
      _M.append(_yD);
      _SJ.append(_M);
    }
  }
}
function _nJ() {
  _xY.adblockHits += 1;
  const _R = _8("adblockCount");
  if (_R) {
    _R.textContent = String(_xY.adblockHits);
  }
}
let _cE = [];
try {
  const _tZ = JSON.parse(localStorage.getItem("nova-history") || "[]");
  if (Array.isArray(_tZ)) {
    _cE = _tZ.filter(_ft => typeof _ft === "string").slice(0, 120);
  }
} catch {
  _cE = [];
}
let _cK = [];
try {
  const _tZ = JSON.parse(localStorage.getItem("nova-bookmarks") || "[]");
  if (Array.isArray(_tZ)) {
    _cK = _tZ.filter(_e => _e && typeof _e.url === "string" && typeof _e.title === "string").slice(0, 80);
  }
} catch {
  _cK = [];
}
function _FD() {
  try {
    localStorage.setItem("nova-bookmarks", JSON.stringify(_cK));
  } catch {}
}
function _j() {
  return _xY.tabs.find(_YO => _YO.id === _xY.active) || null;
}
const _k = "abcdefghijklmnopqrstuvwxyz234567";
function _g(_I2) {
  let _5 = 0;
  let _Q3 = 0;
  let _Hh = "";
  for (let _GB = 0; _GB < _I2.length; _GB++) {
    _Q3 = _Q3 << 8 | _I2.charCodeAt(_GB) & 255;
    _5 += 8;
    while (_5 >= 5) {
      _Hh += _k[_Q3 >>> _5 - 5 & 31];
      _5 -= 5;
      _Q3 = _5 === 0 ? 0 : _Q3 & (1 << _5) - 1;
    }
  }
  if (_5 > 0) {
    _Hh += _k[_Q3 << 5 - _5 & 31];
  }
  return _Hh;
}
function _1(_I) {
  let _5 = 0;
  let _Q3 = 0;
  let _Hh = "";
  const _RF = String(_I || "").toLowerCase();
  for (let _GB = 0; _GB < _RF.length; _GB++) {
    const _Tx = _k.indexOf(_RF[_GB]);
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
function _6(_Ld) {
  const _zm = String(_Ld || "").toLowerCase().replace(/\.$/, "");
  return "h0" + _g(_zm);
}
function _9(_yk) {
  if (typeof _yk !== "string" || !_yk) {
    return null;
  }
  const _ET = _yk.trim();
  if (!_ET) {
    return null;
  }
  {
    if (/^h0[a-z2-7]+$/i.test(_ET)) {
      const _Q = _1(_ET.slice(2));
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
  }
  return null;
}
function _Tz(_BV, _eW = _s7.jsEnabled) {
  const _tZ = new URL(_BV);
  const _qW = _6(_tZ.hostname);
  const _tx = _tZ.pathname || "/";
  const _JQ = _eW ? _a : _L;
  return `${_JQ}${_qW}${_tx}${_tZ.search}${_tZ.hash}`;
}
function _bc(_lY) {
  try {
    const _tZ = new URL(_lY, location.origin);
    if (_tZ.origin !== location.origin) {
      return null;
    }
    for (const _JQ of [_a, _L]) {
      if (_tZ.pathname.startsWith(_JQ)) {
        const _x8 = _tZ.pathname.slice(_JQ.length);
        const _WX = _x8.indexOf("/");
        const _w5 = _WX === -1 ? _x8 : _x8.slice(0, _WX);
        const _Ld = _9(_w5);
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
function _fy(_YO, _Ni) {
  if (!_YO) {
    return;
  }
  _YO.statusMessage = _Ni;
  if (_YO.id === _xY.active) {
    _8("message").textContent = _Ni;
  }
}
function _WJ(_YO, _Id) {
  if (!_YO) {
    return;
  }
  _YO.url = _Id;
  if (_YO.id === _xY.active) {
    _8("address").value = _Id;
    _eY();
    _gh();
  }
}
function _eY() {
  const _YO = _j();
  const _r = _8("bookmarkBtn");
  if (!_r) {
    return;
  }
  const _za = Boolean(_YO?.url && _cK.some(_e => _e.url === _YO.url));
  {
    _r.classList.toggle("starred", _za);
    _r.textContent = _za ? "★" : "☆";
    _r.title = _za ? "ブックマークから削除" : "このページをブックマーク";
  }
}
function _s2() {
  const _W = _8("bookmarksBar");
  const _SJ = _8("bookmarksList");
  const _Sl = _8("bookmarksToggle");
  if (!_W || !_SJ) {
    return;
  }
  const _pB = _s7.showBookmarksBar;
  _W.classList.toggle("hidden", !_pB);
  if (_Sl) {
    _Sl.classList.toggle("active-tool", _pB);
  }
  _SJ.replaceChildren();
  if (_cK.length === 0) {
    const _K = document.createElement("span");
    _K.className = "bm-empty";
    _K.textContent = "左の「＋ 追加」またはアドレスバーの ☆ で現在のページを登録できます";
    _SJ.append(_K);
    return;
  }
  for (const _m of _cK) {
    const _ft = document.createElement("div");
    _ft.className = "bm-item";
    _ft.title = _m.url;
    const _FS = document.createElement("span");
    _FS.className = "bm-label";
    _FS.textContent = _m.title;
    _ft.addEventListener("click", () => _qz(_m.url, true, _j()));
    const _4 = document.createElement("button");
    _4.type = "button";
    _4.className = "bm-del";
    _4.textContent = "×";
    _4.title = "削除";
    _4.addEventListener("click", _Z => {
      {
        _Z.stopPropagation();
        _cK = _cK.filter(_e => _e.url !== _m.url);
        _FD();
        _s2();
        _eY();
      }
    });
    _ft.append(_FS, _4);
    _SJ.append(_ft);
  }
}
function _f(_B = true, _b5 = "") {
  const _mB = _xY.nextId++;
  const _V1 = document.createElement("div");
  {
    _V1.className = "tab-pane hidden";
    _V1.dataset.tabId = String(_mB);
    _8("viewport").append(_V1);
  }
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
  {
    _xY.tabs.push(_YO);
    if (_b5) {
      if (_B) {
        _h(_mB);
      } else {
        _Ri();
      }
      _qz(_b5, true, _YO);
    } else {
      _Bd(_YO);
      if (_B) {
        _h(_mB);
      } else {
        _Ri();
      }
    }
    if (_B) {
      const _L2 = _8("tabs");
      if (_L2) {
        _L2.scrollLeft = _L2.scrollWidth;
      }
    }
  }
  return _YO;
}
function _h(_pM) {
  const _KE = _xY.tabs.find(_YO => _YO.id === _pM);
  if (!_KE) {
    return;
  }
  _xY.active = _pM;
  for (const _YO of _xY.tabs) {
    _YO.pane.classList.toggle("hidden", _YO.id !== _pM);
  }
  {
    _8("address").value = _KE.url || "";
    _8("message").textContent = _KE.statusMessage || "待機中";
    _eY();
    _gh();
    _Ri();
  }
}
function _n(_pM) {
  const _Tx = _xY.tabs.findIndex(_YO => _YO.id === _pM);
  if (_Tx === -1) {
    return;
  }
  const [_hi] = _xY.tabs.splice(_Tx, 1);
  {
    if (_hi.url) {
      _xY.closedTabs.unshift({
        url: _hi.url,
        title: _hi.title
      });
      _xY.closedTabs = _xY.closedTabs.slice(0, 20);
    }
    _hi.navigationToken += 1;
    _hi.frame = null;
    _hi.pane.remove();
    if (_xY.tabs.length === 0) {
      _f(true);
      return;
    }
    if (_xY.active === _pM) {
      const _Ji = _xY.tabs[Math.min(_Tx, _xY.tabs.length - 1)];
      _h(_Ji.id);
    } else {
      _Ri();
    }
  }
}
function _WW() {
  const _Ok = _xY.closedTabs.shift();
  if (!_Ok || !_Ok.url) {
    _fy(_j(), "復元できる閉じたタブがありません");
    return;
  }
  _f(true, _Ok.url);
}
function _OK(_FS, _sH) {
  _xY.swReady = Boolean(_sH);
  const _Y = _8("swStatus");
  if (!_Y) {
    return;
  }
  _Y.textContent = _FS;
  _Y.classList.toggle("pill-active", _xY.swReady);
}
function _o8(_EZ) {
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
async function _J8() {
  if (!("serviceWorker" in navigator)) {
    _OK("未対応", false);
    return false;
  }
  try {
    const _Lo = await navigator.serviceWorker.register("/sw.js", {
      scope: "/p/js/",
      updateViaCache: "none"
    });
    const _Gv = _Lo.installing || _Lo.waiting;
    if (_Lo.active && !_Gv) {
      _OK("稼働中", true);
      _Lo.active.postMessage({
        type: "nova:sw-config",
        swLargeScriptRewrite: _s7.swLargeScriptRewrite
      });
      return true;
    }
    const _YB = _Gv;
    if (!_YB) {
      _OK("待機", false);
      return false;
    }
    _OK("起動中...", false);
    await new Promise(_mw => {
      const _BE = () => {
        if (_YB.state === "activated" || _YB.state === "redundant") {
          _YB.removeEventListener("statechange", _BE);
          _mw();
        }
      };
      {
        _YB.addEventListener("statechange", _BE);
        _BE();
        setTimeout(_mw, 4000);
      }
    });
    const _c = Boolean(_Lo.active);
    _OK(_c ? "稼働中" : "待機", _c);
    if (_Lo.active) {
      _Lo.active.postMessage({
        type: "nova:sw-config",
        swLargeScriptRewrite: _s7.swLargeScriptRewrite
      });
    }
    return _c;
  } catch (_s6) {
    _OK("登録失敗", false);
    return false;
  }
}
async function _w() {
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
  _o8({
    type: "nova:sw-clear-cache"
  });
  let _E = 0;
  try {
    const _Ma = await fetch("/p/__clear_cookies", {
      method: "POST",
      credentials: "same-origin",
      headers: {
        "x-nova-shell": "1"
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
let _X = null;
function _o() {
  document.querySelectorAll("#tabs .tab").forEach(_d => {
    _d.classList.remove("dragging", "drag-over-left", "drag-over-right");
  });
}
function _kS(_D3, _cN) {
  const _Mg = _xY.tabs.findIndex(_cT => _cT.id === _D3);
  if (_Mg === -1) {
    return;
  }
  let _Rb = Math.max(0, Math.min(_cN, _xY.tabs.length));
  if (_Mg === _Rb || _Mg + 1 === _Rb) {
    return;
  }
  const [_oL] = _xY.tabs.splice(_Mg, 1);
  if (_Mg < _Rb) {
    _Rb -= 1;
  }
  _xY.tabs.splice(_Rb, 0, _oL);
  _Ri();
}
function _Ri() {
  const _A5 = _8("tabs");
  _A5.replaceChildren();
  _xY.tabs.forEach((_YO, _xy) => {
    const _V6 = document.createElement("div");
    {
      _V6.className = "tab" + (_YO.id === _xY.active ? " active" : "");
      _V6.draggable = true;
      _V6.dataset.tabId = String(_YO.id);
      _V6.addEventListener("auxclick", _yw => {
        if (_yw.button === 1) {
          _yw.preventDefault();
          _n(_YO.id);
        }
      });
      _V6.addEventListener("dragstart", _yw => {
        _X = _YO.id;
        _V6.classList.add("dragging");
        if (_yw.dataTransfer) {
          _yw.dataTransfer.effectAllowed = "move";
          _yw.dataTransfer.setData("text/plain", String(_YO.id));
        }
      });
      _V6.addEventListener("dragover", _yw => {
        if (_X === null || _X === _YO.id) {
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
    }
    {
      _V6.addEventListener("dragleave", () => {
        _V6.classList.remove("drag-over-left", "drag-over-right");
      });
      _V6.addEventListener("drop", _yw => {
        _yw.preventDefault();
        _yw.stopPropagation();
        const _D3 = _X !== null ? _X : Number(_yw.dataTransfer?.getData("text/plain"));
        if (!Number.isFinite(_D3)) {
          return;
        }
        const _AB = _V6.getBoundingClientRect();
        const _wO = _yw.clientX >= _AB.left + _AB.width / 2;
        const _YC = _wO ? _xy + 1 : _xy;
        _X = null;
        _o();
        _kS(_D3, _YC);
      });
      _V6.addEventListener("dragend", () => {
        _X = null;
        _o();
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
    }
    const _G6 = document.createElement("button");
    {
      _G6.type = "button";
      _G6.className = "tab-title";
      _G6.textContent = _YO.title;
      _G6.title = _YO.url || "新しいタブ";
      _G6.addEventListener("click", () => {
        if (_YO.id !== _xY.active) {
          _h(_YO.id);
        }
      });
    }
    const _A = document.createElement("button");
    {
      _A.type = "button";
      _A.className = "tab-close";
      _A.draggable = false;
      _A.textContent = "×";
      _A.title = "タブを閉じる";
      _A.setAttribute("aria-label", `${_YO.title} を閉じる`);
    }
    {
      _A.addEventListener("mousedown", _yw => _yw.stopPropagation());
      _A.addEventListener("click", _yw => {
        _yw.stopPropagation();
        _n(_YO.id);
      });
      _V6.append(_G6, _A);
      _A5.append(_V6);
    }
  });
}
function _I5() {
  const _SJ = _8("historyList");
  _SJ.replaceChildren();
  if (_cE.length === 0) {
    const _K = document.createElement("p");
    _K.className = "sec-note";
    _K.textContent = "履歴はまだありません。";
    _SJ.append(_K);
    return;
  }
  for (const _ft of _cE.slice(0, 50)) {
    const _y = document.createElement("button");
    _y.className = "history-item";
    _y.textContent = _ft;
    _y.addEventListener("click", () => {
      {
        _8("address").value = _ft;
        _8("historyPanel").classList.add("hidden");
        _qz(_ft, true, _j());
      }
    });
    _SJ.append(_y);
  }
}
function _Ye(_Vm) {
  {
    _cE = [_Vm, ..._cE.filter(_ft => _ft !== _Vm)].slice(0, 120);
    try {
      localStorage.setItem("nova-history", JSON.stringify(_cE));
    } catch {}
    _I5();
  }
}
function _t(_YO, _eb, _KH, _T) {
  {
    _YO.history = _YO.history.slice(0, _YO.index + 1);
    _YO.history.push(_eb);
    _YO.index = _YO.history.length - 1;
    _YO.title = _KH;
    _WJ(_YO, _T);
    _Ri();
  }
}
function _YJ(_YO, _3, _oK) {
  if (!_YO || !_3) {
    return;
  }
  _WJ(_YO, _3);
  const _N = _YO.index >= 0 ? _YO.history[_YO.index] : null;
  const _u = _N?.kind === "page" ? _N.url : "";
  if (_oK && _3 !== _u) {
    let _CK = _3;
    try {
      _CK = new URL(_3).hostname;
    } catch {}
    _t(_YO, {
      kind: "page",
      url: _3
    }, _CK, _3);
    _Ye(_3);
  } else if (_N && _N.kind === "page" && _3 !== _u) {
    _N.url = _3;
    _Ri();
    _Ye(_3);
  }
}
function _rO(_Q3) {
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
function _yb(_Dl, _q1) {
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
function _q(_nA = "ページを取得しています...") {
  const _b4 = document.createElement("div");
  _b4.className = "loading-state";
  _b4.textContent = _nA;
  return _b4;
}
function _tq(_YO, _Ni) {
  {
    _YO.loading = true;
    _Ri();
    _fy(_YO, _Ni);
    _YO.frame = null;
    _YO.pane.replaceChildren(_q());
  }
}
function _Bd(_YO = _j()) {
  if (!_YO) {
    return;
  }
  {
    _YO.navigationToken += 1;
    _YO.frame = null;
    _YO.loading = false;
    _YO.favicon = "";
    _WJ(_YO, "");
    _fy(_YO, "待機中");
  }
  {
    _Ri();
    _YO.pane.innerHTML = `<div class="welcome"><div class="globe">◎</div><h2>NOVA Proxy v2.0.3</h2><p>URL または検索ワードを上のバーに入力してください。</p><div class="notice"><b>NOVA Proxy v2.0.3</b><ul><li>URL入力・Web検索に対応したブラウザ型Webプロキシです</li><li>広告ブロック機能（右上の 🛡 から切替・サイト別一時停止が可能）</li><li>タブ管理・ブックマーク（🔖）・閲覧履歴・設定パネル（⚙）を搭載</li></ul></div><div class="quick-list"><button class="quick" data-url="https://ja.wikipedia.org/wiki/">Wikipedia</button><button class="quick" data-url="https://developer.mozilla.org/ja/">MDN Web Docs</button><button class="quick" data-url="https://www.youtube.com/">YouTube</button><button class="quick" data-url="https://example.com">example.com</button></div></div>`;
    _YO.pane.querySelectorAll("[data-url]").forEach(_y => {
      _y.addEventListener("click", () => _qz(_y.dataset.url, true, _YO));
    });
  }
}
function _Zn(_YO, _Ni, _Iu = false) {
  if (!_YO) {
    return;
  }
  {
    _YO.frame = null;
    _YO.loading = false;
    _Ri();
  }
  const _V6 = document.createElement("div");
  _V6.className = "error-wrap";
  const _s6 = document.createElement("div");
  {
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
      _vF.addEventListener("click", () => _VV(_YO.url, false, _YO));
      _O.append(_vF);
      if (_s7.jsEnabled) {
        const _x6 = document.createElement("button");
        _x6.type = "button";
        _x6.className = "error-btn secondary";
        _x6.textContent = "🛡 このタブをJS OFF（安全モード）で開く";
        _x6.addEventListener("click", () => {
          _s7.jsEnabled = false;
          _y7();
          if (_8("jsToggle")) {
            _8("jsToggle").checked = false;
          }
          _VV(_YO.url, false, _YO);
        });
        _O.append(_x6);
      }
      _V6.append(_O);
    }
    _YO.pane.replaceChildren(_V6);
    _fy(_YO, "エラー");
  }
}
function _0(_YO, _SB, _Xx) {
  _YO.loading = false;
  try {
    const _l = _SB.contentDocument;
    if (!_l) {
      _Zn(_YO, "このページは相手サイトの制限またはリダイレクトにより表示できませんでした。");
      return;
    }
    const _s6 = _l.querySelector("[data-nova-error]");
    if (_s6) {
      const _z = _s6.innerText || _s6.textContent || "ページの取得に失敗しました。";
      _Zn(_YO, _z.trim());
      return;
    }
    const _3 = _bc(_SB.contentWindow.location.href);
    const _P = (() => {
      try {
        return _3 ? new URL(_3).hostname.toLowerCase() : "";
      } catch {
        return "";
      }
    })();
    if (_3) {
      _YJ(_YO, _3, _Xx);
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
        const _KE = _bc(_iT);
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
        _f(!_yw.ctrlKey && !_yw.metaKey, _id.target);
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
        _qz(_id.target, true, _YO);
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
      {
        _yw.preventDefault();
        _yw.stopPropagation();
        _qz(_id.target, true, _YO);
      }
    }, false);
    _l.addEventListener("submit", _yw => {
      if (!_yw.defaultPrevented) {
        _fy(_YO, "フォーム送信中...");
      }
    }, false);
    const _cW = _s7.ua === "auto" ? "" : ` / UA:${_s7.ua}`;
    _fy(_YO, `表示中（v2.0.3${_cW}）`);
    if (_l.title && _YO.index >= 0) {
      _YO.title = _l.title.slice(0, 42) || _YO.title;
    }
    _Ri();
  } catch (_s6) {
    _Zn(_YO, "ページの表示確認に失敗しました。");
  }
}
async function _VV(_Vm, _vM = true, _YO = _j()) {
  if (!_YO) {
    return;
  }
  let _KE;
  try {
    _KE = _rO(_Vm);
    if (!_KE) {
      throw new Error("URLを入力してください。");
    }
    const _tZ = new URL(_KE);
    if (_tZ.protocol !== "https:") {
      throw new Error("HTTPSのURLのみ利用できます。");
    }
  } catch (_s6) {
    _Zn(_YO, _s6.message);
    return;
  }
  const _yk = ++_YO.navigationToken;
  try {
    sessionStorage.removeItem("__nova_reload_guard");
    sessionStorage.removeItem("__nova_nav_bounces");
  } catch {}
  const _eW = _s7.jsEnabled;
  const _Ld = new URL(_KE).hostname.toLowerCase().replace(/\.$/, "");
  _YO.loading = true;
  _YO.favicon = `${_eW ? _a : _L}${_6(_Ld)}/favicon.ico`;
  if (_vM) {
    _t(_YO, {
      kind: "page",
      url: _KE
    }, _Ld, _KE);
  } else {
    _WJ(_YO, _KE);
    _Ri();
  }
  if (_eW) {
    _fy(_YO, "準備中...");
    await _J8();
    if (_yk !== _YO.navigationToken) {
      return;
    }
  }
  _fy(_YO, "接続中...");
  const _NV = _q();
  _NV.classList.add("loading-overlay");
  const _SB = document.createElement("iframe");
  {
    _SB.className = "page-frame";
    _SB.title = "NOVA Proxy page";
    _SB.setAttribute("sandbox", _eW ? "allow-same-origin allow-scripts allow-forms allow-modals allow-downloads allow-presentation" : "allow-same-origin allow-forms allow-downloads");
    _SB.setAttribute("allow", "fullscreen; autoplay; encrypted-media; picture-in-picture; clipboard-read; clipboard-write");
    _SB.setAttribute("allowfullscreen", "");
    _SB.setAttribute("referrerpolicy", "same-origin");
  }
  let _Il = false;
  const _AW = setTimeout(() => {
    if (_yk !== _YO.navigationToken || !_SB.isConnected) {
      return;
    }
    if (_YO.statusMessage === "接続中...") {
      _Zn(_YO, "ページの読み込みがタイムアウトしました。");
    }
  }, 25000);
  {
    _SB.addEventListener("load", () => {
      clearTimeout(_AW);
      _NV.remove();
      if (_yk !== _YO.navigationToken) {
        return;
      }
      const _xS = _Il;
      _Il = true;
      _0(_YO, _SB, _xS);
    });
    _SB.addEventListener("error", () => {
      clearTimeout(_AW);
      _NV.remove();
      if (_yk === _YO.navigationToken) {
        _Zn(_YO, "iframeの読み込みに失敗しました。");
      }
    });
    _YO.frame = _SB;
    _SB.src = _Tz(_KE, _eW);
    _YO.pane.replaceChildren(_SB, _NV);
    _Ye(_KE);
  }
}
function _Vb(_YO, _q1, _p, _vM = true) {
  _YO.loading = false;
  _YO.favicon = "";
  const _T = `nova-search://brave?q=${encodeURIComponent(_q1)}`;
  if (_vM) {
    _t(_YO, {
      kind: "brave-search",
      query: _q1
    }, `Brave: ${_q1}`.slice(0, 42), _T);
  } else {
    _WJ(_YO, _T);
    _Ri();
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
  {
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
        _pR.addEventListener("click", () => _qz(_Rc.url, true, _YO));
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
    _fy(_YO, `Brave検索完了 / ${_p.results?.length || 0}件`);
    _Ye(`Brave検索: ${_q1}`);
  }
}
async function _fA(_q1, _vM = true, _tw = null, _YO = _j()) {
  if (!_YO) {
    return;
  }
  const _xe = _q1.trim();
  if (!_xe) {
    return;
  }
  const _Dl = _tw || _8("searchEngine").value;
  if (_Dl === "brave") {
    const _yk = ++_YO.navigationToken;
    _tq(_YO, "Braveで検索中...");
    try {
      const _zI = await fetch("/api/search?q=" + encodeURIComponent(_xe), {
        headers: {
          "x-nova-shell": "1"
        }
      });
      const _p = await _zI.json();
      if (_yk !== _YO.navigationToken) {
        return;
      }
      if (_p.configured && _zI.ok) {
        _Vb(_YO, _xe, _p, _vM);
        return;
      }
      if (_p.configured && !_zI.ok) {
        throw new Error(_p.error || "Brave Search APIでエラーが発生しました。");
      }
      await _VV(_yb("brave", _xe), _vM, _YO);
      return;
    } catch (_s6) {
      _Zn(_YO, _s6.message || "検索に失敗しました。");
      return;
    }
  }
  await _VV(_yb(_Dl, _xe), _vM, _YO);
}
function _FE(_YO, _eb) {
  if (!_YO) {
    return;
  }
  if (!_eb) {
    _Bd(_YO);
    return;
  }
  if (_eb.kind === "brave-search") {
    _fA(_eb.query, false, "brave", _YO);
  } else {
    _VV(_eb.url, false, _YO);
  }
}
async function _qz(_HW, _vM = true, _YO = _j()) {
  if (!_YO) {
    return;
  }
  const _Q3 = String(_HW || "").trim();
  if (!_Q3) {
    return;
  }
  if (_Q3.toLowerCase() === "nova://settings") {
    _wA();
    return;
  }
  if (_Q3.startsWith("nova-search://brave")) {
    const _q1 = new URL(_Q3).searchParams.get("q") || "";
    await _fA(_q1, _vM, "brave", _YO);
    return;
  }
  let _Vm;
  {
    try {
      _Vm = _rO(_Q3);
    } catch (_s6) {
      _Zn(_YO, _s6.message);
      return;
    }
    if (_Vm) {
      await _VV(_Vm, _vM, _YO);
      return;
    }
    if (/^http:\/\//i.test(_Q3)) {
      _Zn(_YO, "HTTPSのURLのみ利用できます。");
      return;
    }
    await _fA(_Q3, _vM, null, _YO);
  }
}
const _x = 380;
const _G = 280;
let _tJ = 0;
function _v(_hh) {
  const _wc = Math.max(_G, Math.min(Math.floor(window.innerWidth * 0.94), 1200));
  return Math.max(_G, Math.min(Math.round(_hh), _wc));
}
function _V(_hh) {
  const _i = _8("settingsDrawer");
  if (!_i) {
    return;
  }
  const _F = _v(_hh);
  _i.style.width = `${_F}px`;
  _s7.drawerWidth = _F;
}
function _wA() {
  {
    _8("historyPanel").classList.add("hidden");
    _V(_s7.drawerWidth || _x);
    _8("settingsDrawer").classList.remove("hidden");
    _gh();
  }
}
try {
  if (typeof BroadcastChannel === "function") {
    const _xA = new BroadcastChannel("nova-shell-telemetry");
    _xA.addEventListener("message", _yw => {
      if (_yw.data?.type === "nova:adblock-hit") {
        _nJ();
      }
    });
  }
} catch {}
window.addEventListener("message", _yw => {
  if (_yw.origin !== location.origin) {
    return;
  }
  const _zp = _xY.tabs.find(_YO => _YO.frame && _YO.frame.contentWindow === _yw.source);
  if (!_zp) {
    return;
  }
  const _p = _yw.data;
  if (!_p || typeof _p !== "object") {
    return;
  }
  {
    if (_p.type === "nova:url-change" && typeof _p.url === "string") {
      _YJ(_zp, _p.url, Boolean(_p.push));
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
      _qz(_p.targetUrl, true, _zp);
    }
    if (_p.type === "nova:open-tab" && typeof _p.targetUrl === "string") {
      _f(true, _p.targetUrl);
    }
    if (_p.type === "nova:adblock-hit") {
      _nJ();
      return;
    }
    _Ri();
  }
});
_8("addressForm").addEventListener("submit", _yw => {
  _yw.preventDefault();
  _qz(_8("address").value, true, _j());
});
_8("searchEngine").addEventListener("change", () => {
  _s7.engine = _8("searchEngine").value;
  _y7();
});
function _Qb(_YO) {
  if (_YO?.url && /^https:\/\//i.test(_YO.url)) {
    return _YO.url;
  }
  const _RA = (_8("address")?.value || "").trim();
  if (!_RA) {
    return "";
  }
  try {
    const _zm = _rO(_RA);
    return _zm && /^https:\/\//i.test(_zm) ? _zm : "";
  } catch {
    return "";
  }
}
function _r8(_t3 = false) {
  const _YO = _j();
  const _Wy = _Qb(_YO);
  if (!_Wy) {
    _fy(_YO, "ブックマークするHTTPSページを開いてから押してください");
    return;
  }
  const _rf = _cK.some(_e => _e.url === _Wy);
  {
    if (_rf && !_t3) {
      _cK = _cK.filter(_e => _e.url !== _Wy);
      _fy(_YO, "ブックマークから削除しました");
    } else if (!_rf) {
      let _KH = _YO?.title || "";
      if (!_KH || _KH === "新しいタブ") {
        try {
          _KH = new URL(_Wy).hostname;
        } catch {
          _KH = _Wy;
        }
      }
      _cK.unshift({
        title: _KH.slice(0, 40),
        url: _Wy
      });
      _cK = _cK.slice(0, 80);
      _s7.showBookmarksBar = true;
      _y7();
      _fy(_YO, `ブックマークに追加しました: ${_KH.slice(0, 30)}`);
    } else {
      _s7.showBookmarksBar = true;
      _y7();
      _fy(_YO, "このページはすでにブックマーク済みです");
    }
    _FD();
    _s2();
    _eY();
  }
}
_8("bookmarkBtn").addEventListener("click", _yw => {
  {
    _yw.preventDefault();
    _yw.stopPropagation();
    _r8(false);
  }
});
_8("addBookmarkBarBtn").addEventListener("click", _yw => {
  _yw.preventDefault();
  _r8(true);
});
_8("bookmarksToggle").addEventListener("click", () => {
  const _W = _8("bookmarksBar");
  const _zs = _W.classList.contains("hidden");
  {
    _s7.showBookmarksBar = _zs;
    _y7();
    _W.classList.toggle("hidden", !_zs);
    _8("bookmarksToggle").classList.toggle("active-tool", _zs);
  }
});
_8("tabs").addEventListener("dragover", _yw => {
  if (_X === null) {
    return;
  }
  _yw.preventDefault();
  if (_yw.dataTransfer) {
    _yw.dataTransfer.dropEffect = "move";
  }
});
_8("tabs").addEventListener("drop", _yw => {
  if (_X === null) {
    return;
  }
  _yw.preventDefault();
  const _D3 = _X;
  {
    _X = null;
    _o();
    _kS(_D3, _xY.tabs.length);
  }
});
_8("newTab").addEventListener("click", () => _f(true));
_8("tabbar").addEventListener("dblclick", _yw => {
  if (_yw.target === _8("tabbar") || _yw.target === _8("tabs")) {
    _f(true);
  }
});
_8("back").addEventListener("click", () => {
  const _YO = _j();
  if (_YO && _YO.index > 0) {
    _YO.index -= 1;
    _FE(_YO, _YO.history[_YO.index]);
    _Ri();
  }
});
_8("forward").addEventListener("click", () => {
  const _YO = _j();
  if (_YO && _YO.index < _YO.history.length - 1) {
    _YO.index += 1;
    _FE(_YO, _YO.history[_YO.index]);
    _Ri();
  }
});
_8("reload").addEventListener("click", () => {
  const _YO = _j();
  if (_YO && _YO.index >= 0) {
    _FE(_YO, _YO.history[_YO.index]);
  }
});
_8("historyToggle").addEventListener("click", _yw => {
  {
    _yw.stopPropagation();
    _8("settingsDrawer").classList.add("hidden");
    _8("historyPanel").classList.toggle("hidden");
  }
});
_8("reopenClosedBtn").addEventListener("click", () => {
  _8("historyPanel").classList.add("hidden");
  _WW();
});
_8("clearHistory").addEventListener("click", () => {
  {
    _cE = [];
    try {
      localStorage.removeItem("nova-history");
    } catch {}
    _I5();
  }
});
_8("settingsToggle").addEventListener("click", _yw => {
  _yw.stopPropagation();
  const _i = _8("settingsDrawer");
  if (_i.classList.contains("hidden")) {
    _wA();
  } else {
    _i.classList.add("hidden");
  }
});
_8("closeSettings").addEventListener("click", () => _8("settingsDrawer").classList.add("hidden"));
(() => {
  const _xs = _8("settingsResizeHandle");
  const _i = _8("settingsDrawer");
  if (!_xs || !_i) {
    return;
  }
  let _H = null;
  const _hN = () => {
    if (_H === null) {
      return;
    }
    {
      _H = null;
      _xs.classList.remove("dragging");
      document.body.classList.remove("nova-resizing");
      _tJ = Date.now() + 250;
      _y7();
    }
  };
  {
    _xs.addEventListener("pointerdown", _yw => {
      if (_yw.button !== 0 && _yw.pointerType === "mouse") {
        return;
      }
      _yw.preventDefault();
      _yw.stopPropagation();
      _H = _yw.pointerId;
      _xs.classList.add("dragging");
      document.body.classList.add("nova-resizing");
      try {
        _xs.setPointerCapture(_yw.pointerId);
      } catch {}
    });
    _xs.addEventListener("pointermove", _yw => {
      if (_H !== _yw.pointerId) {
        return;
      }
      _yw.preventDefault();
      _V(window.innerWidth - _yw.clientX);
    });
    _xs.addEventListener("pointerup", _yw => {
      if (_H !== _yw.pointerId) {
        return;
      }
      try {
        _xs.releasePointerCapture(_yw.pointerId);
      } catch {}
      _hN();
    });
    _xs.addEventListener("pointercancel", () => _hN());
    _xs.addEventListener("dblclick", _yw => {
      _yw.preventDefault();
      _yw.stopPropagation();
      _V(_x);
      _y7();
    });
    window.addEventListener("resize", () => {
      if (!_i.classList.contains("hidden")) {
        _V(_s7.drawerWidth || _x);
      }
    });
  }
})();
_8("uaSelect").addEventListener("change", () => {
  {
    _s7.ua = _8("uaSelect").value;
    _y7();
    _oY();
  }
  const _YO = _j();
  if (_YO && _YO.index >= 0) {
    _FE(_YO, _YO.history[_YO.index]);
  }
});
_8("jsToggle").addEventListener("change", async () => {
  _s7.jsEnabled = _8("jsToggle").checked;
  _y7();
  if (_s7.jsEnabled) {
    await _J8();
  }
  const _YO = _j();
  if (_YO && _YO.index >= 0) {
    _FE(_YO, _YO.history[_YO.index]);
  }
});
_8("swLargeJsToggle").addEventListener("change", () => {
  {
    _s7.swLargeScriptRewrite = _8("swLargeJsToggle").checked;
    _y7();
    _o8({
      type: "nova:sw-config",
      swLargeScriptRewrite: _s7.swLargeScriptRewrite
    });
  }
  const _YO = _j();
  if (_YO && _YO.index >= 0) {
    _FE(_YO, _YO.history[_YO.index]);
  }
});
_8("adblockBadge").addEventListener("click", _yw => {
  _yw.stopPropagation();
  const _i = _8("settingsDrawer");
  if (_i.classList.contains("hidden")) {
    _wA();
  } else {
    _i.classList.add("hidden");
  }
});
_8("adblockToggle").addEventListener("change", () => {
  {
    _s7.adblockEnabled = _8("adblockToggle").checked;
    _y7();
    _oY();
    _gh();
  }
  const _YO = _j();
  if (_YO && _YO.index >= 0) {
    _FE(_YO, _YO.history[_YO.index]);
  }
});
_8("adblockModeSelect").addEventListener("change", () => {
  {
    _s7.adblockMode = _8("adblockModeSelect").value;
    _y7();
    _oY();
    _gh();
  }
  const _YO = _j();
  if (_YO && _YO.index >= 0) {
    _FE(_YO, _YO.history[_YO.index]);
  }
});
_8("toggleSiteAdblockBtn").addEventListener("click", () => {
  const _YO = _j();
  if (!_YO?.url || !/^https:\/\//i.test(_YO.url)) {
    return;
  }
  const _Ld = new URL(_YO.url).hostname.toLowerCase().replace(/\.$/, "");
  {
    if (_Uw(_Ld)) {
      _s7.adblockAllowlist = _s7.adblockAllowlist.filter(_eb => !(_Ld === _eb || _Ld.endsWith(`.${_eb}`)));
    } else {
      _s7.adblockAllowlist.push(_Ld);
    }
    _y7();
    _oY();
    _gh();
    _VV(_YO.url, false, _YO);
  }
});
_8("cosmeticToggle").addEventListener("change", () => {
  {
    _s7.cosmetic = _8("cosmeticToggle").checked;
    _y7();
    _oY();
  }
  const _YO = _j();
  if (_YO && _YO.index >= 0) {
    _FE(_YO, _YO.history[_YO.index]);
  }
});
_8("clearSiteData").addEventListener("click", async () => {
  const _YO = _j();
  const _pF = await _w();
  _fy(_YO, `サイトデータとキャッシュを消去しました`);
});
_8("fullscreen").addEventListener("click", async () => {
  try {
    if (!document.fullscreenElement) {
      await _8("viewport").requestFullscreen();
    } else {
      await document.exitFullscreen();
    }
  } catch {
    _fy(_j(), "全画面表示を開始できませんでした");
  }
});
document.addEventListener("click", _yw => {
  if (Date.now() < _tJ) {
    return;
  }
  const _Yi = _8("historyPanel");
  if (_Yi && !_Yi.classList.contains("hidden") && !_Yi.contains(_yw.target) && _yw.target !== _8("historyToggle")) {
    _Yi.classList.add("hidden");
  }
  const _i = _8("settingsDrawer");
  if (_i && !_i.classList.contains("hidden") && !_i.contains(_yw.target) && _yw.target !== _8("settingsToggle") && !_8("adblockBadge").contains(_yw.target)) {
    _i.classList.add("hidden");
  }
});
window.addEventListener("keydown", _yw => {
  if (!_yw.altKey || _yw.ctrlKey || _yw.metaKey) {
    return;
  }
  const _xC = _yw.key.toLowerCase();
  if (_xC === "t" && _yw.shiftKey) {
    _yw.preventDefault();
    _WW();
  } else if (_xC === "t") {
    _yw.preventDefault();
    _f(true);
  } else if (_xC === "w") {
    _yw.preventDefault();
    const _YO = _j();
    if (_YO) {
      _n(_YO.id);
    }
  } else if (_xC === "l") {
    _yw.preventDefault();
    _8("address").focus();
    _8("address").select();
  } else if (_xC === "d") {
    _yw.preventDefault();
    _r8(false);
  } else if (_xC === "r") {
    _yw.preventDefault();
    const _YO = _j();
    if (_YO && _YO.index >= 0) {
      _FE(_YO, _YO.history[_YO.index]);
    }
  } else if (/^[1-9]$/.test(_xC)) {
    const _Tx = Number(_xC) - 1;
    if (_xY.tabs[_Tx]) {
      _yw.preventDefault();
      _h(_xY.tabs[_Tx].id);
    }
  }
});
_8("searchEngine").value = _s7.engine;
_8("uaSelect").value = _s7.ua;
_8("jsToggle").checked = _s7.jsEnabled;
_8("swLargeJsToggle").checked = _s7.swLargeScriptRewrite;
_8("adblockToggle").checked = _s7.adblockEnabled;
_8("adblockModeSelect").value = _s7.adblockMode;
_gh();
_8("cosmeticToggle").checked = _s7.cosmetic;
_oY();
_8("viewport").replaceChildren();
if (_cK.length > 0 && !localStorage.getItem("nova-prefs-v52")) {
  _s7.showBookmarksBar = true;
}
_I5();
_s2();
_V(_s7.drawerWidth || _x);
_f(true);
_J8();

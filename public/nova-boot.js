// Deobfuscated from mangandade-hub/Nova-Proxy (public/nova-boot.js).
// Original copyright: 満俺電池. License: Custom Non-Commercial Copyleft License (see LICENSE).
// String-array/XOR decoding reversed; behavior unchanged.
(() => {
  if (window.__NOVA_BOOTED__) {
    return;
  }
  window.__NOVA_BOOTED__ = true;
  const BOOT_SCRIPT_ELEMENT = document.currentScript;
  const PROXY_PREFIX = BOOT_SCRIPT_ELEMENT?.dataset?.novaPrefix || "/p/js/https/";
  const WEBSOCKET_PROXY_PREFIX = BOOT_SCRIPT_ELEMENT?.dataset?.novaWsPrefix || "/p/ws/https/";
  const CONFIGURED_VIRTUAL_ORIGIN = BOOT_SCRIPT_ELEMENT?.dataset?.novaOrigin || "";
  const ADBLOCK_ENABLED = BOOT_SCRIPT_ELEMENT?.dataset?.novaAdblock !== "0";
  const COSMETIC_FILTERING_ENABLED = BOOT_SCRIPT_ELEMENT?.dataset?.novaCosmetic !== "0";
  const STRICT_ADBLOCK_MODE = BOOT_SCRIPT_ELEMENT?.dataset?.novaAbMode === "strict";
  const TRANSPARENT_PIXEL_DATA_URL = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";
  const PROXY_ORIGIN = location.origin;
  const PROXY_WEBSOCKET_ORIGIN = PROXY_ORIGIN.replace(/^http/i, "ws");
  const ABSOLUTE_PROXY_PREFIX = PROXY_ORIGIN + PROXY_PREFIX;
  const NATIVE_POST_MESSAGE = window.postMessage.bind(window);
  const RAW_LOCAL_STORAGE = (() => {
    try {
      return window.localStorage;
    } catch {
      return null;
    }
  })();
  const RAW_SESSION_STORAGE = (() => {
    try {
      return window.sessionStorage;
    } catch {
      return null;
    }
  })();
  const BASE32_ALPHABET = "abcdefghijklmnopqrstuvwxyz234567";
  function encodeBase32(_ek) {
    let _5 = 0;
    let _Ln = 0;
    let _J4 = "";
    for (let _Vb = 0; _Vb < _ek.length; _Vb++) {
      _Ln = _Ln << 8 | _ek.charCodeAt(_Vb) & 255;
      _5 += 8;
      while (_5 >= 5) {
        _J4 += BASE32_ALPHABET[_Ln >>> _5 - 5 & 31];
        _5 -= 5;
        _Ln = _5 === 0 ? 0 : _Ln & (1 << _5) - 1;
      }
    }
    if (_5 > 0) {
      _J4 += BASE32_ALPHABET[_Ln << 5 - _5 & 31];
    }
    return _J4;
  }
  function decodeBase32(_x) {
    let _5 = 0;
    let _Ln = 0;
    let _J4 = "";
    const _Wt = String(_x || "").toLowerCase();
    for (let _Vb = 0; _Vb < _Wt.length; _Vb++) {
      const _ED = BASE32_ALPHABET.indexOf(_Wt[_Vb]);
      if (_ED === -1) {
        return null;
      }
      _Ln = _Ln << 5 | _ED;
      _5 += 5;
      if (_5 >= 8) {
        _J4 += String.fromCharCode(_Ln >>> _5 - 8 & 255);
        _5 -= 8;
        _Ln = _5 === 0 ? 0 : _Ln & (1 << _5) - 1;
      }
    }
    return _J4;
  }
  function encodeProxyHostname(_he) {
    const _wE = String(_he || "").toLowerCase().replace(/\.$/, "");
    return "h0" + encodeBase32(_wE);
  }
  function decodeProxyHostSegment(_oQ) {
    if (typeof _oQ !== "string" || !_oQ) {
      return null;
    }
    const _rK = _oQ.trim();
    if (!_rK) {
      return null;
    }
    {
      if (/^h0[a-z2-7]+$/i.test(_rK)) {
        const _7 = decodeBase32(_rK.slice(2));
        if (!_7) {
          return null;
        }
        const _QV = _7.toLowerCase().replace(/\.$/, "");
        if (/^[a-z0-9.-]+$/.test(_QV) && _QV.includes(".") && !_QV.includes("..")) {
          return _QV;
        }
        return null;
      }
      if (!_rK.includes(".") && /^[A-Za-z0-9_-]+$/.test(_rK)) {
        try {
          const _q = _rK.replace(/-/g, "+").replace(/_/g, "/");
          const _uf = _q + "=".repeat((4 - _q.length % 4) % 4);
          const _7 = atob(_uf).toLowerCase().replace(/\.$/, "");
          if (/^[a-z0-9.-]+$/.test(_7) && _7.includes(".") && !_7.includes("..")) {
            return _7;
          }
        } catch {}
      }
      if (_rK.includes(".")) {
        const _gE = _rK.toLowerCase().replace(/\.$/, "");
        if (/^[a-z0-9.-]+$/.test(_gE) && !_gE.includes("..")) {
          return _gE;
        }
      }
    }
    return null;
  }
  function getVirtualUrl() {
    if (location.pathname.startsWith(PROXY_PREFIX)) {
      const _B8 = location.pathname.slice(PROXY_PREFIX.length);
      const _P8 = _B8.indexOf("/");
      const _Jr = _P8 === -1 ? _B8 : _B8.slice(0, _P8);
      const _he = decodeProxyHostSegment(_Jr);
      const _EV = _P8 === -1 ? "/" : _B8.slice(_P8);
      if (_he) {
        return `https://${_he}${_EV}${location.search}${location.hash}`;
      }
    }
    return CONFIGURED_VIRTUAL_ORIGIN ? `${CONFIGURED_VIRTUAL_ORIGIN}/` : location.href;
  }
  function getVirtualUrlObject() {
    try {
      return new URL(getVirtualUrl());
    } catch {
      return new URL(CONFIGURED_VIRTUAL_ORIGIN || "https://example.com/");
    }
  }
  function getVirtualHostname() {
    return getVirtualUrlObject().hostname.toLowerCase().replace(/\.$/, "");
  }
  function proxyUrlToVirtualUrl(_H1) {
    if (typeof _H1 !== "string" || !_H1) {
      return null;
    }
    try {
      const _Z4 = new URL(_H1, PROXY_ORIGIN);
      if (_Z4.origin !== PROXY_ORIGIN) {
        return null;
      }
      if (_Z4.pathname.startsWith(PROXY_PREFIX)) {
        const _B8 = _Z4.pathname.slice(PROXY_PREFIX.length);
        const _P8 = _B8.indexOf("/");
        const _Jr = _P8 === -1 ? _B8 : _B8.slice(0, _P8);
        const _he = decodeProxyHostSegment(_Jr);
        const _EV = _P8 === -1 ? "/" : _B8.slice(_P8);
        return _he ? `https://${_he}${_EV}${_Z4.search}${_Z4.hash}` : null;
      }
      if (_Z4.pathname.startsWith("/p/https/")) {
        const _B8 = _Z4.pathname.slice("/p/https/".length);
        const _P8 = _B8.indexOf("/");
        const _Jr = _P8 === -1 ? _B8 : _B8.slice(0, _P8);
        const _he = decodeProxyHostSegment(_Jr);
        const _EV = _P8 === -1 ? "/" : _B8.slice(_P8);
        return _he ? `https://${_he}${_EV}${_Z4.search}${_Z4.hash}` : null;
      }
      return null;
    } catch {
      return null;
    }
  }
  function isNonProxyableUrl(_ek) {
    return /^(#|javascript:|mailto:|tel:|data:|blob:|about:|vbscript:)/i.test(_ek);
  }
  function isProxyInternalPath(_eH) {
    return _eH.startsWith(PROXY_PREFIX) || _eH.startsWith("/p/https/") || _eH.startsWith("/p/ws/") || _eH.startsWith("/__nova/") || _eH.startsWith("/api/blocked") || _eH === "/sw.js";
  }
  function rewriteUrlForProxy(_Vi) {
    if (_Vi == null) {
      return _Vi;
    }
    const _TH = String(_Vi).trim();
    if (!_TH || isNonProxyableUrl(_TH)) {
      return _Vi;
    }
    if (isProxyInternalPath(_TH)) {
      return _Vi;
    }
    try {
      const _R = getVirtualUrl();
      let _WS;
      if (_TH.startsWith("//") || /^https?:\/\//i.test(_TH)) {
        const _L = new URL(_TH, PROXY_ORIGIN);
        if (_L.origin.toLowerCase() === PROXY_ORIGIN.toLowerCase()) {
          if (isProxyInternalPath(_L.pathname)) {
            return `${_L.pathname}${_L.search}${_L.hash}`;
          }
          _WS = new URL(`${_L.pathname}${_L.search}${_L.hash}`, _R);
        } else {
          _WS = _L;
        }
      } else {
        _WS = new URL(_TH, _R);
      }
      if (_WS.protocol !== "https:") {
        return _Vi;
      }
      let _H = _WS.pathname || "/";
      for (let _sJ = 0; _sJ < 12; _sJ++) {
        const _tp = _H.match(/^\/p\/(?:js\/|ws\/)?https\/([^/]+)(\/.*)?$/i);
        if (!_tp || !decodeProxyHostSegment(_tp[1])) {
          break;
        }
        _H = _tp[2] || "/";
      }
      const _uU = encodeProxyHostname(_WS.hostname);
      return `${PROXY_PREFIX}${_uU}${_H}${_WS.search}${_WS.hash}`;
    } catch {
      return _Vi;
    }
  }
  function rewriteWebSocketUrlForProxy(_Vi) {
    const _TH = String(_Vi || "").trim();
    if (!_TH) {
      return {
        proxyUrl: _TH,
        virtualUrl: _TH
      };
    }
    if (_TH.startsWith(PROXY_WEBSOCKET_ORIGIN + WEBSOCKET_PROXY_PREFIX)) {
      return {
        proxyUrl: _TH,
        virtualUrl: _TH
      };
    }
    try {
      const _R = getVirtualUrl().replace(/^https:/i, "wss:");
      let _WS;
      if (_TH.startsWith(PROXY_WEBSOCKET_ORIGIN + "/")) {
        _WS = new URL(_TH.slice(PROXY_WEBSOCKET_ORIGIN.length), _R);
      } else if (_TH.startsWith(PROXY_ORIGIN + "/")) {
        _WS = new URL(_TH.slice(PROXY_ORIGIN.length), _R);
      } else {
        _WS = new URL(_TH, _R);
      }
      if (_WS.protocol === "https:") {
        _WS.protocol = "wss:";
      }
      if (_WS.protocol !== "wss:") {
        throw new Error("NOVA Proxyでは wss:// 接続のみ許可されています。");
      }
      const _he = _WS.hostname.toLowerCase().replace(/\.$/, "");
      const _uU = encodeProxyHostname(_he);
      const _EV = _WS.pathname || "/";
      return {
        proxyUrl: `${PROXY_WEBSOCKET_ORIGIN}${WEBSOCKET_PROXY_PREFIX}${_uU}${_EV}${_WS.search}`,
        virtualUrl: `wss://${_he}${_EV}${_WS.search}`
      };
    } catch {
      return {
        proxyUrl: _TH,
        virtualUrl: _TH
      };
    }
  }
  function rewriteSrcsetForProxy(_TH) {
    if (typeof _TH !== "string" || !_TH.trim()) {
      return _TH;
    }
    return _TH.split(",").map(_cR => {
      const _rK = _cR.trim();
      if (!_rK) {
        return _rK;
      }
      const _eE = _rK.search(/\s/);
      if (_eE === -1) {
        return rewriteUrlForProxy(_rK);
      }
      const _IF = _rK.slice(0, _eE);
      const _B8 = _rK.slice(_eE);
      return rewriteUrlForProxy(_IF) + _B8;
    }).join(", ");
  }
  function notifyParentFrame(_rM, _N5 = {}) {
    if (_rM === "nova:trace" || _rM === "nova:runtime-err") {
      return;
    }
    try {
      if (window.parent && window.parent !== window) {
        window.parent.postMessage({
          type: _rM,
          url: getVirtualUrl(),
          title: document.title || "",
          ..._N5
        }, PROXY_ORIGIN);
      }
    } catch {}
  }
  const AD_HOST_BLOCKLIST = new Set(["doubleclick.net", "googlesyndication.com", "googleadservices.com", "adservice.google.com", "adservice.google.co.jp", "pagead2.googlesyndication.com", "tpc.googlesyndication.com", "fundingchoicesmessages.google.com", "imasdk.googleapis.com", "2mdn.net", "google-analytics.com", "googletagmanager.com", "googletagservices.com", "i-mobile.co.jp", "imobile.co.jp", "nend.net", "fluct.jp", "adingo.jp", "microad.jp", "microad.net", "geniee.jp", "genieesspv.jp", "gsspcln.jp", "gsspat.jp", "gssprt.jp", "ad-stir.com", "logly.co.jp", "popin.cc", "uzou.jp", "taxel.jp", "socdm.com", "ad-generation.jp", "yads.c.yimg.jp", "yads.yahoo.co.jp", "fout.jp", "impact-ad.jp", "adtdp.com", "zucks.net", "zucks.co.jp", "maist.jp", "glossom.co.jp", "ladsp.com", "mediad2.jp", "ad-v.jp", "adm.shinobi.jp", "st.shinobi.jp", "ad.a8.net", "px.a8.net", "h.accesstrade.net", "ad.jp.ap.valuecommerce.com", "ck.jp.ap.valuecommerce.com", "t.afi-b.com", "felmat.net", "ad.dmm.com", "kauli.net", "kau.li", "bypass.jp", "astrsk.net", "speee-ad.akamaized.net", "amoad.com", "fivecdm.com", "adcrops.net", "polymorphicads.jp", "fam-8.net", "d-markets.net", "adingo.jp.eimg.jp", "im-apps.net", "iogous.com", "ad-cloud.jp", "ad-nex.com", "aladdin.genieesspv.jp", "js.gsspcln.jp", "xml.affiliate.rakuten.co.jp", "grp01.ias.rakuten.co.jp", "a.moshimo.com", "i.moshimo.com", "ad.trafficgate.net", "click.linksynergy.com", "ad.linksynergy.com", "j-a-net.jp", "admatrix.jp", "scaleout.jp", "n.pc.yads.yahoo.co.jp", "s.yimg.jp/images/listing", "criteo.com", "criteo.net", "taboola.com", "taboolasyndication.com", "outbrain.com", "outbrainimg.com", "mgid.com", "revcontent.com", "adnxs.com", "rubiconproject.com", "pubmatic.com", "openx.net", "casalemedia.com", "sharethrough.com", "33across.com", "smartadserver.com", "teads.tv", "moatads.com", "amazon-adsystem.com", "adsrvr.org", "adform.net", "indexww.com", "lijit.com", "bidswitch.net", "tapad.com", "bluekai.com", "krxd.net", "rlcdn.com", "demdex.net", "omtrdc.net", "agkn.com", "crwdcntrl.net", "spotxchange.com", "springserve.com", "yieldmo.com", "triplelift.com", "gumgum.com", "media.net", "contextweb.com", "undertone.com", "sovrn.com", "sonobi.com", "kargo.com", "inmobi.com", "unityads.unity3d.com", "applovin.com", "vungle.com", "ironsrc.com", "chartboost.com", "adcolony.com", "flurry.com", "doubleverify.com", "adsafeprotected.com", "integralads.com", "quantserve.com", "scorecardresearch.com", "zedo.com", "serving-sys.com", "eyeblaster.com", "mediaplex.com", "fastclick.net", "valueclick.com", "advertising.com", "adroll.com", "perfectaudience.com", "buysellads.com", "carbonads.com", "carbonads.net", "ethicalads.io", "nitropay.com", "ezoic.net", "ezojs.com", "mediavine.com", "adthrive.com", "raptive.com", "snigelweb.com", "playwire.com", "freestar.com", "venatusmedia.com", "primis.tech", "connatix.com", "anyclip.com", "ex.co", "jwpltx.com", "innovid.com", "exoclick.com", "exosrv.com", "exdynsrv.com", "realsrv.com", "tsyndicate.com", "juicyads.com", "trafficjunky.net", "trafficjunky.com", "trafficstars.com", "trafficfactory.biz", "popads.net", "popcash.net", "propellerads.com", "propellerclick.com", "monetag.com", "adsterra.com", "highperformanceformat.com", "profitablegatecpm.com", "topcreativeformat.com", "hilltopads.net", "hilltopads.com", "clickadu.com", "clickaine.com", "admaven.com", "ad-maven.com", "onclicka.com", "galaksion.com", "richads.com", "evadav.com", "pushame.com", "notifpush.com", "zeroredirect.com", "plugrush.com", "ero-advertising.com", "adxpansion.com", "chaturbate.com", "bongacams.com", "stripchat.com", "livejasmin.com", "magsrv.com", "pemsrv.com", "a.magsrv.com", "a.realsrv.com", "syndication.exdynsrv.com", "syndication.realsrv.com", "adskeeper.com", "adskeeper.co.uk", "clksite.com", "clkmon.com", "betterbannerscloud.com", "twinrdsrv.com", "wpadmngr.com", "js.wpadmngr.com"]);
  const STRICT_TRACKER_HOST_BLOCKLIST = new Set(["connect.facebook.net", "analytics.tiktok.com", "bat.bing.com", "static.ads-twitter.com", "ads-twitter.com", "ads-api.twitter.com", "sc-static.net", "tr.snapchat.com", "clarity.ms", "hotjar.com", "static.hotjar.com", "fullstory.com", "crazyegg.com", "mouseflow.com", "luckyorange.com", "mixpanel.com", "amplitude.com", "segment.io", "segment.com", "cdn.segment.com", "heapanalytics.com", "optimizely.com", "newrelic.com", "bam.nr-data.net", "sentry.io", "browser.sentry-cdn.com", "bugsnag.com", "adjust.com", "appsflyer.com", "branch.io", "onesignal.com", "cdn.onesignal.com", "c.bing.com", "pixel.wp.com", "stats.wp.com", "mc.yandex.ru"]);
  const AD_PATH_PATTERN = /(?:^|\/)(?:pagead\/|doubleclick\/|googlesyndication\/|googleadservices\/|gpt\/pubads_impl|tag\/js\/gpt\.js|pagead\/js\/adsbygoogle\.js|pagead\/show_ads\.js|prebid(?:\.min)?\.js|pbjs(?:\.min)?\.js|popunder[^/]*\.js|popads[^/]*\.js|adframe\.(?:js|html?)|adsense[^/]*\.js|ad_banner|adbanner|banner_ad|interstitial[_-]?ad|api\/stats\/ads|ptracking\b|get_midroll_info\b|adserver\/|adservice\/|adsystem\/|(?:ads|adscripts?)\/(?:[^/]*\.(?:js|html?|php)|(?:serve|show|deliver|banner|pixel|click|imp|track|pop|vast|vpaid|gpt|adsense|adx)\b))/i;
  function findBlockedHostMatch(_he, _y3 = false) {
    if (!_he) {
      return "";
    }
    let _I = _he.toLowerCase().replace(/\.$/, "");
    while (_I.includes(".")) {
      if (AD_HOST_BLOCKLIST.has(_I)) {
        return _I;
      }
      if (_y3 && STRICT_TRACKER_HOST_BLOCKLIST.has(_I)) {
        return _I;
      }
      const _RS = _I.indexOf(".");
      _I = _I.slice(_RS + 1);
    }
    return "";
  }
  function matchesAdPathPattern(_xq) {
    if (!_xq || _xq.length < 5) {
      return false;
    }
    return AD_PATH_PATTERN.test(_xq);
  }
  function notifyAdblockHit() {
    try {
      notifyParentFrame("nova:adblock-hit");
    } catch {}
  }
  function resolveUrlForBlockCheck(_Vi) {
    if (!_Vi) {
      return null;
    }
    const _TH = String(_Vi).trim();
    if (!_TH || isNonProxyableUrl(_TH)) {
      return null;
    }
    if (_TH.startsWith("/__nova/") || _TH.startsWith("/api/blocked")) {
      return null;
    }
    const _dr = proxyUrlToVirtualUrl(_TH);
    if (_dr) {
      try {
        return new URL(_dr);
      } catch {
        return null;
      }
    }
    try {
      return new URL(_TH, getVirtualUrl());
    } catch {
      return null;
    }
  }
  function getAdBlockMatch(_Vi, _U = true) {
    if (!ADBLOCK_ENABLED) {
      return "";
    }
    const _na = resolveUrlForBlockCheck(_Vi);
    if (!_na || _na.protocol !== "https:" && _na.protocol !== "http:") {
      return "";
    }
    const _1 = getVirtualHostname();
    const _mL = _na.hostname.toLowerCase().replace(/\.$/, "");
    if (_mL !== _1) {
      const _B = findBlockedHostMatch(_mL, STRICT_ADBLOCK_MODE);
      if (_B) {
        return _B;
      }
    }
    if (_U && matchesAdPathPattern(`${_na.pathname || "/"}${_na.search || ""}`)) {
      return `${_mL}${_na.pathname.slice(0, 32)}`;
    }
    return "";
  }
  if (ADBLOCK_ENABLED) {
    try {
      if (typeof window.canRunAds === "undefined") {
        window.canRunAds = true;
      }
      if (typeof window.isAdBlockActive === "undefined") {
        window.isAdBlockActive = false;
      }
      if (typeof window.adblock === "undefined") {
        window.adblock = false;
      }
    } catch {}
  }
  let lastUserGestureAt = 0;
  function recordUserGesture(_nC) {
    if (_nC && _nC.isTrusted) {
      lastUserGestureAt = Date.now();
      try {
        RAW_SESSION_STORAGE?.removeItem("__nova_reload_guard");
      } catch {}
    }
  }
  window.addEventListener("pointerdown", recordUserGesture, true);
  window.addEventListener("keydown", recordUserGesture, true);
  function hasRecentUserGesture() {
    return Date.now() - lastUserGestureAt < 2500;
  }
  function isPassiveSignInUrl(_eg) {
    if (!_eg) {
      return false;
    }
    try {
      const _na = new URL(_eg);
      const _mL = _na.hostname.toLowerCase();
      const _us = _na.pathname.toLowerCase();
      if (_mL === "accounts.google.com" && (_us.includes("/servicelogin") || _us.includes("/checkcookie") || _us.includes("/passive"))) {
        if (_na.searchParams.get("passive") === "true" || _na.searchParams.get("uilel") === "3") {
          return true;
        }
      }
      if ((_mL === "www.youtube.com" || _mL === "m.youtube.com") && _us.startsWith("/signin")) {
        if (_na.searchParams.get("action_handle_signin") === "true" || _na.searchParams.get("passive") === "true") {
          return true;
        }
      }
    } catch {}
    return false;
  }
  function shouldAllowNavigation(_L5, _fc = "nav") {
    if (hasRecentUserGesture()) {
      return true;
    }
    try {
      if (!RAW_SESSION_STORAGE) {
        return true;
      }
      const _Ci = "__nova_reload_guard";
      const _i4 = Date.now();
      const _P = getVirtualUrl();
      const _1 = getVirtualHostname();
      let _r = _1;
      try {
        _r = new URL(_L5, _P).hostname.toLowerCase().replace(/\.$/, "");
      } catch {}
      const _lN = JSON.parse(RAW_SESSION_STORAGE.getItem(_Ci) || "[]");
      const _RQ = Array.isArray(_lN) ? _lN.filter(_Sg => _Sg && _i4 - _Sg.t < 5000) : [];
      const _es = _RQ.filter(_Sg => _Sg.u === _L5).length;
      const _We = _RQ.filter(_Sg => _Sg.h === _r || _Sg.h === _1).length;
      const _Bz = _fc === "reload" || _L5 === _P || isPassiveSignInUrl(_L5);
      if (_Bz && _We >= 1 || _es >= 1 || _We >= 3) {
        return false;
      }
      _RQ.push({
        h: _r,
        u: _L5,
        k: _fc,
        t: _i4
      });
      RAW_SESSION_STORAGE.setItem(_Ci, JSON.stringify(_RQ.slice(-12)));
      return true;
    } catch {
      return true;
    }
  }
  function navigateToVirtualUrl(_HP, _NL = false) {
    const _ek = String(_HP ?? "").trim();
    if (!_ek) {
      return;
    }
    if (_ek.startsWith("#")) {
      if (_NL) {
        location.replace(location.pathname + location.search + _ek);
      } else {
        location.hash = _ek;
      }
      return;
    }
    const _wI = rewriteUrlForProxy(_ek);
    const _fN = proxyUrlToVirtualUrl(_wI) || _ek;
    if (!shouldAllowNavigation(_fN, _NL ? "loc.replace" : "loc.assign")) {
      return;
    }
    notifyParentFrame("nova:trace", {
      event: _NL ? "loc.replace" : "loc.assign",
      detail: `${_ek.slice(0, 120)} -> ${String(_wI).slice(0, 120)}`
    });
    if (_NL) {
      location.replace(_wI);
    } else {
      location.assign(_wI);
    }
  }
  const VIRTUAL_LOCATION = {
    get href() {
      return getVirtualUrl();
    },
    set href(_e8) {
      navigateToVirtualUrl(_e8, false);
    },
    get origin() {
      return getVirtualUrlObject().origin;
    },
    get protocol() {
      return getVirtualUrlObject().protocol;
    },
    set protocol(_e8) {
      const _na = getVirtualUrlObject();
      _na.protocol = String(_e8);
      navigateToVirtualUrl(_na.href, false);
    },
    get host() {
      return getVirtualUrlObject().host;
    },
    set host(_e8) {
      const _na = getVirtualUrlObject();
      _na.host = String(_e8);
      navigateToVirtualUrl(_na.href, false);
    },
    get hostname() {
      return getVirtualUrlObject().hostname;
    },
    set hostname(_e8) {
      const _na = getVirtualUrlObject();
      _na.hostname = String(_e8);
      navigateToVirtualUrl(_na.href, false);
    },
    get port() {
      return getVirtualUrlObject().port;
    },
    set port(_e8) {
      const _na = getVirtualUrlObject();
      _na.port = String(_e8);
      navigateToVirtualUrl(_na.href, false);
    },
    get pathname() {
      return getVirtualUrlObject().pathname;
    },
    set pathname(_e8) {
      const _na = getVirtualUrlObject();
      _na.pathname = String(_e8);
      navigateToVirtualUrl(_na.href, false);
    },
    get search() {
      return getVirtualUrlObject().search;
    },
    set search(_e8) {
      const _na = getVirtualUrlObject();
      _na.search = String(_e8);
      navigateToVirtualUrl(_na.href, false);
    },
    get hash() {
      return getVirtualUrlObject().hash;
    },
    set hash(_e8) {
      const _fW = String(_e8 || "");
      location.hash = _fW.startsWith("#") ? _fW : _fW ? `#${_fW}` : "";
    },
    get ancestorOrigins() {
      return location.ancestorOrigins;
    },
    assign(_xo) {
      navigateToVirtualUrl(_xo, false);
    },
    replace(_xo) {
      navigateToVirtualUrl(_xo, true);
    },
    reload() {
      if (!shouldAllowNavigation(getVirtualUrl(), "reload")) {
        return;
      }
      location.reload();
    },
    toString() {
      return getVirtualUrl();
    },
    valueOf() {
      return this;
    },
    [Symbol.toPrimitive](_kX) {
      return _kX === "number" ? NaN : getVirtualUrl();
    }
  };
  for (const _cB of [window, document]) {
    try {
      Object.defineProperty(_cB, "__nova_loc", {
        configurable: true,
        enumerable: false,
        get() {
          return VIRTUAL_LOCATION;
        },
        set(_e8) {
          navigateToVirtualUrl(_e8, false);
        }
      });
    } catch {}
  }
  try {
    Object.defineProperty(globalThis, "__nova_l", {
      configurable: true,
      enumerable: false,
      writable: true,
      value: function _oO(_Gq) {
        try {
          if (_Gq === window.location) {
            return VIRTUAL_LOCATION;
          }
          if (_Gq && typeof Location !== "undefined" && _Gq instanceof Location) {
            return VIRTUAL_LOCATION;
          }
        } catch {
          return VIRTUAL_LOCATION;
        }
        return _Gq;
      }
    });
  } catch {}
  try {
    if (typeof window.URL === "function") {
      const _s = window.URL;
      class _p extends _s {
        constructor(_xo, _R) {
          const _CG = _xo === window.location ? getVirtualUrl() : _xo;
          const _p8 = _R === window.location ? getVirtualUrl() : _R;
          if (_R !== undefined) {
            super(_CG, _p8);
          } else {
            super(_CG);
          }
        }
      }
      window.URL = _p;
    }
  } catch {}
  try {
    Object.defineProperty(window, "origin", {
      configurable: true,
      enumerable: true,
      get() {
        return getVirtualUrlObject().origin;
      }
    });
  } catch {}
  try {
    Object.defineProperty(window, "frameElement", {
      configurable: true,
      enumerable: true,
      get() {
        return null;
      }
    });
  } catch {}
  function disabledTraceLog() {}
  try {
    if (typeof NavigationHistoryEntry !== "undefined") {
      const _XH = Object.getOwnPropertyDescriptor(NavigationHistoryEntry.prototype, "url");
      if (_XH && _XH.get && _XH.configurable) {
        Object.defineProperty(NavigationHistoryEntry.prototype, "url", {
          configurable: true,
          enumerable: _XH.enumerable,
          get() {
            const _dX = _XH.get.call(this);
            return _dX && proxyUrlToVirtualUrl(_dX) || _dX;
          }
        });
      }
    }
  } catch {}
  try {
    if (typeof PerformanceEntry !== "undefined") {
      const _rl = Object.getOwnPropertyDescriptor(PerformanceEntry.prototype, "name");
      if (_rl && _rl.get && _rl.configurable) {
        Object.defineProperty(PerformanceEntry.prototype, "name", {
          configurable: true,
          enumerable: _rl.enumerable,
          get() {
            const _dX = _rl.get.call(this);
            return _dX && proxyUrlToVirtualUrl(_dX) || _dX;
          }
        });
      }
    }
  } catch {}
  for (const _k2 of ["URL", "documentURI", "baseURI"]) {
    try {
      Object.defineProperty(document, _k2, {
        configurable: true,
        enumerable: true,
        get() {
          return getVirtualUrl();
        }
      });
    } catch {}
  }
  try {
    Object.defineProperty(document, "domain", {
      configurable: true,
      enumerable: true,
      get() {
        return getVirtualHostname();
      },
      set() {}
    });
  } catch {}
  try {
    const _Hh = Object.getOwnPropertyDescriptor(Document.prototype, "referrer");
    if (_Hh && _Hh.get) {
      Object.defineProperty(document, "referrer", {
        configurable: true,
        enumerable: true,
        get() {
          const _TH = _Hh.get.call(document) || "";
          if (!_TH) {
            return "";
          }
          return proxyUrlToVirtualUrl(_TH) || "";
        }
      });
    }
  } catch {}
  function createNamespacedStorage(_vq, _WY) {
    if (!_vq) {
      return null;
    }
    const _OP = () => `__np_${_WY}_${getVirtualHostname()}__`;
    function _hg() {
      const _Pr = _OP();
      const _e6 = [];
      for (let _Vb = 0; _Vb < _vq.length; _Vb++) {
        const _c6 = _vq.key(_Vb);
        if (_c6 && _c6.startsWith(_Pr)) {
          _e6.push(_c6.slice(_Pr.length));
        }
      }
      return _e6;
    }
    const _gj = {
      getItem(_Ci) {
        return _vq.getItem(_OP() + String(_Ci));
      },
      setItem(_Ci, _Ln) {
        _vq.setItem(_OP() + String(_Ci), String(_Ln));
      },
      removeItem(_Ci) {
        _vq.removeItem(_OP() + String(_Ci));
      },
      clear() {
        const _Pr = _OP();
        const _eN = [];
        for (let _Vb = 0; _Vb < _vq.length; _Vb++) {
          const _c6 = _vq.key(_Vb);
          if (_c6 && _c6.startsWith(_Pr)) {
            _eN.push(_c6);
          }
        }
        for (const _c6 of _eN) {
          _vq.removeItem(_c6);
        }
      },
      key(_Og) {
        const _e6 = _hg();
        return _Og >= 0 && _Og < _e6.length ? _e6[_Og] : null;
      }
    };
    const _i = Object.create(Storage.prototype);
    return new Proxy(_i, {
      get(_g, _k2) {
        if (_k2 === Symbol.toStringTag) {
          return "Storage";
        }
        if (typeof _k2 === "symbol") {
          return undefined;
        }
        if (_k2 === "length") {
          return _hg().length;
        }
        if (Object.prototype.hasOwnProperty.call(_gj, _k2)) {
          return _gj[_k2];
        }
        if (_k2 in Object.prototype) {
          return Object.prototype[_k2];
        }
        const _e8 = _vq.getItem(_OP() + _k2);
        return _e8 === null ? undefined : _e8;
      },
      set(_g, _k2, _Ln) {
        if (typeof _k2 === "symbol") {
          return false;
        }
        _vq.setItem(_OP() + _k2, String(_Ln));
        return true;
      },
      has(_g, _k2) {
        if (typeof _k2 === "symbol") {
          return false;
        }
        if (_k2 === "length" || Object.prototype.hasOwnProperty.call(_gj, _k2)) {
          return true;
        }
        return _vq.getItem(_OP() + _k2) !== null;
      },
      deleteProperty(_g, _k2) {
        if (typeof _k2 === "symbol") {
          return true;
        }
        _vq.removeItem(_OP() + _k2);
        return true;
      },
      ownKeys() {
        return _hg();
      },
      getOwnPropertyDescriptor(_g, _k2) {
        if (typeof _k2 === "symbol") {
          return undefined;
        }
        const _e8 = _vq.getItem(_OP() + _k2);
        if (_e8 === null) {
          return undefined;
        }
        return {
          configurable: true,
          enumerable: true,
          writable: true,
          value: _e8
        };
      }
    });
  }
  try {
    const _t1 = createNamespacedStorage(RAW_LOCAL_STORAGE, "ls");
    if (_t1) {
      Object.defineProperty(window, "localStorage", {
        configurable: true,
        enumerable: true,
        get() {
          return _t1;
        }
      });
    }
  } catch {}
  try {
    const _I6 = createNamespacedStorage(RAW_SESSION_STORAGE, "ss");
    if (_I6) {
      Object.defineProperty(window, "sessionStorage", {
        configurable: true,
        enumerable: true,
        get() {
          return _I6;
        }
      });
    }
  } catch {}
  try {
    const _Z = Object.getOwnPropertyDescriptor(Document.prototype, "cookie") || Object.getOwnPropertyDescriptor(HTMLDocument.prototype, "cookie");
    if (_Z && _Z.configurable && _Z.get && _Z.set) {
      Object.defineProperty(document, "cookie", {
        configurable: true,
        enumerable: true,
        get() {
          const _TH = _Z.get.call(document) || "";
          const _he = getVirtualHostname();
          if (!_he || !_TH) {
            return "";
          }
          const _Dk = new Map();
          const _fI = new Map();
          for (const _cR of _TH.split(";")) {
            const _rK = _cR.trim();
            const _U0 = _rK.indexOf("=");
            if (_U0 <= 0) {
              continue;
            }
            const _c6 = _rK.slice(0, _U0).trim();
            const _Gq = _rK.slice(_U0 + 1).trim();
            const _tb = _c6.match(/^__np_(h|d)_([a-z0-9.-]+)__(.+)$/i);
            if (!_tb) {
              continue;
            }
            const _fc = _tb[1].toLowerCase();
            const _M = _tb[2].toLowerCase();
            const _RG = _tb[3];
            if (_fc === "h" && _he === _M) {
              _Dk.set(_RG, _Gq);
            } else if (_fc === "d" && (_he === _M || _he.endsWith(`.${_M}`))) {
              _fI.set(_RG, _Gq);
            }
          }
          const _ux = new Map([..._fI, ..._Dk]);
          return [..._ux.entries()].map(([_c6, _Gq]) => `${_c6}=${_Gq}`).join("; ");
        },
        set(_e8) {
          const _ek = String(_e8 || "");
          const _he = getVirtualHostname();
          if (!_he) {
            return;
          }
          const _Rp = _ek.split(";");
          const _Mh = _Rp[0]?.trim() || "";
          const _U0 = _Mh.indexOf("=");
          if (_U0 <= 0) {
            return;
          }
          const _RG = _Mh.slice(0, _U0).trim();
          const _cm = _Mh.slice(_U0 + 1).trim();
          if (!_RG) {
            return;
          }
          let _fc = "h";
          let _Sb = _he;
          let _Y8 = "";
          let _OF = "";
          for (let _Vb = 1; _Vb < _Rp.length; _Vb++) {
            const _FA = _Rp[_Vb].trim();
            if (!_FA) {
              continue;
            }
            const _S = _FA.indexOf("=");
            const _X = (_S === -1 ? _FA : _FA.slice(0, _S)).trim().toLowerCase();
            const _Y = _S === -1 ? "" : _FA.slice(_S + 1).trim();
            if (_X === "domain" && _Y) {
              const _QV = _Y.replace(/^\.+|\.+$/g, "").toLowerCase();
              if (_QV && _QV.includes(".") && (_he === _QV || _he.endsWith(`.${_QV}`))) {
                _fc = "d";
                _Sb = _QV;
              }
            } else if (_X === "expires" && _Y) {
              _Y8 = _Y;
            } else if (_X === "max-age" && /^-?\d+$/.test(_Y)) {
              _OF = _Y;
            }
          }
          const _J4 = [`__np_${_fc}_${_Sb}__${_RG}=${_cm}`, "Path=/p/", "SameSite=Lax"];
          if (_OF) {
            _J4.push(`Max-Age=${_OF}`);
          } else if (_Y8) {
            _J4.push(`Expires=${_Y8}`);
          }
          if (location.protocol === "https:") {
            _J4.push("Secure");
          }
          _Z.set.call(document, _J4.join("; "));
        }
      });
    }
  } catch {}
  try {
    const _Lw = () => {};
    const _qh = {
      scope: getVirtualUrlObject().origin + "/",
      active: null,
      installing: null,
      waiting: null,
      updateViaCache: "imports",
      update: () => Promise.resolve(),
      unregister: () => Promise.resolve(true),
      addEventListener: _Lw,
      removeEventListener: _Lw,
      dispatchEvent: () => false
    };
    const _Cm = new Promise(_Lw);
    const _u1 = {
      controller: null,
      ready: _Cm,
      oncontrollerchange: null,
      onmessage: null,
      onmessageerror: null,
      register: () => Promise.resolve(_qh),
      getRegistration: () => Promise.resolve(undefined),
      getRegistrations: () => Promise.resolve([]),
      startMessages: _Lw,
      addEventListener: _Lw,
      removeEventListener: _Lw,
      dispatchEvent: () => false
    };
    if (typeof ServiceWorkerContainer !== "undefined") {
      try {
        Object.defineProperty(ServiceWorkerContainer.prototype, "controller", {
          configurable: true,
          enumerable: true,
          get() {
            return null;
          }
        });
      } catch {}
      try {
        Object.defineProperty(ServiceWorkerContainer.prototype, "ready", {
          configurable: true,
          enumerable: true,
          get() {
            return _Cm;
          }
        });
      } catch {}
      ServiceWorkerContainer.prototype.register = () => Promise.resolve(_qh);
      ServiceWorkerContainer.prototype.getRegistration = () => Promise.resolve(undefined);
      ServiceWorkerContainer.prototype.getRegistrations = () => Promise.resolve([]);
      ServiceWorkerContainer.prototype.startMessages = _Lw;
      ServiceWorkerContainer.prototype.addEventListener = _Lw;
      ServiceWorkerContainer.prototype.removeEventListener = _Lw;
    }
    try {
      Object.defineProperty(navigator, "serviceWorker", {
        configurable: true,
        enumerable: true,
        get() {
          return _u1;
        }
      });
    } catch {}
  } catch {}
  function sanitizeFetchInit(_u5) {
    if (!_u5 || typeof _u5 !== "object") {
      return _u5;
    }
    let _O = false;
    const _J4 = {};
    for (const _c6 of Object.keys(_u5)) {
      if (_c6 === "integrity") {
        _O = true;
        continue;
      }
      if (_c6 === "mode" && _u5[_c6] === "no-cors") {
        _J4[_c6] = "same-origin";
        _O = true;
        continue;
      }
      if (_c6 === "referrer" && typeof _u5[_c6] === "string") {
        const _Vl = _u5[_c6].trim();
        if (_Vl && _Vl !== "about:client" && _Vl !== "no-referrer") {
          try {
            const _Al = new URL(_Vl, PROXY_ORIGIN);
            if (_Al.origin.toLowerCase() !== PROXY_ORIGIN.toLowerCase()) {
              const _HQ = rewriteUrlForProxy(_Vl);
              if (_HQ && _HQ.startsWith("/")) {
                _J4[_c6] = _HQ;
              }
              _O = true;
              continue;
            }
          } catch {
            _O = true;
            continue;
          }
        }
      }
      _J4[_c6] = _u5[_c6];
    }
    return _O ? _J4 : _u5;
  }
  function hasJsonAcceptHeader(_u5, _mD) {
    try {
      const _vp = _u5?.headers || _mD?.headers;
      if (!_vp) {
        return false;
      }
      if (_vp instanceof Headers) {
        const _a = (_vp.get("accept") || "").toLowerCase();
        return _a.includes("json");
      }
      if (typeof _vp === "object") {
        for (const [_c6, _Gq] of Object.entries(_vp)) {
          if (_c6.toLowerCase() === "accept" && String(_Gq).toLowerCase().includes("json")) {
            return true;
          }
        }
      }
    } catch {}
    return false;
  }
  const NATIVE_REQUEST = window.Request;
  const NATIVE_REQUEST_URL_GETTER = NATIVE_REQUEST?.prototype ? Object.getOwnPropertyDescriptor(NATIVE_REQUEST.prototype, "url")?.get : null;
  if (typeof NATIVE_REQUEST === "function") {
    try {
      if (NATIVE_REQUEST_URL_GETTER) {
        const _yP = Object.getOwnPropertyDescriptor(NATIVE_REQUEST.prototype, "url");
        if (_yP && _yP.configurable) {
          Object.defineProperty(NATIVE_REQUEST.prototype, "url", {
            configurable: true,
            enumerable: _yP.enumerable,
            get() {
              const _dX = NATIVE_REQUEST_URL_GETTER.call(this);
              return _dX && proxyUrlToVirtualUrl(_dX) || _dX;
            }
          });
        }
      }
      class _C extends NATIVE_REQUEST {
        constructor(_Vi, _u5) {
          const _d = sanitizeFetchInit(_u5);
          if (typeof _Vi === "string" || _Vi instanceof URL) {
            super(rewriteUrlForProxy(String(_Vi)), _d);
          } else {
            super(_Vi, _d);
          }
        }
      }
      window.Request = _C;
    } catch {}
  }
  const NATIVE_FETCH = window.fetch.bind(window);
  function trackFetchResponse(_Q2, _GV) {
    return _Q2.then(_ue => {
      try {
        if (ADBLOCK_ENABLED && _ue && _ue.headers && _ue.headers.get("x-nova-adblock") === "blocked") {
          notifyAdblockHit(_ue.headers.get("x-nova-adblock-host") || "ad-filter", "worker");
        } else if (_ue && _ue.status >= 400) {
          const _c0 = proxyUrlToVirtualUrl(_GV) || _GV;
          disabledTraceLog(`fetch ${_ue.status}`, _c0);
        }
      } catch {}
      return _ue;
    }, _Hz => {
      try {
        const _c0 = proxyUrlToVirtualUrl(_GV) || _GV;
        disabledTraceLog("fetch ERR", `${_Hz?.message || _Hz} @ ${_c0}`);
      } catch {}
      throw _Hz;
    });
  }
  window.fetch = function _rN(_Vi, _u5) {
    try {
      const _Ub = typeof _Vi === "string" || _Vi instanceof URL ? String(_Vi) : _Vi instanceof NATIVE_REQUEST ? NATIVE_REQUEST_URL_GETTER ? NATIVE_REQUEST_URL_GETTER.call(_Vi) : _Vi.url : "";
      if (ADBLOCK_ENABLED && _Ub) {
        const _e = getAdBlockMatch(_Ub, true);
        if (_e) {
          notifyAdblockHit(_e, "fetch");
          if (hasJsonAcceptHeader(_u5, _Vi instanceof NATIVE_REQUEST ? _Vi : null)) {
            return Promise.resolve(new Response("{}", {
              status: 200,
              headers: {
                "content-type": "application/json; charset=utf-8",
                "x-nova-adblock": "blocked",
                "x-nova-adblock-host": _e
              }
            }));
          }
          return Promise.resolve(new Response("", {
            status: 204,
            headers: {
              "x-nova-adblock": "blocked",
              "x-nova-adblock-host": _e
            }
          }));
        }
      }
      const _d = sanitizeFetchInit(_u5);
      if (typeof _Vi === "string" || _Vi instanceof URL) {
        const _CG = rewriteUrlForProxy(String(_Vi));
        return trackFetchResponse(NATIVE_FETCH(_CG, _d), _CG);
      }
      if (_Vi instanceof NATIVE_REQUEST) {
        const _l = _Ub;
        const _Zp = !_l.startsWith(ABSOLUTE_PROXY_PREFIX) && !_l.startsWith(PROXY_ORIGIN + "/__nova/");
        const _Ng = Boolean(_Vi.integrity);
        if (_Zp || _Ng) {
          const _CG = _Zp ? rewriteUrlForProxy(_l) : _l;
          const _uu = {
            ...(_d || {})
          };
          const _Ec = _uu.method || _Vi.method;
          const _b0 = _uu.body !== undefined ? _uu.body : ["GET", "HEAD"].includes(_Ec.toUpperCase()) ? undefined : _Vi.body;
          const _TJ = {
            method: _Ec,
            headers: _uu.headers || _Vi.headers,
            body: _b0,
            credentials: "same-origin",
            redirect: _uu.redirect || _Vi.redirect,
            signal: _uu.signal || _Vi.signal
          };
          if (typeof ReadableStream !== "undefined" && _b0 instanceof ReadableStream) {
            _TJ.duplex = "half";
          }
          const _LW = new NATIVE_REQUEST(_CG, _TJ);
          return trackFetchResponse(NATIVE_FETCH(_LW), _CG);
        }
        return trackFetchResponse(NATIVE_FETCH(_Vi, _d), _l);
      }
    } catch (_ry) {
      disabledTraceLog("fetch-wrap", _ry?.message || String(_ry));
    }
    return NATIVE_FETCH(_Vi, _u5);
  };
  try {
    if (typeof Response !== "undefined") {
      const _Ki = Object.getOwnPropertyDescriptor(Response.prototype, "url");
      if (_Ki && _Ki.get && _Ki.configurable) {
        Object.defineProperty(Response.prototype, "url", {
          configurable: true,
          enumerable: _Ki.enumerable,
          get() {
            const _dX = _Ki.get.call(this);
            return _dX && proxyUrlToVirtualUrl(_dX) || _dX;
          }
        });
      }
    }
  } catch {}
  const NATIVE_XHR_OPEN = XMLHttpRequest.prototype.open;
  {
    XMLHttpRequest.prototype.open = function _SI(_dk, _xo, ..._B8) {
      if (ADBLOCK_ENABLED) {
        const _e = getAdBlockMatch(_xo, true);
        if (_e) {
          notifyAdblockHit(_e, "xhr");
          return NATIVE_XHR_OPEN.call(this, "GET", "/__nova/ad-stub.js", ..._B8);
        }
        this.addEventListener("load", () => {
          try {
            if (this.getResponseHeader && this.getResponseHeader("x-nova-adblock") === "blocked") {
              notifyAdblockHit(this.getResponseHeader("x-nova-adblock-host") || "ad-filter", "worker");
            } else if (this.status >= 400) {
              disabledTraceLog(`XHR ${this.status}`, String(_xo || "").slice(0, 140));
            }
          } catch {}
        }, {
          once: true
        });
      }
      return NATIVE_XHR_OPEN.call(this, _dk, rewriteUrlForProxy(_xo), ..._B8);
    };
    try {
      const _vj = Object.getOwnPropertyDescriptor(XMLHttpRequest.prototype, "responseURL");
      if (_vj && _vj.get && _vj.configurable) {
        Object.defineProperty(XMLHttpRequest.prototype, "responseURL", {
          configurable: true,
          enumerable: _vj.enumerable,
          get() {
            const _dX = _vj.get.call(this);
            return _dX && proxyUrlToVirtualUrl(_dX) || _dX;
          }
        });
      }
    } catch {}
    if (navigator.sendBeacon) {
      const _mk = navigator.sendBeacon.bind(navigator);
      navigator.sendBeacon = function _MQ(_xo, _8) {
        if (ADBLOCK_ENABLED) {
          const _e = getAdBlockMatch(_xo, true);
          if (_e) {
            notifyAdblockHit(_e, "beacon");
            return true;
          }
        }
        return _mk(rewriteUrlForProxy(_xo), _8);
      };
    }
    if (typeof window.WebSocket === "function") {
      const _m = window.WebSocket;
      function _4(_xo, _ih) {
        const {
          proxyUrl: _Tl,
          virtualUrl: _rC
        } = rewriteWebSocketUrlForProxy(_xo);
        const _sS = _ih !== undefined ? new _m(_Tl, _ih) : new _m(_Tl);
        try {
          Object.defineProperty(_sS, "url", {
            configurable: true,
            enumerable: true,
            get() {
              return _rC;
            }
          });
        } catch {}
        return _sS;
      }
      _4.CONNECTING = _m.CONNECTING;
      _4.OPEN = _m.OPEN;
      _4.CLOSING = _m.CLOSING;
      _4.CLOSED = _m.CLOSED;
      _4.prototype = _m.prototype;
      window.WebSocket = _4;
    }
    if (typeof window.EventSource === "function") {
      const _o = window.EventSource;
      function _2(_xo, _Kk) {
        return new _o(rewriteUrlForProxy(_xo), _Kk);
      }
      _2.CONNECTING = _o.CONNECTING;
      _2.OPEN = _o.OPEN;
      _2.CLOSED = _o.CLOSED;
      _2.prototype = _o.prototype;
      window.EventSource = _2;
    }
    window.postMessage = function _xu(_TI, _wB, _yq) {
      let _zl = _wB;
      if (typeof _wB === "string" && _wB !== "*" && _wB !== "/") {
        try {
          const _Z4 = new URL(_wB);
          if (_Z4.protocol === "https:") {
            _zl = PROXY_ORIGIN;
          }
        } catch {}
      }
      if (_yq !== undefined) {
        return NATIVE_POST_MESSAGE(_TI, _zl, _yq);
      }
      return NATIVE_POST_MESSAGE(_TI, _zl);
    };
    try {
      const _CF = Object.getOwnPropertyDescriptor(MessageEvent.prototype, "origin");
      if (_CF && _CF.get && _CF.configurable) {
        Object.defineProperty(MessageEvent.prototype, "origin", {
          configurable: true,
          enumerable: _CF.enumerable,
          get() {
            const _Lv = _CF.get.call(this);
            if (_Lv === PROXY_ORIGIN) {
              try {
                const _Sm = this.source?.location?.href;
                const _c0 = _Sm && proxyUrlToVirtualUrl(_Sm);
                if (_c0) {
                  return new URL(_c0).origin;
                }
              } catch {}
              return getVirtualUrlObject().origin;
            }
            return _Lv;
          }
        });
      }
    } catch {}
  }
  for (const _IP of ["pushState", "replaceState"]) {
    const _yL = history[_IP];
    if (typeof _yL !== "function") {
      continue;
    }
    history[_IP] = function _fz(_fe, _TO, _xo) {
      let _CG = _xo;
      if (_xo !== undefined && _xo !== null && String(_xo) !== "") {
        _CG = rewriteUrlForProxy(String(_xo));
      }
      const _hF = _yL.call(this, _fe, _TO, _CG);
      notifyParentFrame("nova:url-change", {
        push: _IP === "pushState"
      });
      return _hF;
    };
  }
  const NATIVE_WINDOW_OPEN = window.open;
  window.open = function _CB(_xo, _PL, _ag) {
    if (_xo && !isNonProxyableUrl(String(_xo).trim())) {
      if (ADBLOCK_ENABLED) {
        const _e = getAdBlockMatch(String(_xo), true);
        if (_e) {
          notifyAdblockHit(_e, "popup");
          return null;
        }
      }
      const _wI = rewriteUrlForProxy(String(_xo));
      const _A1 = String(_PL || "").trim().toLowerCase();
      notifyParentFrame(_A1 === "_blank" || _A1 === "" ? "nova:open-tab" : "nova:navigate", {
        targetUrl: proxyUrlToVirtualUrl(_wI) || String(_xo)
      });
      return window;
    }
    return NATIVE_WINDOW_OPEN ? NATIVE_WINDOW_OPEN.call(this, _xo, _PL, _ag) : null;
  };
  if (typeof window.Worker === "function") {
    const _K = window.Worker;
    window.Worker = function _3(_S4, _Kk) {
      const _wI = _S4 instanceof URL ? rewriteUrlForProxy(_S4.href) : rewriteUrlForProxy(_S4);
      return new _K(_wI, _Kk);
    };
    window.Worker.prototype = _K.prototype;
  }
  const URL_ATTRIBUTE_NAMES = new Set(["src", "href", "action", "formaction", "poster"]);
  const NATIVE_SET_ATTRIBUTE = Element.prototype.setAttribute;
  Element.prototype.setAttribute = function _qQ(_OI, _Ln) {
    const _Wt = String(_OI).toLowerCase();
    if (_Wt === "integrity" || _Wt === "nonce") {
      return;
    }
    if (_Wt === "srcset") {
      return NATIVE_SET_ATTRIBUTE.call(this, _OI, rewriteSrcsetForProxy(String(_Ln)));
    }
    if (URL_ATTRIBUTE_NAMES.has(_Wt)) {
      if (ADBLOCK_ENABLED && _Wt === "src") {
        const _WY = this.tagName?.toLowerCase();
        if (_WY === "script" || _WY === "iframe" || _WY === "img") {
          const _e = getAdBlockMatch(_Ln, true);
          if (_e) {
            notifyAdblockHit(_e, _WY);
            if (_WY === "script") {
              return NATIVE_SET_ATTRIBUTE.call(this, _OI, "/__nova/ad-stub.js");
            }
            if (_WY === "img") {
              NATIVE_SET_ATTRIBUTE.call(this, "data-nova-ad-hidden", "1");
              return NATIVE_SET_ATTRIBUTE.call(this, _OI, TRANSPARENT_PIXEL_DATA_URL);
            }
            if (_WY === "iframe") {
              NATIVE_SET_ATTRIBUTE.call(this, "data-nova-ad-hidden", "1");
              return NATIVE_SET_ATTRIBUTE.call(this, _OI, "about:blank");
            }
          }
        }
      }
      return NATIVE_SET_ATTRIBUTE.call(this, _OI, rewriteUrlForProxy(_Ln));
    }
    return NATIVE_SET_ATTRIBUTE.call(this, _OI, _Ln);
  };
  function patchElementUrlProperty(_t, _k2, _Xu = false, _Gi = false) {
    if (!_t || !_t.prototype) {
      return;
    }
    const _V = Object.getOwnPropertyDescriptor(_t.prototype, _k2);
    if (!_V || !_V.set || !_V.configurable) {
      return;
    }
    Object.defineProperty(_t.prototype, _k2, {
      configurable: true,
      enumerable: _V.enumerable,
      get: _Gi && _V.get ? function _IK() {
        const _dX = _V.get.call(this);
        return _dX && proxyUrlToVirtualUrl(_dX) || _dX;
      } : _V.get,
      set(_e8) {
        if (ADBLOCK_ENABLED && !_Xu && _k2 === "src") {
          const _WY = this.tagName?.toLowerCase();
          if (_WY === "script" || _WY === "iframe" || _WY === "img") {
            const _e = getAdBlockMatch(_e8, true);
            if (_e) {
              notifyAdblockHit(_e, _WY);
              if (_WY === "script") {
                return _V.set.call(this, "/__nova/ad-stub.js");
              }
              if (_WY === "img") {
                NATIVE_SET_ATTRIBUTE.call(this, "data-nova-ad-hidden", "1");
                return _V.set.call(this, TRANSPARENT_PIXEL_DATA_URL);
              }
              if (_WY === "iframe") {
                NATIVE_SET_ATTRIBUTE.call(this, "data-nova-ad-hidden", "1");
                return _V.set.call(this, "about:blank");
              }
            }
          }
        }
        const _fW = _Xu ? rewriteSrcsetForProxy(String(_e8)) : rewriteUrlForProxy(_e8);
        return _V.set.call(this, _fW);
      }
    });
  }
  function neutralizeProperty(_t, _k2) {
    if (!_t || !_t.prototype) {
      return;
    }
    const _V = Object.getOwnPropertyDescriptor(_t.prototype, _k2);
    if (!_V || !_V.configurable) {
      return;
    }
    Object.defineProperty(_t.prototype, _k2, {
      configurable: true,
      enumerable: _V.enumerable,
      get() {
        return "";
      },
      set() {}
    });
  }
  {
    neutralizeProperty(window.HTMLScriptElement, "integrity");
    neutralizeProperty(window.HTMLLinkElement, "integrity");
    patchElementUrlProperty(window.HTMLScriptElement, "src", false, true);
    patchElementUrlProperty(window.HTMLImageElement, "src");
    patchElementUrlProperty(window.HTMLImageElement, "srcset", true);
    patchElementUrlProperty(window.HTMLLinkElement, "href", false, true);
  }
  {
    patchElementUrlProperty(window.HTMLFormElement, "action");
    patchElementUrlProperty(window.HTMLIFrameElement, "src", false, true);
    patchElementUrlProperty(window.HTMLMediaElement, "src");
    patchElementUrlProperty(window.HTMLVideoElement, "poster");
    patchElementUrlProperty(window.HTMLSourceElement, "src");
    patchElementUrlProperty(window.HTMLSourceElement, "srcset", true);
  }
  if (window.HTMLAnchorElement?.prototype) {
    const _N = Object.getOwnPropertyDescriptor(HTMLAnchorElement.prototype, "href");
    if (_N && _N.get && _N.set && _N.configurable) {
      const _Z6 = _DN => {
        const _dX = _N.get.call(_DN);
        const _BG = proxyUrlToVirtualUrl(_dX);
        if (!_BG) {
          return null;
        }
        try {
          return new URL(_BG);
        } catch {
          return null;
        }
      };
      Object.defineProperty(HTMLAnchorElement.prototype, "href", {
        configurable: true,
        enumerable: _N.enumerable,
        get() {
          const _dX = _N.get.call(this);
          return proxyUrlToVirtualUrl(_dX) || _dX;
        },
        set(_e8) {
          return _N.set.call(this, rewriteUrlForProxy(_e8));
        }
      });
      for (const _cR of ["origin", "protocol", "host", "hostname", "port", "pathname", "search", "hash"]) {
        const _E = Object.getOwnPropertyDescriptor(HTMLAnchorElement.prototype, _cR);
        if (!_E || !_E.get || !_E.configurable) {
          continue;
        }
        Object.defineProperty(HTMLAnchorElement.prototype, _cR, {
          configurable: true,
          enumerable: _E.enumerable,
          get() {
            const _FP = _Z6(this);
            return _FP ? _FP[_cR] : _E.get.call(this);
          },
          set: _E.set
        });
      }
    }
  }
  function rewriteElementUrls(_SU) {
    if (!_SU || _SU.nodeType !== 1) {
      return;
    }
    const _ks = [_SU, ...(_SU.querySelectorAll ? _SU.querySelectorAll("a[href], form[action], img[src], img[srcset], iframe[src], video[src], video[poster], audio[src], source[src], source[srcset], link[href], script[src]") : [])];
    for (const _DN of _ks) {
      const _WY = _DN.tagName?.toLowerCase();
      if (!_WY) {
        continue;
      }
      if ((_WY === "a" || _WY === "link") && _DN.hasAttribute("href")) {
        const _Gq = _DN.getAttribute("href");
        const _fW = rewriteUrlForProxy(_Gq);
        if (_fW !== _Gq) {
          NATIVE_SET_ATTRIBUTE.call(_DN, "href", _fW);
        }
      }
      if (_WY === "form" && _DN.hasAttribute("action")) {
        const _Gq = _DN.getAttribute("action");
        const _fW = rewriteUrlForProxy(_Gq);
        if (_fW !== _Gq) {
          NATIVE_SET_ATTRIBUTE.call(_DN, "action", _fW);
        }
      }
      if ((_WY === "script" || _WY === "link") && _DN.hasAttribute("integrity")) {
        _DN.removeAttribute("integrity");
      }
      if ((_WY === "img" || _WY === "iframe" || _WY === "video" || _WY === "audio" || _WY === "source" || _WY === "script") && _DN.hasAttribute("src")) {
        const _Gq = _DN.getAttribute("src");
        const _fW = rewriteUrlForProxy(_Gq);
        if (_fW !== _Gq) {
          NATIVE_SET_ATTRIBUTE.call(_DN, "src", _fW);
        }
      }
      if ((_WY === "img" || _WY === "source") && _DN.hasAttribute("srcset")) {
        const _Gq = _DN.getAttribute("srcset");
        const _fW = rewriteSrcsetForProxy(_Gq);
        if (_fW !== _Gq) {
          NATIVE_SET_ATTRIBUTE.call(_DN, "srcset", _fW);
        }
      }
      if (_WY === "video" && _DN.hasAttribute("poster")) {
        const _Gq = _DN.getAttribute("poster");
        const _fW = rewriteUrlForProxy(_Gq);
        if (_fW !== _Gq) {
          NATIVE_SET_ATTRIBUTE.call(_DN, "poster", _fW);
        }
      }
    }
    if (ADBLOCK_ENABLED && COSMETIC_FILTERING_ENABLED) {
      applyCosmeticAdFiltering(_SU);
    }
  }
  function hideAdElement(_DN, _vi) {
    if (!_DN || _DN.nodeType !== 1 || _DN.getAttribute("data-nova-ad-hidden") === "1") {
      return;
    }
    {
      NATIVE_SET_ATTRIBUTE.call(_DN, "data-nova-ad-hidden", "1");
      notifyAdblockHit(_vi, "cosmetic");
      try {
        const _us = _DN.parentElement;
        if (_us && _us !== document.body && _us !== document.documentElement) {
          const _jf = (_us.id || "").toLowerCase();
          const _iw = typeof _us.className === "string" ? _us.className.toLowerCase() : "";
          const _rd = /(?:^|[_-])(ads?|adspace|adslot|adbox|adunit|adwrap|imobile|nend|fluct|geniee|microad|adstir|zucks|yads|gpt|banner[_-]?ad|pr[_-]?box)(?:$|[_-])/i.test(_jf + " " + _iw);
          if (_rd && _us.children.length <= 2 && (_us.innerText || "").trim().length <= 16) {
            NATIVE_SET_ATTRIBUTE.call(_us, "data-nova-ad-hidden", "1");
          }
        }
      } catch {}
    }
  }
  function applyCosmeticAdFiltering(_SU) {
    if (!ADBLOCK_ENABLED || !COSMETIC_FILTERING_ENABLED || !_SU || _SU.nodeType !== 1) {
      return;
    }
    try {
      const _ie = [];
      if (_SU.matches?.("iframe, ins, a, img, div, section, aside")) {
        _ie.push(_SU);
      }
      if (_SU.querySelectorAll) {
        _SU.querySelectorAll("iframe[src], a[href], img[src], ins.adsbygoogle, [id^='div-gpt-ad-'], [id^='imobile_'], [id^='nend_'], [id^='geniee_'], [id^='microad_'], [id^='adstir_'], [id^='zucks_'], [id^='yads'], [id^='logly-lift'], [id^='taboola-'], .OUTBRAIN, ._popIn_recommend").forEach(_G4 => _ie.push(_G4));
      }
      for (const _DN of _ie) {
        if (_DN.getAttribute("data-nova-ad-hidden") === "1") {
          continue;
        }
        const _WY = _DN.tagName?.toLowerCase();
        if (_WY === "iframe") {
          const _xd = _DN.getAttribute("src") || "";
          const _He = getAdBlockMatch(_xd, true);
          if (_He) {
            NATIVE_SET_ATTRIBUTE.call(_DN, "src", "about:blank");
            hideAdElement(_DN, _He);
          }
          continue;
        }
        if (_WY === "img") {
          const _xd = _DN.getAttribute("src") || "";
          const _He = getAdBlockMatch(_xd, true);
          if (_He) {
            NATIVE_SET_ATTRIBUTE.call(_DN, "src", TRANSPARENT_PIXEL_DATA_URL);
            hideAdElement(_DN, _He);
          }
          continue;
        }
        if (_WY === "a") {
          const _Lf = _DN.getAttribute("href") || "";
          const _He = getAdBlockMatch(_Lf, false);
          if (_He) {
            const _QP = Boolean(_DN.querySelector("img, picture, canvas, svg"));
            const _ZR = (_DN.textContent || "").trim().length <= 40;
            if (_QP || _ZR) {
              hideAdElement(_DN, _He);
            }
          }
          continue;
        }
        if (_WY === "ins" || _WY === "div" || _WY === "section" || _WY === "aside") {
          const _Yt = _DN.id || "";
          if (/^(?:div-gpt-ad-|imobile_|nend_|geniee_|microad_|adstir_|zucks_|yads|logly-lift|taboola-)/i.test(_Yt) || _DN.classList?.contains("adsbygoogle") || _DN.classList?.contains("OUTBRAIN") || _DN.classList?.contains("_popIn_recommend")) {
            hideAdElement(_DN, _Yt || _DN.className?.toString().slice(0, 32) || "ad-slot");
          }
        }
      }
      if (STRICT_ADBLOCK_MODE && _SU === document.body) {
        document.querySelectorAll("body > div, body > a").forEach(_DN => {
          if (_DN.getAttribute("data-nova-ad-hidden") === "1") {
            return;
          }
          const _HJ = getComputedStyle(_DN);
          const _m8 = Number(_HJ.zIndex) || 0;
          if (_HJ.position === "fixed" && _m8 >= 9999) {
            const _x6 = _DN.getBoundingClientRect();
            const _9 = _x6.width >= window.innerWidth * 0.85 && _x6.height >= window.innerHeight * 0.85;
            const _uY = (_DN.innerText || "").trim().length === 0;
            const _w7 = Number(_HJ.opacity) < 0.1 || _HJ.backgroundColor === "rgba(0, 0, 0, 0)";
            if (_9 && _uY && _w7) {
              hideAdElement(_DN, "clickjack-overlay");
            }
          }
        });
      }
    } catch {}
  }
  function shouldAllowNavigationBounce(_Qw) {
    try {
      if (!RAW_SESSION_STORAGE) {
        return true;
      }
      const _Ci = "__nova_nav_bounces";
      const _i4 = Date.now();
      const _lN = JSON.parse(RAW_SESSION_STORAGE.getItem(_Ci) || "[]");
      const _RQ = Array.isArray(_lN) ? _lN.filter(_Sg => _Sg && _Sg.h === _Qw && _i4 - _Sg.t < 3500) : [];
      if (_RQ.length >= 6) {
        return false;
      }
      _RQ.push({
        h: _Qw,
        t: _i4
      });
      RAW_SESSION_STORAGE.setItem(_Ci, JSON.stringify(_RQ));
      return true;
    } catch {
      return true;
    }
  }
  {
    try {
      if (window.navigation && typeof window.navigation.addEventListener === "function") {
        window.navigation.addEventListener("navigate", _gp => {
          try {
            const _h = _gp.destination?.url;
            if (!_h || isNonProxyableUrl(_h)) {
              return;
            }
            const _Dq = _gp.navigationType || "";
            if (_Dq === "traverse") {
              return;
            }
            if (_gp.hashChange) {
              return;
            }
            const _n = new URL(_h);
            const _ny = _n.origin.toLowerCase() === PROXY_ORIGIN.toLowerCase();
            if (_Dq === "reload") {
              if (!_gp.userInitiated && !hasRecentUserGesture() && _gp.cancelable) {
                const _KZ = proxyUrlToVirtualUrl(_h) || getVirtualUrl();
                if (!shouldAllowNavigation(_KZ, "reload")) {
                  _gp.preventDefault();
                  return;
                }
              }
              return;
            }
            if (_ny) {
              if (isProxyInternalPath(_n.pathname)) {
                const _KZ = proxyUrlToVirtualUrl(_h) || "";
                if (!_gp.userInitiated && !hasRecentUserGesture() && _gp.cancelable && _KZ) {
                  if (_KZ === getVirtualUrl() || isPassiveSignInUrl(_KZ)) {
                    if (!shouldAllowNavigation(_KZ, "nav-same")) {
                      _gp.preventDefault();
                      return;
                    }
                  }
                }
                return;
              }
              if (_gp.formData) {
                notifyParentFrame("nova:trace", {
                  event: "nav-api-post-rel",
                  detail: _h.slice(0, 140)
                });
                return;
              }
              if (_gp.cancelable) {
                _gp.preventDefault();
                const _Pg = rewriteUrlForProxy(`${_n.pathname}${_n.search}${_n.hash}`);
                const _MH = proxyUrlToVirtualUrl(_Pg) || _h;
                if (!_gp.userInitiated && !shouldAllowNavigation(_MH, "nav-rel")) {
                  return;
                }
                notifyParentFrame("nova:trace", {
                  event: "nav-api-caught-rel",
                  detail: `${_n.pathname}${_n.search} -> ${_Pg.slice(0, 120)}`
                });
                queueMicrotask(() => {
                  if (_Dq === "replace") {
                    location.replace(_Pg);
                  } else {
                    location.assign(_Pg);
                  }
                });
              }
              return;
            }
            if (_n.protocol === "https:") {
              if (_gp.formData) {
                notifyParentFrame("nova:trace", {
                  event: "nav-api-post-ext",
                  detail: _h.slice(0, 160)
                });
                return;
              }
              notifyParentFrame("nova:trace", {
                event: _gp.cancelable ? "nav-api-shielded" : "nav-api-escaped",
                detail: `${_Dq || "?"} ${_h.slice(0, 160)}`
              });
              if (_gp.cancelable) {
                _gp.preventDefault();
                if (!_gp.userInitiated && !shouldAllowNavigation(_h, "nav-ext")) {
                  return;
                }
                if (!shouldAllowNavigationBounce(_n.hostname)) {
                  notifyParentFrame("nova:trace", {
                    event: "nav-api-loop-stopped",
                    detail: `リダイレクトループを自動停止しました: ${_h.slice(0, 180)} (len=${_h.length})`
                  });
                  return;
                }
                const _cp = rewriteUrlForProxy(_h);
                queueMicrotask(() => {
                  if (_Dq === "replace") {
                    location.replace(_cp);
                  } else {
                    location.assign(_cp);
                  }
                });
              }
            }
          } catch {}
        });
      }
    } catch {}
    try {
      if (window.HTMLFormElement?.prototype) {
        const _hA = _tU => {
          try {
            const _n9 = _tU.getAttribute("action");
            if (_n9) {
              const _TT = rewriteUrlForProxy(_n9);
              if (_TT !== _n9) {
                NATIVE_SET_ATTRIBUTE.call(_tU, "action", _TT);
              }
            }
            const _DC = (_tU.getAttribute("target") || "").trim().toLowerCase();
            if (_DC === "_top" || _DC === "_parent") {
              NATIVE_SET_ATTRIBUTE.call(_tU, "target", "_self");
            }
          } catch {}
        };
        const _SF = HTMLFormElement.prototype.submit;
        if (typeof _SF === "function") {
          HTMLFormElement.prototype.submit = function _kW() {
            _hA(this);
            return _SF.call(this);
          };
        }
        const _V7 = HTMLFormElement.prototype.requestSubmit;
        if (typeof _V7 === "function") {
          HTMLFormElement.prototype.requestSubmit = function _Ud(_ei) {
            _hA(this);
            return _ei !== undefined ? _V7.call(this, _ei) : _V7.call(this);
          };
        }
      }
    } catch {}
    window.addEventListener("pagehide", () => notifyParentFrame("nova:trace", {
      event: "pagehide",
      detail: getVirtualUrl()
    }));
    window.addEventListener("popstate", () => notifyParentFrame("nova:url-change", {
      push: false
    }));
    window.addEventListener("hashchange", () => notifyParentFrame("nova:url-change", {
      push: false
    }));
  }
  function getFaviconUrl() {
    try {
      const _Bu = document.querySelector("link[rel~=\"icon\"][href], link[rel=\"apple-touch-icon\"][href]");
      if (_Bu) {
        const _Lf = _Bu.getAttribute("href");
        if (_Lf && !isNonProxyableUrl(_Lf)) {
          return new URL(_Lf, PROXY_ORIGIN).href;
        }
      }
      const _he = getVirtualHostname();
      if (_he) {
        return `${PROXY_ORIGIN}${PROXY_PREFIX}${encodeProxyHostname(_he)}/favicon.ico`;
      }
    } catch {}
    return "";
  }
  window.addEventListener("DOMContentLoaded", () => {
    {
      notifyParentFrame("nova:meta", {
        favicon: getFaviconUrl()
      });
      if (ADBLOCK_ENABLED && COSMETIC_FILTERING_ENABLED) {
        applyCosmeticAdFiltering(document.body);
        setTimeout(() => applyCosmeticAdFiltering(document.body), 800);
        setTimeout(() => applyCosmeticAdFiltering(document.body), 2500);
      }
      if (typeof MutationObserver === "function") {
        const _Ls = document.querySelector("title");
        if (_Ls) {
          new MutationObserver(() => notifyParentFrame("nova:title-change")).observe(_Ls, {
            childList: true,
            subtree: true,
            characterData: true
          });
        }
        const _OA = new MutationObserver(_QE => {
          for (const _wS of _QE) {
            for (const _S7 of _wS.addedNodes) {
              if (_S7.nodeType === 1) {
                rewriteElementUrls(_S7);
              }
            }
          }
        });
        if (document.head) {
          _OA.observe(document.head, {
            childList: true,
            subtree: true
          });
        }
        if (document.body) {
          _OA.observe(document.body, {
            childList: true,
            subtree: true
          });
        }
      }
    }
  });
})();

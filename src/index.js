// Deobfuscated from mangandade-hub/Nova-Proxy (src/index.js).
// Original copyright: 満俺電池. License: Custom Non-Commercial Copyleft License (see LICENSE).
// String-array/XOR decoding reversed; behavior unchanged.
const MAX_HTML_BYTES = 2097152;
const MAX_CSS_BYTES = 524288;
const MAX_JS_BYTES = 131072;
const MAX_INLINE_SCRIPT_BYTES = 262144;
const MAX_REQUEST_BODY_BYTES = 2097152;
const MAX_TARGET_URL_LENGTH = 16384;
const SAFE_PROXY_PREFIX = "/p/https/";
const JS_PROXY_PREFIX = "/p/js/https/";
const WS_PROXY_PREFIX = "/p/ws/https/";
const NOVA_PROXY_VERSION = "2.0.3";
const DEFAULT_USER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
const DEFAULT_ADBLOCK_LIST_URL = "https://adguardteam.github.io/HostlistsRegistry/assets/filter_1.txt";
const ADBLOCK_LIST_CACHE_TTL_MS = 21600000;
const ADBLOCK_LIST_FAILURE_RETRY_MS = 300000;
const MAX_ADBLOCK_DECISION_CACHE_SIZE = 10000;
const MAX_ADBLOCK_FILTER_CHECKS_PER_PAGE = 24;
const MAX_MANIFEST_BYTES = 524288;
const USER_AGENT_PRESETS = {
  "win-chrome": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36",
  "mac-safari": "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_7_4) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.3 Safari/605.1.15",
  android: "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Mobile Safari/537.36",
  iphone: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_3 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.3 Mobile/15E148 Safari/604.1"
};
const MULTI_PART_PUBLIC_SUFFIXES = new Set(["co.jp", "ne.jp", "or.jp", "go.jp", "ac.jp", "ed.jp", "gr.jp", "lg.jp", "ad.jp", "co.uk", "org.uk", "ac.uk", "gov.uk", "me.uk", "com.au", "net.au", "org.au", "edu.au", "gov.au", "co.kr", "or.kr", "ne.kr", "go.kr", "ac.kr", "com.cn", "net.cn", "org.cn", "gov.cn", "edu.cn", "com.tw", "org.tw", "edu.tw", "gov.tw", "com.br", "org.br", "net.br", "gov.br", "com.hk", "co.nz", "co.in", "co.za", "co.id", "com.sg", "com.mx", "com.tr"]);
const TRANSPARENT_GIF_BYTES = new Uint8Array([71, 73, 70, 56, 57, 97, 1, 0, 1, 0, 128, 0, 0, 0, 0, 0, 255, 255, 255, 33, 249, 4, 1, 0, 0, 0, 0, 44, 0, 0, 0, 0, 1, 0, 1, 0, 0, 2, 2, 68, 1, 0, 59]);
const STRIPPED_REQUEST_HEADERS = new Set(["host", "origin", "referer", "cookie", "connection", "keep-alive", "proxy-authenticate", "proxy-authorization", "te", "trailer", "transfer-encoding", "upgrade", "content-length", "accept-encoding", "x-real-ip", "true-client-ip", "via", "forwarded"]);
const STRIPPED_RESPONSE_HEADERS = new Set(["set-cookie", "content-security-policy", "content-security-policy-report-only", "x-frame-options", "strict-transport-security", "cross-origin-opener-policy", "cross-origin-embedder-policy", "cross-origin-resource-policy", "x-content-type-options", "content-encoding", "content-length", "transfer-encoding", "connection", "keep-alive", "alt-svc", "report-to", "nel", "refresh"]);
const SAFE_MODE_CSP = ["default-src 'none'", "script-src 'none'", "style-src 'self' 'unsafe-inline'", "img-src 'self' data: blob:", "font-src 'self' data:", "media-src 'self' blob:", "connect-src 'none'", "frame-src 'none'", "object-src 'none'", "form-action 'self'", "base-uri 'none'", "frame-ancestors 'self'"].join("; ");
function buildJsModeCsp(_wf) {
  const _MU = _wf.replace(/^http/i, "ws");
  return ["default-src 'self' data: blob:", "script-src 'self' 'unsafe-inline' 'unsafe-eval' blob:", "style-src 'self' 'unsafe-inline' blob:", "img-src 'self' data: blob:", "font-src 'self' data: blob:", "media-src 'self' data: blob:", `connect-src 'self' ${_MU} data: blob:`, "worker-src 'self' blob:", "frame-src 'self' data: blob:", "object-src 'none'", "form-action 'self'", "base-uri 'none'", "frame-ancestors 'self'"].join("; ");
}
const X_ROBOTS_TAG_VALUE = "noindex, nofollow, noarchive, nosnippet";
function jsonResponse(_l6, _vK = 200) {
  return new Response(JSON.stringify(_l6), {
    status: _vK,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
      "x-robots-tag": X_ROBOTS_TAG_VALUE
    }
  });
}
function escapeHtml(_RN) {
  return String(_RN).replace(/[&<>"']/g, _up => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "\"": "&quot;",
    "'": "&#39;"
  })[_up]);
}
function getCookieValue(_om, _lC) {
  if (!_om) {
    return null;
  }
  for (const _Un of _om.split(";")) {
    const _vO = _Un.trim();
    const _UL = _vO.indexOf("=");
    if (_UL <= 0) {
      continue;
    }
    if (_vO.slice(0, _UL).trim() === _lC) {
      return _vO.slice(_UL + 1).trim();
    }
  }
  return null;
}
class ProxyError extends Error {
  constructor(_mU, _vK = 400) {
    super(_mU);
    this.status = _vK;
  }
}
async function hashAccessKey(_tJ) {
  const _l6 = new TextEncoder().encode(`nova-proxy-auth-v1:${_tJ}`);
  const _Kg = await crypto.subtle.digest("SHA-256", _l6);
  return [...new Uint8Array(_Kg)].map(_fc => _fc.toString(16).padStart(2, "0")).join("");
}
function timingSafeEqual(_i, _fc) {
  if (typeof _i !== "string" || typeof _fc !== "string" || _i.length !== _fc.length) {
    return false;
  }
  let _Om = 0;
  for (let _Sk = 0; _Sk < _i.length; _Sk++) {
    _Om |= _i.charCodeAt(_Sk) ^ _fc.charCodeAt(_Sk);
  }
  return _Om === 0;
}
async function isAuthenticated(_CH, _xw) {
  const _Yt = typeof _xw.NOVA_ACCESS_KEY === "string" ? _xw.NOVA_ACCESS_KEY.trim() : "";
  if (!_Yt) {
    return true;
  }
  const _YQ = getCookieValue(_CH.headers.get("cookie"), "__nova_auth");
  if (!_YQ) {
    return false;
  }
  const _yO = await hashAccessKey(_Yt);
  return timingSafeEqual(_YQ, _yO);
}
function renderAuthPageHtml(_QE = "") {
  const _r9 = _QE ? `<p style="color:#ff8f8f;font-size:13px;margin:0 0 14px">${escapeHtml(_QE)}</p>` : "";
  return `<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex, nofollow"><title>NOVA Proxy — 認証</title></head><body style="margin:0;min-height:100vh;display:grid;place-items:center;background:radial-gradient(ellipse at 50% 0%,#1a2740 0,#0b0e14 60%);color:#e9edf5;font:15px/1.6 Inter,system-ui,sans-serif"><form method="POST" action="/api/auth" style="width:min(380px,90vw);background:#121823;border:1px solid #303b4e;border-radius:16px;padding:28px;box-shadow:0 24px 70px #0008"><div style="display:flex;align-items:center;gap:10px;font-weight:800;letter-spacing:2px;margin-bottom:14px"><span style="display:grid;place-items:center;width:30px;height:30px;border-radius:9px;background:linear-gradient(135deg,#68a9ff,#7b70ff);color:#07101d;font-weight:900">N</span><span>NOVA <b style="color:#7db8ff">PROXY</b></span></div><p style="color:#91a0b8;font-size:13px;margin:0 0 18px">このNOVA Proxyはアクセスキーで保護されています。パスコードを入力してください。</p>${_r9}<input type="password" name="key" required autofocus placeholder="アクセスキーを入力" style="width:100%;box-sizing:border-box;padding:11px 12px;border-radius:8px;border:1px solid #43536d;background:#111925;color:#fff;margin-bottom:12px;outline:none"><button type="submit" style="width:100%;padding:11px;border:0;border-radius:8px;background:#78b4ff;color:#07101b;font-weight:800;cursor:pointer">ログイン</button></form></body></html>`;
}
async function handleAuthRequest(_CH, _xw) {
  const _Yt = typeof _xw.NOVA_ACCESS_KEY === "string" ? _xw.NOVA_ACCESS_KEY.trim() : "";
  if (!_Yt) {
    return Response.redirect(new URL("/", _CH.url).toString(), 302);
  }
  if (_CH.method === "GET") {
    return new Response(renderAuthPageHtml(), {
      status: 200,
      headers: {
        "content-type": "text/html; charset=utf-8",
        "cache-control": "no-store",
        "x-robots-tag": X_ROBOTS_TAG_VALUE
      }
    });
  }
  if (_CH.method !== "POST") {
    return new Response("Method not allowed", {
      status: 405
    });
  }
  let _eQ = "";
  try {
    const _JH = await _CH.formData();
    _eQ = String(_JH.get("key") || "").trim();
  } catch {
    _eQ = "";
  }
  if (!timingSafeEqual(_eQ, _Yt)) {
    return new Response(renderAuthPageHtml("アクセスキーが正しくありません。"), {
      status: 401,
      headers: {
        "content-type": "text/html; charset=utf-8",
        "cache-control": "no-store",
        "x-robots-tag": X_ROBOTS_TAG_VALUE
      }
    });
  }
  const _y6 = await hashAccessKey(_Yt);
  const _r2 = new URL(_CH.url).protocol === "https:";
  return new Response(null, {
    status: 302,
    headers: {
      location: "/",
      "set-cookie": `__nova_auth=${_y6}; Path=/; HttpOnly; SameSite=Lax; Max-Age=2592000${_r2 ? "; Secure" : ""}`,
      "cache-control": "no-store"
    }
  });
}
function allowsAllHosts(_xw) {
  if (typeof _xw.ALLOWED_HOSTS === "string" && _xw.ALLOWED_HOSTS.trim()) {
    return _xw.ALLOWED_HOSTS.trim() === "*";
  }
  if (typeof _xw.ALLOW_ALL_HOSTS === "string" && _xw.ALLOW_ALL_HOSTS.trim().toLowerCase() === "false") {
    return false;
  }
  return true;
}
function getAllowedHosts(_xw) {
  if (typeof _xw.ALLOWED_HOSTS !== "string" || !_xw.ALLOWED_HOSTS.trim() || _xw.ALLOWED_HOSTS.trim() === "*") {
    return [];
  }
  return [...new Set(_xw.ALLOWED_HOSTS.split(",").map(_RN => _RN.trim().toLowerCase().replace(/^\.+|\.+$/g, "")).filter(Boolean))];
}
function isHostAllowed(_rJ, _xw) {
  if (allowsAllHosts(_xw)) {
    return true;
  }
  return getAllowedHosts(_xw).some(_Fw => _rJ === _Fw || _rJ.endsWith(`.${_Fw}`));
}
function isValidCookieDomain(_Gc) {
  if (!_Gc || !_Gc.includes(".")) {
    return false;
  }
  if (MULTI_PART_PUBLIC_SUFFIXES.has(_Gc)) {
    return false;
  }
  return true;
}
function validateTargetUrl(_x1, _xw, _gh = "") {
  if (typeof _x1 !== "string" || !_x1) {
    throw new ProxyError("URLが指定されていません。", 400);
  }
  if (_x1.length > MAX_TARGET_URL_LENGTH) {
    throw new ProxyError(`URLが長すぎるため表示できません。`, 400);
  }
  let _rp;
  {
    try {
      _rp = new URL(_x1);
    } catch {
      throw new ProxyError("正しいURLを入力してください。", 400);
    }
    if (_rp.protocol !== "https:") {
      throw new ProxyError("安全のためHTTPSのURLのみ利用できます。", 400);
    }
    if (_rp.username || _rp.password) {
      throw new ProxyError("ユーザー情報を含むURLは利用できません。", 400);
    }
    if (_rp.port && _rp.port !== "443") {
      throw new ProxyError("標準HTTPSポート以外は利用できません。", 400);
    }
  }
  const _rJ = _rp.hostname.toLowerCase().replace(/\.$/, "");
  const _fw = /^\d{1,3}(\.\d{1,3}){3}$/.test(_rJ) || /^\d+$/.test(_rJ) || /^0x[0-9a-f]+$/i.test(_rJ) || _rJ.startsWith("[") || _rJ.includes(":");
  const _Oz = /\.(localhost|local|internal|lan|home|arpa|localdomain|intranet|corp)$/i.test(_rJ);
  const _jl = Boolean(_gh) && _rJ === _gh.toLowerCase().replace(/\.$/, "");
  if (!_rJ || !_rJ.includes(".") || _rJ.includes("..") || _fw || _Oz || _rJ === "localhost" || _jl || !isHostAllowed(_rJ, _xw)) {
    throw new ProxyError(_jl ? "このプロキシ自身へのアクセスは許可されていません。" : `このドメインにはアクセスできません: ${_rJ || "(空)"}`, 403);
  }
  _rp.hash = "";
  return _rp;
}
const BUILTIN_AD_HOSTS = new Set(["doubleclick.net", "googlesyndication.com", "googleadservices.com", "adservice.google.com", "adservice.google.co.jp", "pagead2.googlesyndication.com", "tpc.googlesyndication.com", "fundingchoicesmessages.google.com", "imasdk.googleapis.com", "2mdn.net", "google-analytics.com", "googletagmanager.com", "googletagservices.com", "i-mobile.co.jp", "imobile.co.jp", "nend.net", "fluct.jp", "adingo.jp", "microad.jp", "microad.net", "geniee.jp", "genieesspv.jp", "gsspcln.jp", "gsspat.jp", "gssprt.jp", "ad-stir.com", "logly.co.jp", "popin.cc", "uzou.jp", "taxel.jp", "socdm.com", "ad-generation.jp", "yads.c.yimg.jp", "yads.yahoo.co.jp", "fout.jp", "impact-ad.jp", "adtdp.com", "zucks.net", "zucks.co.jp", "maist.jp", "glossom.co.jp", "ladsp.com", "mediad2.jp", "ad-v.jp", "adm.shinobi.jp", "st.shinobi.jp", "ad.a8.net", "px.a8.net", "h.accesstrade.net", "ad.jp.ap.valuecommerce.com", "ck.jp.ap.valuecommerce.com", "t.afi-b.com", "felmat.net", "ad.dmm.com", "kauli.net", "kau.li", "bypass.jp", "astrsk.net", "speee-ad.akamaized.net", "amoad.com", "fivecdm.com", "adcrops.net", "polymorphicads.jp", "fam-8.net", "d-markets.net", "adingo.jp.eimg.jp", "im-apps.net", "iogous.com", "ad-cloud.jp", "ad-nex.com", "aladdin.genieesspv.jp", "js.gsspcln.jp", "xml.affiliate.rakuten.co.jp", "grp01.ias.rakuten.co.jp", "a.moshimo.com", "i.moshimo.com", "ad.trafficgate.net", "click.linksynergy.com", "ad.linksynergy.com", "j-a-net.jp", "admatrix.jp", "scaleout.jp", "n.pc.yads.yahoo.co.jp", "s.yimg.jp/images/listing", "criteo.com", "criteo.net", "taboola.com", "taboolasyndication.com", "outbrain.com", "outbrainimg.com", "mgid.com", "revcontent.com", "adnxs.com", "rubiconproject.com", "pubmatic.com", "openx.net", "casalemedia.com", "sharethrough.com", "33across.com", "smartadserver.com", "teads.tv", "moatads.com", "amazon-adsystem.com", "adsrvr.org", "adform.net", "indexww.com", "lijit.com", "bidswitch.net", "tapad.com", "bluekai.com", "krxd.net", "rlcdn.com", "demdex.net", "omtrdc.net", "agkn.com", "crwdcntrl.net", "spotxchange.com", "springserve.com", "yieldmo.com", "triplelift.com", "gumgum.com", "media.net", "contextweb.com", "undertone.com", "sovrn.com", "sonobi.com", "kargo.com", "inmobi.com", "unityads.unity3d.com", "applovin.com", "vungle.com", "ironsrc.com", "chartboost.com", "adcolony.com", "flurry.com", "doubleverify.com", "adsafeprotected.com", "integralads.com", "quantserve.com", "scorecardresearch.com", "zedo.com", "serving-sys.com", "eyeblaster.com", "mediaplex.com", "fastclick.net", "valueclick.com", "advertising.com", "adroll.com", "perfectaudience.com", "buysellads.com", "carbonads.com", "carbonads.net", "ethicalads.io", "nitropay.com", "ezoic.net", "ezojs.com", "mediavine.com", "adthrive.com", "raptive.com", "snigelweb.com", "playwire.com", "freestar.com", "venatusmedia.com", "primis.tech", "connatix.com", "anyclip.com", "ex.co", "jwpltx.com", "innovid.com", "exoclick.com", "exosrv.com", "exdynsrv.com", "realsrv.com", "tsyndicate.com", "juicyads.com", "trafficjunky.net", "trafficjunky.com", "trafficstars.com", "trafficfactory.biz", "popads.net", "popcash.net", "propellerads.com", "propellerclick.com", "monetag.com", "adsterra.com", "highperformanceformat.com", "profitablegatecpm.com", "topcreativeformat.com", "hilltopads.net", "hilltopads.com", "clickadu.com", "clickaine.com", "admaven.com", "ad-maven.com", "onclicka.com", "galaksion.com", "richads.com", "evadav.com", "pushame.com", "notifpush.com", "zeroredirect.com", "plugrush.com", "ero-advertising.com", "adxpansion.com", "chaturbate.com", "bongacams.com", "stripchat.com", "livejasmin.com", "magsrv.com", "pemsrv.com", "a.magsrv.com", "a.realsrv.com", "syndication.exdynsrv.com", "syndication.realsrv.com", "adskeeper.com", "adskeeper.co.uk", "clksite.com", "clkmon.com", "betterbannerscloud.com", "twinrdsrv.com", "wpadmngr.com", "js.wpadmngr.com"]);
const STRICT_MODE_TRACKER_HOSTS = new Set(["connect.facebook.net", "analytics.tiktok.com", "bat.bing.com", "static.ads-twitter.com", "ads-twitter.com", "ads-api.twitter.com", "sc-static.net", "tr.snapchat.com", "clarity.ms", "hotjar.com", "static.hotjar.com", "fullstory.com", "crazyegg.com", "mouseflow.com", "luckyorange.com", "mixpanel.com", "amplitude.com", "segment.io", "segment.com", "cdn.segment.com", "heapanalytics.com", "optimizely.com", "newrelic.com", "bam.nr-data.net", "sentry.io", "browser.sentry-cdn.com", "bugsnag.com", "adjust.com", "appsflyer.com", "branch.io", "onesignal.com", "cdn.onesignal.com", "c.bing.com", "pixel.wp.com", "stats.wp.com", "mc.yandex.ru"]);
const AD_URL_PATH_PATTERN = /(?:^|\/)(?:pagead\/|doubleclick\/|googlesyndication\/|googleadservices\/|gpt\/pubads_impl|tag\/js\/gpt\.js|pagead\/js\/adsbygoogle\.js|pagead\/show_ads\.js|prebid(?:\.min)?\.js|pbjs(?:\.min)?\.js|popunder[^/]*\.js|popads[^/]*\.js|adframe\.(?:js|html?)|adsense[^/]*\.js|ad_banner|adbanner|banner_ad|interstitial[_-]?ad|api\/stats\/ads|ptracking\b|get_midroll_info\b|adserver\/|adservice\/|adsystem\/|(?:ads|adscripts?)\/(?:[^/]*\.(?:js|html?|php)|(?:serve|show|deliver|banner|pixel|click|imp|track|pop|vast|vpaid|gpt|adsense|adx)\b))/i;
function matchBuiltinBlockedHost(_rJ, _HW = false) {
  if (!_rJ) {
    return "";
  }
  let _ul = _rJ.toLowerCase().replace(/\.$/, "");
  while (_ul.includes(".")) {
    if (BUILTIN_AD_HOSTS.has(_ul)) {
      return _ul;
    }
    if (_HW && STRICT_MODE_TRACKER_HOSTS.has(_ul)) {
      return _ul;
    }
    const _ia = _ul.indexOf(".");
    _ul = _ul.slice(_ia + 1);
  }
  return "";
}
function matchesAdUrlPath(_nQ) {
  if (!_nQ || _nQ.length < 5) {
    return false;
  }
  return AD_URL_PATH_PATTERN.test(_nQ);
}
let adblockListCache = {
  url: "",
  text: "",
  fetchedAt: 0,
  failedAt: 0,
  loading: null,
  decisions: new Map()
};
function getAdblockListUrl(_xw) {
  if (typeof _xw.ADBLOCK_LIST_URL === "string" && /^https:\/\//i.test(_xw.ADBLOCK_LIST_URL.trim())) {
    return _xw.ADBLOCK_LIST_URL.trim();
  }
  return DEFAULT_ADBLOCK_LIST_URL;
}
function isAdblockEnabled(_CH) {
  return getCookieValue(_CH.headers.get("cookie"), "__nova_adblock") !== "0";
}
function isCosmeticFilteringEnabled(_CH) {
  return getCookieValue(_CH.headers.get("cookie"), "__nova_cosmetic") !== "0";
}
function getAdblockMode(_CH) {
  return getCookieValue(_CH.headers.get("cookie"), "__nova_ab_mode") === "strict" ? "strict" : "standard";
}
function getAdblockAllowlistHosts(_CH) {
  const _x1 = getCookieValue(_CH.headers.get("cookie"), "__nova_ab_allow");
  if (!_x1) {
    return [];
  }
  try {
    return decodeURIComponent(_x1).split(",").map(_i1 => _i1.trim().toLowerCase().replace(/^\.+|\.+$/g, "")).filter(_i1 => _i1 && _i1.includes("."));
  } catch {
    return [];
  }
}
function getUserAgentPresetKey(_CH) {
  const _Yt = (getCookieValue(_CH.headers.get("cookie"), "__nova_ua") || "auto").toLowerCase();
  return Object.prototype.hasOwnProperty.call(USER_AGENT_PRESETS, _Yt) ? _Yt : "auto";
}
function parseHostList(_x1) {
  if (typeof _x1 !== "string" || !_x1.trim()) {
    return [];
  }
  return _x1.split(",").map(_i1 => _i1.trim().toLowerCase().replace(/^\.+|\.+$/g, "")).filter(Boolean);
}
function hostMatchesList(_rJ, _ii) {
  return _ii.some(_pX => _rJ === _pX || _rJ.endsWith(`.${_pX}`));
}
async function loadAdblockFilterList(_xw) {
  const _Pu = getAdblockListUrl(_xw);
  const _Tj = Date.now();
  {
    if (adblockListCache.url === _Pu && adblockListCache.text && _Tj - adblockListCache.fetchedAt < ADBLOCK_LIST_CACHE_TTL_MS) {
      return adblockListCache.text;
    }
    if (adblockListCache.url === _Pu && !adblockListCache.text && adblockListCache.failedAt && _Tj - adblockListCache.failedAt < ADBLOCK_LIST_FAILURE_RETRY_MS) {
      return "";
    }
    if (adblockListCache.loading) {
      return adblockListCache.loading;
    }
    adblockListCache.loading = (async () => {
      try {
        const _o6 = caches.default;
        const _nJ = new Request(_Pu, {
          method: "GET"
        });
        let _Qn = await _o6.match(_nJ);
        if (!_Qn) {
          const _Eq = new AbortController();
          const _ur = setTimeout(() => _Eq.abort(), 5000);
          try {
            const _Lj = await fetch(_Pu, {
              signal: _Eq.signal,
              headers: {
                accept: "text/plain"
              }
            });
            if (!_Lj.ok) {
              throw new Error(`Adblock list HTTP ${_Lj.status}`);
            }
            const _u5 = await _Lj.text();
            const _Kb = new Response(_u5, {
              status: 200,
              headers: {
                "content-type": "text/plain; charset=utf-8",
                "cache-control": "public, max-age=21600"
              }
            });
            try {
              await _o6.put(_nJ, _Kb.clone());
            } catch {}
            _Qn = _Kb;
          } finally {
            clearTimeout(_ur);
          }
        }
        const _ZF = await _Qn.text();
        adblockListCache.url = _Pu;
        adblockListCache.text = "\n" + _ZF;
        adblockListCache.fetchedAt = Date.now();
        adblockListCache.failedAt = 0;
        adblockListCache.decisions = new Map();
        return adblockListCache.text;
      } catch (_YL) {
        adblockListCache.url = _Pu;
        adblockListCache.failedAt = Date.now();
        return adblockListCache.text || "";
      } finally {
        adblockListCache.loading = null;
      }
    })();
  }
  return adblockListCache.loading;
}
function hasAdblockHostRule(_Bt, _QT, _Gc) {
  const _t1 = `${_QT}${_Gc}^`;
  const _gR = _t1.length;
  let _Lt = _Bt.indexOf(_t1);
  while (_Lt !== -1) {
    const _d = _Lt + _gR;
    const _Oo = _Bt.charCodeAt(_d);
    if (Number.isNaN(_Oo) || _Oo === 10 || _Oo === 13) {
      return true;
    }
    if (_Oo === 36 && _Bt.startsWith("$important", _d)) {
      const _Px = _Bt.charCodeAt(_d + 10);
      if (Number.isNaN(_Px) || _Px === 10 || _Px === 13) {
        return true;
      }
    }
    _Lt = _Bt.indexOf(_t1, _Lt + 1);
  }
  return false;
}
function isHostBlockedByAdblock(_rJ, _jK, _BX = null, _xw = null, _HW = false) {
  if (!_rJ) {
    return false;
  }
  const _td = _rJ.toLowerCase().replace(/\.$/, "");
  if (_xw) {
    const _TI = parseHostList(_xw.ADBLOCK_ALLOW_HOSTS);
    if (_TI.length && hostMatchesList(_td, _TI)) {
      return false;
    }
    const _Dt = parseHostList(_xw.ADBLOCK_BLOCK_HOSTS);
    if (_Dt.length && hostMatchesList(_td, _Dt)) {
      return true;
    }
  }
  if (matchBuiltinBlockedHost(_td, _HW)) {
    return true;
  }
  if (!_jK) {
    return false;
  }
  const _HG = adblockListCache.decisions.get(_td);
  if (_HG !== undefined) {
    return _HG;
  }
  if (_BX) {
    if (_BX.remaining <= 0) {
      return false;
    }
    _BX.remaining -= 1;
  }
  const _hd = [];
  let _ul = _td;
  while (_ul.includes(".")) {
    _hd.push(_ul);
    const _ia = _ul.indexOf(".");
    _ul = _ul.slice(_ia + 1);
  }
  let _mq = false;
  for (const _Gm of _hd) {
    if (hasAdblockHostRule(_jK, "\n||", _Gm)) {
      _mq = true;
      break;
    }
  }
  let _in = false;
  if (_mq) {
    let _n3 = false;
    for (const _Gm of _hd) {
      if (hasAdblockHostRule(_jK, "\n@@||", _Gm)) {
        _n3 = true;
        break;
      }
    }
    _in = !_n3;
  }
  if (adblockListCache.decisions.size >= MAX_ADBLOCK_DECISION_CACHE_SIZE) {
    adblockListCache.decisions.clear();
  }
  adblockListCache.decisions.set(_td, _in);
  return _in;
}
function isUrlBlockedByAdblock(_W0, _jK, _BX = null, _xw = null, _HW = false, _Ft = true) {
  if (!_W0) {
    return false;
  }
  if (isHostBlockedByAdblock(_W0.hostname, _jK, _BX, _xw, _HW)) {
    return true;
  }
  if (_Ft && matchesAdUrlPath(`${_W0.pathname || "/"}${_W0.search || ""}`)) {
    return true;
  }
  return false;
}
function createBlockedAdResponse(_CH, _jI, _nR, _q3, _wf) {
  if (_q3) {
    return new Response("Blocked by NOVA AdBlock", {
      status: 403,
      headers: {
        "x-nova-adblock": "blocked",
        "x-nova-adblock-host": _jI.hostname
      }
    });
  }
  if (_nR) {
    const _mx = `広告・トラッカーとしてブロックされました: ${_jI.hostname}`;
    const _qA = createHtmlResponseHeaders(403, false, _wf);
    _qA.set("x-nova-adblock", "blocked");
    _qA.set("x-nova-adblock-host", _jI.hostname);
    return new Response(renderErrorPageHtml(_mx, 403), {
      status: 403,
      headers: _qA
    });
  }
  const _Zb = (_CH.headers.get("sec-fetch-dest") || "").toLowerCase();
  const _zu = _jI.pathname.toLowerCase();
  {
    if (_Zb === "script" || _Zb === "worker" || _zu.endsWith(".js") || _zu.endsWith(".mjs")) {
      const _bN = "/* blocked by NOVA AdGuard */\n(function(){try{if(typeof window!=='undefined'){if(window.canRunAds===undefined)window.canRunAds=true;if(!window.adsbygoogle)window.adsbygoogle={loaded:true,push:function(){return 0}};}}catch(e){}})();\n";
      return new Response(_bN, {
        status: 200,
        headers: {
          "content-type": "application/javascript; charset=utf-8",
          "cache-control": "public, max-age=300",
          "x-nova-adblock": "blocked",
          "x-nova-adblock-host": _jI.hostname
        }
      });
    }
    if (_Zb === "style" || _zu.endsWith(".css")) {
      return new Response("/* blocked by NOVA AdGuard */\n", {
        status: 200,
        headers: {
          "content-type": "text/css; charset=utf-8",
          "cache-control": "public, max-age=300",
          "x-nova-adblock": "blocked",
          "x-nova-adblock-host": _jI.hostname
        }
      });
    }
    if (_Zb === "image" || /\.(png|jpe?g|gif|webp|avif|svg|ico)$/i.test(_zu)) {
      return new Response(TRANSPARENT_GIF_BYTES, {
        status: 200,
        headers: {
          "content-type": "image/gif",
          "cache-control": "public, max-age=300",
          "x-nova-adblock": "blocked",
          "x-nova-adblock-host": _jI.hostname
        }
      });
    }
  }
  const _Z = (_CH.headers.get("accept") || "").toLowerCase();
  if (_Z.includes("application/json") || _Z.includes("+json")) {
    return new Response("{}", {
      status: 200,
      headers: {
        "content-type": "application/json; charset=utf-8",
        "cache-control": "no-store",
        "x-nova-adblock": "blocked",
        "x-nova-adblock-host": _jI.hostname
      }
    });
  }
  return new Response(null, {
    status: 204,
    headers: {
      "cache-control": "no-store",
      "x-nova-adblock": "blocked",
      "x-nova-adblock-host": _jI.hostname
    }
  });
}
async function readStreamWithLimit(_ZF, _Lh) {
  if (!_ZF) {
    return {
      exceeded: false,
      bytes: new Uint8Array(0)
    };
  }
  const _sB = _ZF.getReader();
  const _DB = [];
  let _Hz = 0;
  while (true) {
    const {
      done: _uN,
      value: _RN
    } = await _sB.read();
    if (_uN) {
      const _r8 = new Uint8Array(_Hz);
      let _io = 0;
      for (const _rT of _DB) {
        _r8.set(_rT, _io);
        _io += _rT.byteLength;
      }
      return {
        exceeded: false,
        bytes: _r8
      };
    }
    _DB.push(_RN);
    _Hz += _RN.byteLength;
    if (_Hz > _Lh) {
      const _Ow = new ReadableStream({
        start(_Eq) {
          for (const _rT of _DB) {
            _Eq.enqueue(_rT);
          }
        },
        async pull(_Eq) {
          const _IZ = await _sB.read();
          if (_IZ.done) {
            _Eq.close();
          } else {
            _Eq.enqueue(_IZ.value);
          }
        },
        cancel(_mi) {
          return _sB.cancel(_mi);
        }
      });
      return {
        exceeded: true,
        stream: _Ow
      };
    }
  }
}
async function readResponseBodyWithLimit(_Qn, _Lh) {
  const _Qr = Number(_Qn.headers.get("content-length") || 0);
  if (_Qr > _Lh) {
    throw new ProxyError("取得データがサイズ上限を超えています。", 413);
  }
  const _la = await _Qn.arrayBuffer();
  if (_la.byteLength > _Lh) {
    throw new ProxyError("取得データがサイズ上限を超えています。", 413);
  }
  return _la;
}
async function readRequestBodyWithLimit(_CH, _Lh) {
  const _Qr = Number(_CH.headers.get("content-length") || 0);
  if (_Qr > _Lh) {
    throw new ProxyError("送信データがサイズ上限を超えています。", 413);
  }
  const _la = await _CH.arrayBuffer();
  if (_la.byteLength > _Lh) {
    throw new ProxyError("送信データがサイズ上限を超えています。", 413);
  }
  return _la;
}
const BASE32_ALPHABET = "abcdefghijklmnopqrstuvwxyz234567";
function encodeBase32(_dy) {
  let _bD = 0;
  let _RN = 0;
  let _hJ = "";
  for (let _Sk = 0; _Sk < _dy.length; _Sk++) {
    _RN = _RN << 8 | _dy.charCodeAt(_Sk) & 255;
    _bD += 8;
    while (_bD >= 5) {
      _hJ += BASE32_ALPHABET[_RN >>> _bD - 5 & 31];
      _bD -= 5;
      _RN = _bD === 0 ? 0 : _RN & (1 << _bD) - 1;
    }
  }
  if (_bD > 0) {
    _hJ += BASE32_ALPHABET[_RN << 5 - _bD & 31];
  }
  return _hJ;
}
function decodeBase32(_b2) {
  let _bD = 0;
  let _RN = 0;
  let _hJ = "";
  const _AM = String(_b2 || "").toLowerCase();
  for (let _Sk = 0; _Sk < _AM.length; _Sk++) {
    const _yI = BASE32_ALPHABET.indexOf(_AM[_Sk]);
    if (_yI === -1) {
      return null;
    }
    _RN = _RN << 5 | _yI;
    _bD += 5;
    if (_bD >= 8) {
      _hJ += String.fromCharCode(_RN >>> _bD - 8 & 255);
      _bD -= 8;
      _RN = _bD === 0 ? 0 : _RN & (1 << _bD) - 1;
    }
  }
  return _hJ;
}
function encodeProxyHost(_rJ) {
  const _td = String(_rJ || "").toLowerCase().replace(/\.$/, "");
  return "h0" + encodeBase32(_td);
}
function decodeProxyHost(_y6) {
  if (typeof _y6 !== "string" || !_y6) {
    return null;
  }
  const _vO = _y6.trim();
  if (!_vO) {
    return null;
  }
  {
    if (/^h0[a-z2-7]+$/i.test(_vO)) {
      const _rD = decodeBase32(_vO.slice(2));
      if (!_rD) {
        return null;
      }
      const _nb = _rD.toLowerCase().replace(/\.$/, "");
      if (/^[a-z0-9.-]+$/.test(_nb) && _nb.includes(".") && !_nb.includes("..")) {
        return _nb;
      }
      return null;
    }
    if (!_vO.includes(".") && /^[A-Za-z0-9_-]+$/.test(_vO)) {
      try {
        const _Hc = _vO.replace(/-/g, "+").replace(/_/g, "/");
        const _w7 = _Hc + "=".repeat((4 - _Hc.length % 4) % 4);
        const _rD = atob(_w7).toLowerCase().replace(/\.$/, "");
        if (/^[a-z0-9.-]+$/.test(_rD) && _rD.includes(".") && !_rD.includes("..")) {
          return _rD;
        }
      } catch {}
    }
    if (_vO.includes(".")) {
      const _A6 = _vO.toLowerCase().replace(/\.$/, "");
      if (/^[a-z0-9.-]+$/.test(_A6) && !_A6.includes("..")) {
        return _A6;
      }
    }
  }
  return null;
}
function getProxyPrefix(_XV) {
  return _XV ? JS_PROXY_PREFIX : SAFE_PROXY_PREFIX;
}
function stripNestedProxyPrefixes(_O2) {
  let _Ir = _O2 || "/";
  for (let _Ll = 0; _Ll < 12; _Ll++) {
    const _NA = _Ir.match(/^\/p\/(?:js\/|ws\/)?https\/([^/]+)(\/.*)?$/i);
    if (!_NA || !decodeProxyHost(_NA[1])) {
      break;
    }
    _Ir = _NA[2] || "/";
  }
  return _Ir;
}
function buildProxyPath(_GG, _QT = SAFE_PROXY_PREFIX, _Zm = "") {
  const _hK = encodeProxyHost(_GG.hostname);
  const _Ir = stripNestedProxyPrefixes(_GG.pathname || "/");
  return `${_QT}${_hK}${_Ir}${_GG.search}${_Zm}`;
}
function parseProxyRequestUrl(_gL, _xw) {
  const _YC = _gL.pathname.match(/^\/p\/(js\/|ws\/)?https\/([^/]+)(\/.*)?$/i);
  if (!_YC) {
    throw new ProxyError("プロキシURLの形式が正しくありません。", 400);
  }
  const _y4 = (_YC[1] || "").toLowerCase();
  const _Uc = _y4 === "ws/";
  const _XV = _y4 === "js/" || _Uc;
  const _mP = decodeProxyHost(_YC[2]);
  if (!_mP) {
    throw new ProxyError("プロキシURLのホスト指定が正しくありません。", 400);
  }
  const _ZZ = typeof _YC[3] === "string";
  const _gs = _ZZ ? _YC[3] : "/";
  const _oV = stripNestedProxyPrefixes(_gs);
  const _cu = _oV !== _gs;
  const _kB = `https://${_mP}${_oV}${_gL.search}`;
  const _jI = validateTargetUrl(_kB, _xw, _gL.hostname);
  return {
    jsEnabled: _XV,
    isWsRoute: _Uc,
    prefix: getProxyPrefix(_XV),
    target: _jI,
    needsTrailingSlashRedirect: !_ZZ || _cu
  };
}
function parseProxyUrlContext(_s5, _gL, _xw) {
  if (!_s5) {
    return null;
  }
  try {
    const _PK = new URL(_s5);
    if (_PK.origin !== _gL.origin) {
      return null;
    }
    const _YC = _PK.pathname.match(/^\/p\/(js\/)?https\/([^/]+)(\/.*)?$/i);
    if (!_YC) {
      return null;
    }
    const _XV = Boolean(_YC[1]);
    const _mP = decodeProxyHost(_YC[2]);
    if (!_mP) {
      return null;
    }
    const _Ir = _YC[3] || "/";
    const _jI = validateTargetUrl(`https://${_mP}${_Ir}${_PK.search}`, _xw, _gL.hostname);
    return {
      jsEnabled: _XV,
      prefix: getProxyPrefix(_XV),
      target: _jI
    };
  } catch {
    return null;
  }
}
function copySafeResponseHeaders(_EC, _y1) {
  for (const [_Yt, _RN] of _y1.entries()) {
    const _AM = _Yt.toLowerCase();
    if (STRIPPED_RESPONSE_HEADERS.has(_AM)) {
      continue;
    }
    if (_AM.startsWith("cf-") || _AM.startsWith("x-nova-")) {
      continue;
    }
    if (!_EC.has(_AM)) {
      _EC.set(_Yt, _RN);
    }
  }
}
function getSetCookieHeaders(_qA) {
  if (typeof _qA.getSetCookie === "function") {
    return _qA.getSetCookie();
  }
  const _Vc = _qA.get("set-cookie");
  return _Vc ? [_Vc] : [];
}
function buildUpstreamCookieHeader(_om, _OK) {
  if (!_om) {
    return "";
  }
  const _Fa = _OK.toLowerCase().replace(/\.$/, "");
  const _yS = new Map();
  const _I9 = new Map();
  for (const _Un of _om.split(";")) {
    const _vO = _Un.trim();
    if (!_vO) {
      continue;
    }
    const _jD = _vO.indexOf("=");
    if (_jD <= 0) {
      continue;
    }
    const _tz = _vO.slice(0, _jD).trim();
    const _mI = _vO.slice(_jD + 1).trim();
    const _YC = _tz.match(/^__np_(h|d)_([a-z0-9.-]+)__(.+)$/i);
    if (!_YC) {
      continue;
    }
    const _yZ = _YC[1].toLowerCase();
    const _wH = _YC[2].toLowerCase();
    const _v0 = _YC[3];
    if (!_v0) {
      continue;
    }
    if (_yZ === "h") {
      if (_Fa === _wH) {
        _yS.set(_v0, _mI);
      }
    } else if (_yZ === "d") {
      if (_Fa === _wH || _Fa.endsWith(`.${_wH}`)) {
        _I9.set(_v0, _mI);
      }
    }
  }
  const _r8 = new Map([..._I9, ..._yS]);
  const _MC = [];
  for (const [_lC, _RN] of _r8.entries()) {
    _MC.push(`${_lC}=${_RN}`);
  }
  return _MC.join("; ");
}
function rewriteSetCookieForProxy(_zB, _OK, _br, _xw) {
  if (!_zB || typeof _zB !== "string") {
    return null;
  }
  const _AK = _zB.split(";");
  const _HJ = _AK[0]?.trim() || "";
  const _jD = _HJ.indexOf("=");
  if (_jD <= 0) {
    return null;
  }
  const _v0 = _HJ.slice(0, _jD).trim();
  const _YE = _HJ.slice(_jD + 1).trim();
  if (!_v0 || /[\s;,]/.test(_v0)) {
    return null;
  }
  const _Fa = _OK.toLowerCase().replace(/\.$/, "");
  let _yZ = "h";
  let _gX = _Fa;
  let _zE = "";
  let _cR = "";
  let _it = false;
  for (let _Sk = 1; _Sk < _AK.length; _Sk++) {
    const _zZ = _AK[_Sk].trim();
    if (!_zZ) {
      continue;
    }
    const _L = _zZ.indexOf("=");
    const _vX = (_L === -1 ? _zZ : _zZ.slice(0, _L)).trim().toLowerCase();
    const _SI = _L === -1 ? "" : _zZ.slice(_L + 1).trim();
    if (_vX === "domain" && _SI) {
      const _td = _SI.replace(/^\.+|\.+$/g, "").toLowerCase();
      if (!_td || !/^[a-z0-9.-]+$/.test(_td)) {
        return null;
      }
      const _ZT = _Fa === _td || _Fa.endsWith(`.${_td}`);
      if (!_ZT || !isValidCookieDomain(_td) || !isHostAllowed(_td, _xw)) {
        return null;
      }
      _yZ = "d";
      _gX = _td;
    } else if (_vX === "expires" && _SI) {
      _zE = _SI;
    } else if (_vX === "max-age" && /^-?\d+$/.test(_SI)) {
      _cR = _SI;
    } else if (_vX === "httponly") {
      _it = true;
    }
  }
  const _rh = `__np_${_yZ}_${_gX}__${_v0}`;
  const _hJ = [`${_rh}=${_YE}`, "Path=/p/", "SameSite=Lax"];
  if (_cR) {
    _hJ.push(`Max-Age=${_cR}`);
  } else if (_zE) {
    _hJ.push(`Expires=${_zE}`);
  }
  if (_it) {
    _hJ.push("HttpOnly");
  }
  if (_br) {
    _hJ.push("Secure");
  }
  return _hJ.join("; ");
}
function appendProxiedSetCookies(_oc, _y1, _OK, _gL, _xw) {
  const _r2 = _gL.protocol === "https:";
  for (const _x1 of getSetCookieHeaders(_y1)) {
    const _oP = rewriteSetCookieForProxy(_x1, _OK, _r2, _xw);
    if (_oP) {
      _oc.append("set-cookie", _oP);
    }
  }
}
function isJavaScriptScriptType(_MM) {
  if (!_MM || !_MM.trim()) {
    return true;
  }
  const _fV = _MM.split(";")[0].trim().toLowerCase();
  return ["text/javascript", "application/javascript", "application/x-javascript", "text/ecmascript", "application/ecmascript", "module"].includes(_fV);
}
const LOCATION_HOLDER_NAMES = new Set(["window", "document", "globalThis"]);
const JS_RESERVED_WORDS = new Set(["return", "case", "throw", "in", "of", "typeof", "void", "delete", "new", "yield", "await", "else", "do", "instanceof", "export", "import", "default", "var", "let", "const", "function", "class", "if", "for", "while", "switch", "try", "catch", "finally", "break", "continue", "with", "debugger", "super", "true", "false", "null", "extends", "static", "async"]);
const CONTROL_PAREN_KEYWORDS = new Set(["if", "while", "for", "with"]);
const NON_CALL_PAREN_PREDECESSORS = new Set(["", "(", "[", "{", ",", ";", ":", "?", "!", "=", "==", "===", "!=", "!==", "&&", "||", "??", "+", "-", "*", "/", "%", "&", "|", "^", "~", "<", ">", "=>", "function", "catch", "if", "while", "for", "switch", "with", "return", "throw", "case", "yield", "await", "typeof", "void", "delete", "new", "else", "in", "of", "instanceof", "get", "set", "async", "static", "class", "var", "let", "const"]);
const LOCATION_PROPERTIES = new Set(["href", "origin", "protocol", "host", "hostname", "port", "pathname", "search", "hash", "assign", "replace", "reload", "toString"]);
const LOCATION_REWRITE_SKIP_PREDECESSORS = new Set([".", "?.", "var", "let", "const", "function", "class", "new", "delete", "catch", "import", "export", "..."]);
const VALUE_POSITION_PREDECESSORS = new Set(["=", "return", "==", "===", "!=", "!==", "||", "&&", "??", "+", "?"]);
const REGEX_ALLOWED_AFTER_KEYWORDS = new Set(["return", "case", "throw", "in", "of", "typeof", "void", "delete", "new", "yield", "await", "else", "do", "instanceof", "export", "default"]);
const REGEX_ALLOWED_AFTER_PUNCTUATORS = new Set(["(", "[", "{", ",", ";", ":", "?", "!", "=", "==", "===", "!=", "!==", "&&", "||", "??", "&", "|", "^", "~", "+", "-", "*", "%", "<", ">", "=>"]);
function isIdentifierStartCode(_tN) {
  return _tN >= 65 && _tN <= 90 || _tN >= 97 && _tN <= 122 || _tN === 95 || _tN === 36;
}
function isIdentifierPartCode(_tN) {
  return isIdentifierStartCode(_tN) || _tN >= 48 && _tN <= 57;
}
function rewriteLocationReferencesInCode(_tN, _Lh, _o = true) {
  if (typeof _tN !== "string" || !_tN || _tN.length > _Lh) {
    return _tN;
  }
  if (!_tN.includes("location")) {
    return _tN;
  }
  if (!/\blocation\b|["']location["']/.test(_tN)) {
    return _tN;
  }
  try {
    const _lP = _tN.length;
    const _hJ = [];
    let _Nm = 0;
    let _Sk = 0;
    let _TK = "";
    let _AD = false;
    const _TC = [];
    const _VV = [];
    const _iH = _yI => {
      while (_yI < _lP && (_tN.charCodeAt(_yI) === 32 || _tN.charCodeAt(_yI) === 9 || _tN.charCodeAt(_yI) === 10 || _tN.charCodeAt(_yI) === 13)) {
        _yI++;
      }
      return _yI;
    };
    const _df = _ge => {
      let _iG = _ge + 1;
      if (_iG >= _lP) {
        return false;
      }
      const _HJ = _tN.charCodeAt(_iG);
      if (_HJ === 47 || _HJ === 42 || _HJ === 10 || _HJ === 13) {
        return false;
      }
      let _bf = false;
      while (_iG < _lP) {
        const _BL = _tN.charCodeAt(_iG);
        if (_BL === 92) {
          _iG += 2;
          if (_iG > _lP) {
            return false;
          }
          continue;
        }
        if (_BL === 10 || _BL === 13) {
          return false;
        }
        if (_BL === 91) {
          _bf = true;
          _iG++;
          continue;
        }
        if (_BL === 93) {
          _bf = false;
          _iG++;
          continue;
        }
        if (_BL === 47 && !_bf) {
          let _rc = _iG + 1;
          while (_rc < _lP && isIdentifierPartCode(_tN.charCodeAt(_rc))) {
            const _r5 = _tN[_rc];
            if (!"dgimsuvy".includes(_r5)) {
              return false;
            }
            _rc++;
          }
          while (_rc < _lP && (_tN.charCodeAt(_rc) === 32 || _tN.charCodeAt(_rc) === 9)) {
            _rc++;
          }
          if (_rc >= _lP) {
            return true;
          }
          const _c = _tN[_rc];
          return ".;,)]}&|?:=!\r\n".includes(_c);
        }
        _iG++;
      }
      return false;
    };
    const _Qp = _ge => {
      if (!_TK) {
        return true;
      }
      if (REGEX_ALLOWED_AFTER_PUNCTUATORS.has(_TK)) {
        return true;
      }
      if (REGEX_ALLOWED_AFTER_KEYWORDS.has(_TK)) {
        return true;
      }
      if (_TK === ")" && _AD) {
        return true;
      }
      if (_TK === "}" && _df(_ge)) {
        return true;
      }
      return false;
    };
    const _qb = _yI => {
      let _iG = _iH(_yI);
      let _DG = false;
      if (_iG + 1 < _lP && _tN.charCodeAt(_iG) === 63 && _tN.charCodeAt(_iG + 1) === 46) {
        _DG = true;
        _iG += 2;
      } else if (_iG < _lP && _tN.charCodeAt(_iG) === 46) {
        _iG += 1;
      } else {
        return null;
      }
      _iG = _iH(_iG);
      const _XJ = _iG;
      while (_iG < _lP && isIdentifierPartCode(_tN.charCodeAt(_iG))) {
        _iG++;
      }
      if (_iG === _XJ) {
        return null;
      }
      return {
        prop: _tN.slice(_XJ, _iG),
        optional: _DG,
        end: _iG
      };
    };
    const _hk = _yI => {
      let _iG = _iH(_yI);
      let _DG = false;
      if (_iG + 2 < _lP && _tN.charCodeAt(_iG) === 63 && _tN.charCodeAt(_iG + 1) === 46 && _tN.charCodeAt(_iG + 2) === 91) {
        _DG = true;
        _iG += 3;
      } else if (_iG < _lP && _tN.charCodeAt(_iG) === 91) {
        _iG += 1;
      } else {
        return null;
      }
      _iG = _iH(_iG);
      const _em = _tN.charCodeAt(_iG);
      if (_em !== 39 && _em !== 34) {
        return null;
      }
      if (!_tN.startsWith("location", _iG + 1)) {
        return null;
      }
      if (_tN.charCodeAt(_iG + 9) !== _em) {
        return null;
      }
      let _rc = _iH(_iG + 10);
      if (_tN.charCodeAt(_rc) !== 93) {
        return null;
      }
      return {
        optional: _DG,
        end: _rc + 1
      };
    };
    const _fi = _yI => {
      const _iG = _iH(_yI);
      if (_iG >= _lP) {
        return "";
      }
      if (_tN.startsWith("=>", _iG)) {
        return "=>";
      }
      if (_tN.startsWith("===", _iG)) {
        return "===";
      }
      if (_tN.startsWith("==", _iG)) {
        return "==";
      }
      if (_tN.startsWith("!==", _iG)) {
        return "!==";
      }
      if (_tN.startsWith("!=", _iG)) {
        return "!=";
      }
      if (_tN.startsWith("?.", _iG)) {
        return "?.";
      }
      if (_tN.startsWith("&&=", _iG) || _tN.startsWith("||=", _iG) || _tN.startsWith("??=", _iG)) {
        return "=";
      }
      if (_iG + 1 < _lP && "+-*/%&|^".includes(_tN[_iG]) && _tN[_iG + 1] === "=") {
        return "=";
      }
      return _tN[_iG];
    };
    const _kY = _nl => {
      const _FB = _TC.length > 0 ? _TC[_TC.length - 1] : null;
      if (!_FB || !_FB.isCallCandidate) {
        return false;
      }
      let _iG = _nl;
      let _Lp = 1;
      const _SB = Math.min(_lP, _nl + 1200);
      while (_iG < _SB && _Lp > 0) {
        const _BL = _tN.charCodeAt(_iG);
        if (_BL === 39 || _BL === 34) {
          const _em = _BL;
          _iG++;
          while (_iG < _SB) {
            if (_tN.charCodeAt(_iG) === 92) {
              _iG += 2;
              continue;
            }
            if (_tN.charCodeAt(_iG) === _em) {
              _iG++;
              break;
            }
            _iG++;
          }
          continue;
        }
        if (_BL === 40) {
          _Lp++;
        } else if (_BL === 41) {
          _Lp--;
          if (_Lp === 0) {
            const _c = _fi(_iG + 1);
            return _c !== "{" && _c !== "=>";
          }
        }
        _iG++;
      }
      return false;
    };
    const _h4 = _DS => {
      let _iG = _DS + 1;
      let _Lp = 1;
      const _SB = Math.min(_lP, _DS + 240);
      while (_iG < _SB && _Lp > 0) {
        const _BL = _tN.charCodeAt(_iG);
        if (_BL === 39 || _BL === 34 || _BL === 96 || _BL === 47) {
          return null;
        }
        if (_BL === 123) {
          _Lp++;
        } else if (_BL === 125) {
          _Lp--;
        }
        _iG++;
      }
      if (_Lp !== 0) {
        return null;
      }
      const _mk = _iG;
      const _W1 = _iH(_mk);
      if (_W1 >= _lP || _tN.charCodeAt(_W1) !== 61 || _tN.charCodeAt(_W1 + 1) === 61 || _tN.charCodeAt(_W1 + 1) === 62) {
        return null;
      }
      const _ae = _iH(_W1 + 1);
      let _Hi = _ae;
      while (_Hi < _lP && isIdentifierPartCode(_tN.charCodeAt(_Hi))) {
        _Hi++;
      }
      const _IN = _tN.slice(_ae, _Hi);
      if (!LOCATION_HOLDER_NAMES.has(_IN)) {
        return null;
      }
      const _5 = _fi(_Hi);
      if (_5 === "." || _5 === "?." || _5 === "[") {
        return null;
      }
      const _YZ = _tN.slice(_DS + 1, _mk - 1);
      if (!/\blocation\b/.test(_YZ)) {
        return null;
      }
      const _lx = _YZ.replace(/(^|,)\s*location\s*(?=(?::|,|=|$))/g, (_NX, _CS) => {
        return `${_CS} __nova_loc: location`;
      }).replace(/__nova_loc:\s*location\s*:/g, "__nova_loc:");
      if (_lx === _YZ) {
        return null;
      }
      return {
        replacement: `{${_lx}}`,
        end: _mk
      };
    };
    while (_Sk < _lP) {
      const _e8 = _tN.charCodeAt(_Sk);
      if (_e8 === 32 || _e8 === 9 || _e8 === 10 || _e8 === 13 || _e8 === 12 || _e8 === 11) {
        _Sk++;
        continue;
      }
      if (_e8 === 47 && _Sk + 1 < _lP && _tN.charCodeAt(_Sk + 1) === 47) {
        _Sk += 2;
        while (_Sk < _lP && _tN.charCodeAt(_Sk) !== 10 && _tN.charCodeAt(_Sk) !== 13) {
          _Sk++;
        }
        continue;
      }
      if (_e8 === 47 && _Sk + 1 < _lP && _tN.charCodeAt(_Sk + 1) === 42) {
        _Sk += 2;
        while (_Sk + 1 < _lP && !(_tN.charCodeAt(_Sk) === 42 && _tN.charCodeAt(_Sk + 1) === 47)) {
          _Sk++;
        }
        _Sk = Math.min(_lP, _Sk + 2);
        continue;
      }
      if (_e8 === 39 || _e8 === 34) {
        const _MW = _e8;
        _Sk++;
        while (_Sk < _lP) {
          const _BL = _tN.charCodeAt(_Sk);
          if (_BL === 92) {
            _Sk += 2;
            continue;
          }
          if (_BL === _MW) {
            _Sk++;
            break;
          }
          _Sk++;
        }
        _TK = "STR";
        _AD = false;
        continue;
      }
      if (_e8 === 96) {
        _Sk++;
        while (_Sk < _lP) {
          const _BL = _tN.charCodeAt(_Sk);
          if (_BL === 92) {
            _Sk += 2;
            continue;
          }
          if (_BL === 96) {
            _Sk++;
            _TK = "STR";
            _AD = false;
            break;
          }
          if (_BL === 36 && _Sk + 1 < _lP && _tN.charCodeAt(_Sk + 1) === 123) {
            _VV.push(0);
            _Sk += 2;
            _TK = "{";
            _AD = false;
            break;
          }
          _Sk++;
        }
        continue;
      }
      if (_e8 === 125 && _VV.length > 0) {
        const _RF = _VV[_VV.length - 1];
        if (_RF === 0) {
          _VV.pop();
          _Sk++;
          while (_Sk < _lP) {
            const _BL = _tN.charCodeAt(_Sk);
            if (_BL === 92) {
              _Sk += 2;
              continue;
            }
            if (_BL === 96) {
              _Sk++;
              _TK = "STR";
              _AD = false;
              break;
            }
            if (_BL === 36 && _Sk + 1 < _lP && _tN.charCodeAt(_Sk + 1) === 123) {
              _VV.push(0);
              _Sk += 2;
              _TK = "{";
              _AD = false;
              break;
            }
            _Sk++;
          }
          continue;
        } else {
          _VV[_VV.length - 1] = _RF - 1;
          _TK = "}";
          _AD = false;
          _Sk++;
          continue;
        }
      }
      if (_e8 === 123) {
        if (_VV.length > 0) {
          _VV[_VV.length - 1] += 1;
        }
        if (_TK === "const" || _TK === "let" || _TK === "var" || _TK === "(") {
          const _lG = _h4(_Sk);
          if (_lG) {
            _hJ.push(_tN.slice(_Nm, _Sk));
            _hJ.push(_lG.replacement);
            _Nm = _lG.end;
            _Sk = _lG.end;
            _TK = "}";
            _AD = false;
            continue;
          }
        }
        _TK = "{";
        _AD = false;
        _Sk++;
        continue;
      }
      if (_e8 === 40) {
        const _d4 = CONTROL_PAREN_KEYWORDS.has(_TK);
        const _kD = !_d4 && !NON_CALL_PAREN_PREDECESSORS.has(_TK);
        _TC.push({
          isControl: _d4,
          isCallCandidate: _kD
        });
        _TK = "(";
        _AD = false;
        _Sk++;
        continue;
      }
      if (_e8 === 41) {
        const _Fm = _TC.length > 0 ? _TC.pop() : null;
        _AD = Boolean(_Fm && _Fm.isControl);
        _TK = ")";
        _Sk++;
        continue;
      }
      if (_e8 === 47) {
        if (_Qp(_Sk)) {
          _Sk++;
          let _bf = false;
          while (_Sk < _lP) {
            const _BL = _tN.charCodeAt(_Sk);
            if (_BL === 92) {
              _Sk += 2;
              continue;
            }
            if (_BL === 91) {
              _bf = true;
              _Sk++;
              continue;
            }
            if (_BL === 93) {
              _bf = false;
              _Sk++;
              continue;
            }
            if (_BL === 47 && !_bf) {
              _Sk++;
              while (_Sk < _lP && isIdentifierPartCode(_tN.charCodeAt(_Sk))) {
                _Sk++;
              }
              break;
            }
            if (_BL === 10 || _BL === 13) {
              break;
            }
            _Sk++;
          }
          _TK = "REGEX";
          _AD = false;
        } else {
          _TK = "/";
          _AD = false;
          _Sk++;
        }
        continue;
      }
      if (isIdentifierStartCode(_e8)) {
        const _XJ = _Sk;
        _Sk++;
        while (_Sk < _lP && isIdentifierPartCode(_tN.charCodeAt(_Sk))) {
          _Sk++;
        }
        const _dt = _tN.slice(_XJ, _Sk);
        if (LOCATION_HOLDER_NAMES.has(_dt) && _TK !== "." && _TK !== "?.") {
          const _NR = _qb(_Sk);
          if (_NR && _NR.prop === "location") {
            _hJ.push(_tN.slice(_Nm, _XJ));
            _hJ.push(`${_dt}${_NR.optional ? "?." : "."}__nova_loc`);
            _Nm = _NR.end;
            _Sk = _NR.end;
            _TK = "__nova_loc";
            _AD = false;
            continue;
          }
          const _BE = _hk(_Sk);
          if (_BE) {
            _hJ.push(_tN.slice(_Nm, _XJ));
            _hJ.push(`${_dt}${_BE.optional ? "?." : "."}__nova_loc`);
            _Nm = _BE.end;
            _Sk = _BE.end;
            _TK = "__nova_loc";
            _AD = false;
            continue;
          }
          if (_NR && _dt !== "document" && (_NR.prop === "top" || _NR.prop === "parent" || _NR.prop === "self")) {
            const _wJ = _qb(_NR.end);
            if (_wJ && _wJ.prop === "location") {
              _hJ.push(_tN.slice(_Nm, _XJ));
              _hJ.push(`${_dt}${_NR.optional || _wJ.optional ? "?." : "."}__nova_loc`);
              _Nm = _wJ.end;
              _Sk = _wJ.end;
              _TK = "__nova_loc";
              _AD = false;
              continue;
            }
            const _SP = _hk(_NR.end);
            if (_SP) {
              _hJ.push(_tN.slice(_Nm, _XJ));
              _hJ.push(`${_dt}${_NR.optional || _SP.optional ? "?." : "."}__nova_loc`);
              _Nm = _SP.end;
              _Sk = _SP.end;
              _TK = "__nova_loc";
              _AD = false;
              continue;
            }
          }
        }
        if (_o && _dt !== "location" && !JS_RESERVED_WORDS.has(_dt) && !LOCATION_REWRITE_SKIP_PREDECESSORS.has(_TK)) {
          let _ul = _Sk;
          let _tS = false;
          let _Qi = 0;
          for (let _TY = 0; _TY < 5; _TY++) {
            const _NX = _qb(_ul);
            if (_NX) {
              if (_NX.optional) {
                _tS = true;
              }
              _ul = _NX.end;
              if (_NX.prop === "location") {
                _Qi = _NX.end;
                break;
              }
              continue;
            }
            const _fc = _hk(_ul);
            if (_fc) {
              if (_fc.optional) {
                _tS = true;
              }
              _Qi = _fc.end;
              break;
            }
            break;
          }
          if (_Qi) {
            const _ne = _tN.slice(_XJ, _Qi);
            const _GC = _qb(_Qi);
            if (_GC && LOCATION_PROPERTIES.has(_GC.prop)) {
              const _g7 = _tS || _GC.optional;
              _hJ.push(_tN.slice(_Nm, _XJ));
              _hJ.push(`globalThis.__nova_l(${_ne})${_g7 ? "?." : "."}${_GC.prop}`);
              _Nm = _GC.end;
              _Sk = _GC.end;
              _TK = _GC.prop;
              _AD = false;
              continue;
            }
            const _Ie = _fi(_Qi);
            const _SS = VALUE_POSITION_PREDECESSORS.has(_TK) || (_TK === "(" || _TK === ",") && _kY(_Qi);
            const _Du = _Ie === "." || _Ie === "?." || _Ie === "=>" || _Ie === "=" || _Ie === "(" || _Ie === ":" && _TK !== "?";
            if (_SS && !_Du) {
              _hJ.push(_tN.slice(_Nm, _XJ));
              _hJ.push(`globalThis.__nova_l(${_ne})`);
              _Nm = _Qi;
              _Sk = _Qi;
              _TK = ")";
              _AD = false;
              continue;
            }
          }
        }
        if (_o && _dt === "location" && !LOCATION_REWRITE_SKIP_PREDECESSORS.has(_TK)) {
          const _NR = _qb(_Sk);
          if (_NR && LOCATION_PROPERTIES.has(_NR.prop)) {
            _hJ.push(_tN.slice(_Nm, _XJ));
            _hJ.push(`globalThis.__nova_l(location)${_NR.optional ? "?." : "."}${_NR.prop}`);
            _Nm = _NR.end;
            _Sk = _NR.end;
            _TK = _NR.prop;
            _AD = false;
            continue;
          }
          const _Ie = _fi(_Sk);
          const _SS = VALUE_POSITION_PREDECESSORS.has(_TK) || (_TK === "(" || _TK === ",") && _kY(_Sk);
          const _Du = _Ie === "." || _Ie === "?." || _Ie === "=>" || _Ie === "=" || _Ie === "(" || _Ie === ":" && _TK !== "?";
          if (_SS && !_Du) {
            _hJ.push(_tN.slice(_Nm, _XJ));
            _hJ.push(`globalThis.__nova_l(location)`);
            _Nm = _Sk;
            _TK = ")";
            _AD = false;
            continue;
          }
        }
        _TK = _dt;
        _AD = false;
        continue;
      }
      if (_e8 >= 48 && _e8 <= 57) {
        _Sk++;
        while (_Sk < _lP && (isIdentifierPartCode(_tN.charCodeAt(_Sk)) || _tN.charCodeAt(_Sk) === 46)) {
          _Sk++;
        }
        _TK = "NUM";
        _AD = false;
        continue;
      }
      if (_e8 === 46 && _tN.startsWith("...", _Sk)) {
        _TK = "...";
        _AD = false;
        _Sk += 3;
        continue;
      }
      if (_e8 === 63 && _Sk + 1 < _lP && _tN.charCodeAt(_Sk + 1) === 46) {
        _TK = "?.";
        _AD = false;
        _Sk += 2;
        continue;
      }
      if (_e8 === 63 && _Sk + 1 < _lP && _tN.charCodeAt(_Sk + 1) === 63) {
        _TK = "??";
        _AD = false;
        _Sk += 2;
        continue;
      }
      if (_e8 === 38 && _Sk + 1 < _lP && _tN.charCodeAt(_Sk + 1) === 38) {
        _TK = "&&";
        _AD = false;
        _Sk += 2;
        continue;
      }
      if (_e8 === 124 && _Sk + 1 < _lP && _tN.charCodeAt(_Sk + 1) === 124) {
        _TK = "||";
        _AD = false;
        _Sk += 2;
        continue;
      }
      if (_e8 === 61 && _Sk + 1 < _lP && _tN.charCodeAt(_Sk + 1) === 62) {
        _TK = "=>";
        _AD = false;
        _Sk += 2;
        continue;
      }
      if (_e8 === 61 && _tN.startsWith("===", _Sk)) {
        _TK = "===";
        _AD = false;
        _Sk += 3;
        continue;
      }
      if (_e8 === 61 && _Sk + 1 < _lP && _tN.charCodeAt(_Sk + 1) === 61) {
        _TK = "==";
        _AD = false;
        _Sk += 2;
        continue;
      }
      if (_e8 === 33 && _tN.startsWith("!==", _Sk)) {
        _TK = "!==";
        _AD = false;
        _Sk += 3;
        continue;
      }
      if (_e8 === 33 && _Sk + 1 < _lP && _tN.charCodeAt(_Sk + 1) === 61) {
        _TK = "!=";
        _AD = false;
        _Sk += 2;
        continue;
      }
      if (_e8 === 43 && _Sk + 1 < _lP && _tN.charCodeAt(_Sk + 1) === 43 || _e8 === 45 && _Sk + 1 < _lP && _tN.charCodeAt(_Sk + 1) === 45) {
        _TK = "INCDEC";
        _AD = false;
        _Sk += 2;
        continue;
      }
      _TK = _tN[_Sk];
      _AD = false;
      _Sk++;
    }
    if (_Nm === 0) {
      return _tN;
    }
    _hJ.push(_tN.slice(_Nm));
    return _hJ.join("");
  } catch (_YL) {
    return _tN;
  }
}
function rewriteScriptLocationReferences(_tN, _o = true, _Lh = MAX_JS_BYTES) {
  return rewriteLocationReferencesInCode(_tN, _Lh, _o);
}
function decodeHtmlEntities(_RN) {
  if (typeof _RN !== "string" || !_RN.includes("&")) {
    return _RN;
  }
  return _RN.replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos);/gi, (_YC, _II) => {
    const _AM = _II.toLowerCase();
    if (_AM === "amp") {
      return "&";
    }
    if (_AM === "lt") {
      return "<";
    }
    if (_AM === "gt") {
      return ">";
    }
    if (_AM === "quot") {
      return "\"";
    }
    if (_AM === "apos") {
      return "'";
    }
    if (_AM.startsWith("#x")) {
      const _tN = Number.parseInt(_AM.slice(2), 16);
      return Number.isFinite(_tN) && _tN > 0 && _tN <= 1114111 ? String.fromCodePoint(_tN) : _YC;
    }
    if (_AM.startsWith("#")) {
      const _tN = Number.parseInt(_AM.slice(1), 10);
      return Number.isFinite(_tN) && _tN > 0 && _tN <= 1114111 ? String.fromCodePoint(_tN) : _YC;
    }
    return _YC;
  });
}
function rewriteUrlForProxy(_x1, _Ih, _xw, _QT = SAFE_PROXY_PREFIX, _nP = false, _gh = "", _E = "", _V = null) {
  try {
    if (typeof _x1 !== "string") {
      return null;
    }
    const _vO = _x1.trim();
    if (!_vO) {
      return null;
    }
    if (_vO.startsWith(SAFE_PROXY_PREFIX) || _vO.startsWith(JS_PROXY_PREFIX)) {
      return _vO;
    }
    const _Si = new URL(_vO, _Ih);
    const _Zm = _nP ? _Si.hash : "";
    if (_gh && _Si.hostname.toLowerCase().replace(/\.$/, "") === _gh.toLowerCase().replace(/\.$/, "")) {
      if (_Si.pathname.startsWith(JS_PROXY_PREFIX) || _Si.pathname.startsWith(SAFE_PROXY_PREFIX)) {
        return `${_Si.pathname}${_Si.search}${_Zm}`;
      }
    }
    const _V7 = validateTargetUrl(_Si.toString(), _xw, _gh);
    const _k = Boolean(_E) || Boolean(_V && _V.enabled);
    if (_k) {
      const _HW = Boolean(_V && _V.strict);
      const _l4 = _V7.hostname !== _Ih.hostname;
      const _uK = _l4 && isHostBlockedByAdblock(_V7.hostname, _E, _V, _xw, _HW);
      const _o8 = !_nP && matchesAdUrlPath(`${_V7.pathname || "/"}${_V7.search || ""}`);
      if (_uK || _o8) {
        if (_V && typeof _V.blockedCount === "number") {
          _V.blockedCount += 1;
        }
        return null;
      }
    }
    return buildProxyPath(_V7, _QT, _Zm);
  } catch {
    return null;
  }
}
function buildBlockedPagePath(_Ca, _Ih) {
  let _rJ = "";
  try {
    _rJ = new URL(_Ca, _Ih).hostname;
  } catch {
    _rJ = String(_Ca || "").slice(0, 120);
  }
  return `/api/blocked?host=${encodeURIComponent(_rJ)}`;
}
function rewriteRefreshContent(_t6, _Ih, _xw, _QT, _gh) {
  const _HF = decodeHtmlEntities(_t6 || "").trim();
  if (!_HF) {
    return null;
  }
  const _YC = _HF.match(/^(\d+(?:\.\d+)?)\s*(?:[;,]\s*(?:url\s*=\s*)?(.+))?$/i);
  if (!_YC) {
    return null;
  }
  const _eK = _YC[1];
  const _kB = _YC[2]?.trim();
  if (!_kB) {
    return _eK;
  }
  const _Ad = _kB.replace(/^(['"])(.*)\1$/, "$2").trim();
  if (!_Ad) {
    return _eK;
  }
  const _oP = rewriteUrlForProxy(_Ad, _Ih, _xw, _QT, true, _gh, "");
  if (_oP) {
    return `${_eK}; url=${_oP}`;
  }
  return `${_eK}; url=${buildBlockedPagePath(_Ad, _Ih)}`;
}
function rewriteSrcset(_JL, _Ih, _xw, _QT, _gh, _E, _V = null) {
  const _Mj = decodeHtmlEntities(_JL);
  if (typeof _Mj !== "string" || !_Mj.trim()) {
    return "";
  }
  const _hd = [];
  let _Sk = 0;
  const _r6 = _Mj.length;
  while (_Sk < _r6) {
    while (_Sk < _r6 && (_Mj[_Sk] === "," || /\s/.test(_Mj[_Sk]))) {
      _Sk++;
    }
    if (_Sk >= _r6) {
      break;
    }
    let _Wc = _Sk;
    while (_Sk < _r6 && !/\s/.test(_Mj[_Sk])) {
      _Sk++;
    }
    let _Pn = _Mj.slice(_Wc, _Sk);
    let _EW = "";
    if (_Pn.endsWith(",")) {
      _Pn = _Pn.replace(/,+$/, "");
    } else {
      while (_Sk < _r6 && /\s/.test(_Mj[_Sk])) {
        _Sk++;
      }
      let _Bp = _Sk;
      let _fD = false;
      while (_Sk < _r6) {
        const _e8 = _Mj[_Sk];
        if (_e8 === "(") {
          _fD = true;
        } else if (_e8 === ")") {
          _fD = false;
        } else if (_e8 === "," && !_fD) {
          break;
        }
        _Sk++;
      }
      _EW = _Mj.slice(_Bp, _Sk).trim();
    }
    if (!_Pn) {
      continue;
    }
    if (/^data:image\//i.test(_Pn)) {
      _hd.push(_EW ? `${_Pn} ${_EW}` : _Pn);
      continue;
    }
    const _oP = rewriteUrlForProxy(_Pn, _Ih, _xw, _QT, false, _gh, _E, _V);
    if (_oP) {
      _hd.push(_EW ? `${_oP} ${_EW}` : _oP);
    }
  }
  return _hd.join(", ");
}
function rewriteCssUrls(_TH, _Ih, _gL, _xw, _QT, _E, _V = null) {
  if (!_TH || !_TH.includes("url(") && !_TH.includes("URL(") && !_TH.includes("@import") && !_TH.includes("@IMPORT")) {
    return _TH ? _TH.replace(/<\/style/gi, "<\\/style") : "";
  }
  const _wf = _gL.origin;
  const _gh = _gL.hostname;
  const _G = `${_wf}${SAFE_PROXY_PREFIX}`;
  const _C = `${_wf}${JS_PROXY_PREFIX}`;
  const _CA = _RN => _RN.startsWith(SAFE_PROXY_PREFIX) || _RN.startsWith(JS_PROXY_PREFIX) || _RN.startsWith(_G) || _RN.startsWith(_C);
  let _WS = _TH.replace(/@import\s+(?:url\(\s*)?(["'])(.*?)\1\s*\)?([^;]*);/gi, (_P, _j, _FU, _pf) => {
    const _vO = _FU.trim();
    if (_CA(_vO)) {
      return `@import url("${_vO}")${_pf || ""};`;
    }
    const _oP = rewriteUrlForProxy(_vO, _Ih, _xw, _QT, false, _gh, _E, _V);
    return _oP ? `@import url("${_oP}")${_pf || ""};` : "";
  });
  _WS = _WS.replace(/url\(\s*(["']?)(.*?)\1\s*\)/gi, (_YC, _j, _FU) => {
    const _RN = _FU.trim();
    if (!_RN || /^(data:|blob:|#)/i.test(_RN) || _CA(_RN)) {
      return _YC;
    }
    const _oP = rewriteUrlForProxy(_RN, _Ih, _xw, _QT, false, _gh, _E, _V);
    return _oP ? `url("${_oP}")` : "url(\"data:,\")";
  });
  return _WS.replace(/<\/style/gi, "<\\/style");
}
function rewriteHlsManifest(_Bt, _Ih, _gL, _xw, _QT) {
  if (!_Bt) {
    return "";
  }
  const _gh = _gL.hostname;
  return _Bt.split(/\r?\n/).map(_rE => {
    const _vO = _rE.trim();
    if (!_vO) {
      return _rE;
    }
    if (_vO.startsWith("#")) {
      return _rE.replace(/URI="([^"]+)"/gi, (_YC, _Y7) => {
        const _GO = rewriteUrlForProxy(_Y7, _Ih, _xw, _QT, false, _gh, "");
        return _GO ? `URI="${_GO}"` : _YC;
      });
    }
    const _GO = rewriteUrlForProxy(_vO, _Ih, _xw, _QT, false, _gh, "");
    return _GO || _rE;
  }).join("\n");
}
function rewriteDashManifest(_Bt, _Ih, _gL, _xw, _QT) {
  if (!_Bt || !_Bt.includes("BaseURL")) {
    return _Bt || "";
  }
  const _gh = _gL.hostname;
  return _Bt.replace(/(<BaseURL\b[^>]*>)([^<]+)(<\/BaseURL>)/gi, (_YC, _m2, _FU, _Vy) => {
    const _GO = rewriteUrlForProxy(_FU.trim(), _Ih, _xw, _QT, false, _gh, "");
    return _GO ? `${_m2}${_GO}${_Vy}` : _YC;
  });
}
function renderErrorPageHtml(_mU, _vK = "") {
  const _Mg = escapeHtml(_mU);
  const _Pq = _vK ? `HTTP ${_vK}` : "NOVA PROXY";
  return `<!doctype html><html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>NOVA Proxy Error</title><body style="font:16px/1.7 system-ui,sans-serif;background:#f5f7fb;color:#253247;padding:32px"><main data-nova-error="1" style="max-width:760px;margin:auto"><small>${_Pq}</small><h1>ページを表示できません</h1><p>${_Mg}</p><p>接続先の応答、広告ブロック設定、またはURL形式を確認してください。</p></main></body></html>`;
}
function createHtmlResponseHeaders(_vK = 200, _XV = false, _wf = "") {
  return new Headers({
    "content-type": "text/html; charset=utf-8",
    "content-security-policy": _XV ? buildJsModeCsp(_wf) : SAFE_MODE_CSP,
    "x-content-type-options": "nosniff",
    "x-robots-tag": X_ROBOTS_TAG_VALUE,
    "referrer-policy": "same-origin",
    "x-frame-options": "SAMEORIGIN",
    "cache-control": "no-store",
    "x-nova-proxy": NOVA_PROXY_VERSION
  });
}
function isDocumentNavigationRequest(_CH) {
  const _Zb = (_CH.headers.get("sec-fetch-dest") || "").toLowerCase();
  if (_Zb === "document" || _Zb === "iframe") {
    return true;
  }
  if (_Zb && _Zb !== "empty") {
    return false;
  }
  const _Z = (_CH.headers.get("accept") || "").toLowerCase();
  return _Z.includes("text/html") || _Z.includes("application/xhtml+xml");
}
function looksLikeJson(_la) {
  const _gW = new Uint8Array(_la, 0, Math.min(_la.byteLength, 256));
  let _Sk = 0;
  if (_gW.length >= 3 && _gW[0] === 239 && _gW[1] === 187 && _gW[2] === 191) {
    _Sk = 3;
  }
  while (_Sk < _gW.length && (_gW[_Sk] === 32 || _gW[_Sk] === 9 || _gW[_Sk] === 10 || _gW[_Sk] === 13)) {
    _Sk++;
  }
  if (_Sk >= _gW.length) {
    return false;
  }
  return _gW[_Sk] === 123 || _gW[_Sk] === 91;
}
function detectHtmlCharset(_la, _sZ) {
  const _n7 = _sZ.match(/charset\s*=\s*["']?([^;\s"']+)/i);
  if (_n7?.[1]) {
    return _n7[1];
  }
  const _S4 = new TextDecoder("latin1").decode(_la.slice(0, 1024));
  const _CP = _S4.match(/<meta[^>]+charset\s*=\s*["']?([a-z0-9._-]+)/i);
  if (_CP?.[1]) {
    return _CP[1];
  }
  return "utf-8";
}
function sanitizeWebSocketCloseCode(_tN) {
  if (typeof _tN !== "number") {
    return undefined;
  }
  if (_tN === 1000 || _tN >= 3000 && _tN <= 4999) {
    return _tN;
  }
  return undefined;
}
async function proxyWebSocket(_CH, _jI, _gL, _xw) {
  const _y1 = new Headers({
    upgrade: "websocket",
    "user-agent": _CH.headers.get("user-agent") || DEFAULT_USER_AGENT,
    origin: _jI.origin
  });
  const _D = _CH.headers.get("accept-language");
  if (_D) {
    _y1.set("accept-language", _D);
  }
  const _O1 = _CH.headers.get("sec-websocket-protocol");
  if (_O1) {
    _y1.set("sec-websocket-protocol", _O1);
  }
  const _B5 = buildUpstreamCookieHeader(_CH.headers.get("cookie"), _jI.hostname);
  if (_B5) {
    _y1.set("cookie", _B5);
  }
  const _a6 = await fetch(_jI.toString(), {
    method: "GET",
    headers: _y1
  });
  const _lJ = _a6.webSocket;
  if (!_lJ) {
    _a6.body?.cancel();
    return new Response("Upstream rejected WebSocket upgrade", {
      status: _a6.status >= 400 ? _a6.status : 502
    });
  }
  const _E1 = new WebSocketPair();
  const _fj = _E1[0];
  const _vx = _E1[1];
  {
    _vx.accept();
    _lJ.accept();
    _vx.addEventListener("message", _uQ => {
      try {
        _lJ.send(_uQ.data);
      } catch {}
    });
    _lJ.addEventListener("message", _uQ => {
      try {
        _vx.send(_uQ.data);
      } catch {}
    });
    _vx.addEventListener("close", _uQ => {
      try {
        const _tN = sanitizeWebSocketCloseCode(_uQ.code);
        if (_tN !== undefined) {
          _lJ.close(_tN, _uQ.reason || "");
        } else {
          _lJ.close();
        }
      } catch {}
    });
    _lJ.addEventListener("close", _uQ => {
      try {
        const _tN = sanitizeWebSocketCloseCode(_uQ.code);
        if (_tN !== undefined) {
          _vx.close(_tN, _uQ.reason || "");
        } else {
          _vx.close();
        }
      } catch {}
    });
    _vx.addEventListener("error", () => {
      try {
        _lJ.close(1011, "Client error");
      } catch {}
    });
    _lJ.addEventListener("error", () => {
      try {
        _vx.close(1011, "Upstream error");
      } catch {}
    });
  }
  const _pS = new Headers({
    "x-nova-proxy": NOVA_PROXY_VERSION
  });
  const _db = _a6.headers.get("sec-websocket-protocol");
  if (_db) {
    _pS.set("sec-websocket-protocol", _db);
  }
  appendProxiedSetCookies(_pS, _a6.headers, _jI.hostname, _gL, _xw);
  return new Response(null, {
    status: 101,
    webSocket: _fj,
    headers: _pS
  });
}
function createHtmlRewriter(_cJ, _gL, _xw, _zy) {
  const {
    jsEnabled: _XV,
    prefix: _QT,
    isDocumentNavigation: _Y0,
    adblockEnabled: _s = true,
    adblockFilter: _E = "",
    adblockMode: _a = "standard",
    cosmeticEnabled: _L2 = true
  } = _zy;
  const _gh = _gL.hostname;
  const _V = {
    remaining: MAX_ADBLOCK_FILTER_CHECKS_PER_PAGE,
    enabled: Boolean(_s),
    strict: _a === "strict",
    blockedCount: 0
  };
  let _oa = "";
  let _Yb = false;
  let _K3 = "";
  let _V0 = false;
  let _pe = false;
  const _t8 = _XV && _Y0;
  const _w0 = _s && _L2 ? `<link rel="stylesheet" href="/__nova/cosmetic.css">` : "";
  const _ka = `<script src="/__nova/boot.js" data-nova-origin="${escapeHtml(_cJ.origin)}" data-nova-prefix="${JS_PROXY_PREFIX}" data-nova-ws-prefix="${WS_PROXY_PREFIX}" data-nova-adblock="${_s ? "1" : "0"}" data-nova-cosmetic="${_s && _L2 ? "1" : "0"}" data-nova-ab-mode="${escapeHtml(_a)}"></script>${_w0}`;
  const _FW = new HTMLRewriter().on("base", {
    element(_Di) {
      _Di.remove();
    }
  }).on("object, embed, applet, portal, frame, frameset", {
    element(_Di) {
      _Di.remove();
    }
  }).on("meta[http-equiv]", {
    element(_Di) {
      const _TJ = (_Di.getAttribute("http-equiv") || "").trim().toLowerCase();
      if (_TJ === "refresh") {
        const _oP = rewriteRefreshContent(_Di.getAttribute("content"), _cJ, _xw, _QT, _gh);
        if (_oP) {
          _Di.setAttribute("content", _oP);
        } else {
          _Di.remove();
        }
        return;
      }
      _Di.remove();
    }
  });
  {
    if (_t8) {
      _FW.on("head", {
        element(_Di) {
          if (!_pe) {
            _Di.prepend(_ka, {
              html: true
            });
            _pe = true;
          }
        }
      }).on("body", {
        element(_Di) {
          if (!_pe) {
            _Di.prepend(_ka, {
              html: true
            });
            _pe = true;
          }
        }
      });
    }
    if (_XV) {
      _FW.on("script", {
        element(_Di) {
          const _ej = decodeHtmlEntities(_Di.getAttribute("src"));
          if (_ej) {
            _V0 = false;
            _K3 = "";
            const _oP = rewriteUrlForProxy(_ej, _cJ, _xw, _QT, false, _gh, _E, _V);
            if (_oP) {
              _Di.setAttribute("src", _oP);
            } else {
              _Di.remove();
            }
          } else {
            _V0 = isJavaScriptScriptType(_Di.getAttribute("type"));
            _K3 = "";
            _Di.onEndTag(() => {
              _V0 = false;
              _K3 = "";
            });
          }
          _Di.removeAttribute("integrity");
          _Di.removeAttribute("crossorigin");
          _Di.removeAttribute("nonce");
        },
        text(_Bt) {
          if (!_V0) {
            return;
          }
          try {
            if (_K3.length + _Bt.text.length > MAX_INLINE_SCRIPT_BYTES) {
              if (_K3) {
                _Bt.before(_K3, {
                  html: true
                });
                _K3 = "";
              }
              _V0 = false;
              return;
            }
            _K3 += _Bt.text;
            if (_Bt.lastInTextNode) {
              const _oP = rewriteScriptLocationReferences(_K3, true, MAX_INLINE_SCRIPT_BYTES);
              _Bt.replace(_oP, {
                html: true
              });
              _K3 = "";
              _V0 = false;
            } else {
              _Bt.remove();
            }
          } catch {
            _V0 = false;
            _K3 = "";
          }
        }
      }).on("iframe", {
        element(_Di) {
          const _ej = decodeHtmlEntities(_Di.getAttribute("src"));
          if (_ej && !/^(about:blank|data:|blob:)/i.test(_ej.trim())) {
            const _oP = rewriteUrlForProxy(_ej, _cJ, _xw, _QT, true, _gh, _E, _V);
            if (_oP) {
              _Di.setAttribute("src", _oP);
            } else {
              _Di.remove();
              return;
            }
          }
          _Di.removeAttribute("srcdoc");
          _Di.removeAttribute("credentialless");
        }
      });
    } else {
      _FW.on("script, iframe", {
        element(_Di) {
          _Di.remove();
        }
      });
    }
    _FW.on("link", {
      element(_Di) {
        const _mo = (_Di.getAttribute("rel") || "").toLowerCase().split(/\s+/).filter(Boolean);
        const _1 = _XV ? ["stylesheet", "preload", "modulepreload", "manifest", "icon", "shortcut", "apple-touch-icon"] : ["stylesheet"];
        if (!_mo.some(_y6 => _1.includes(_y6))) {
          _Di.remove();
          return;
        }
        const _wK = decodeHtmlEntities(_Di.getAttribute("href"));
        const _oP = _wK && rewriteUrlForProxy(_wK, _cJ, _xw, _QT, false, _gh, _E, _V);
        if (_oP) {
          _Di.setAttribute("href", _oP);
          _Di.removeAttribute("integrity");
          _Di.removeAttribute("crossorigin");
          _Di.removeAttribute("nonce");
        } else {
          _Di.remove();
        }
      }
    }).on("a, area", {
      element(_Di) {
        const _wK = decodeHtmlEntities(_Di.getAttribute("href"));
        if (_wK) {
          const _vO = _wK.trim();
          if (_vO && !_vO.startsWith("#")) {
            if (!(_XV && /^javascript:/i.test(_vO))) {
              const _oP = rewriteUrlForProxy(_vO, _cJ, _xw, _QT, true, _gh, "");
              if (_oP) {
                _Di.setAttribute("href", _oP);
              } else {
                _Di.removeAttribute("href");
              }
            }
          }
        }
        const _kB = (_Di.getAttribute("target") || "").trim().toLowerCase();
        if (_kB === "_blank") {
          _Di.setAttribute("data-nova-blank", "1");
        }
        _Di.removeAttribute("target");
        _Di.removeAttribute("ping");
      }
    }).on("form", {
      element(_Di) {
        const _Ca = decodeHtmlEntities(_Di.getAttribute("action"));
        const _4 = _Ca && _Ca.trim() ? _Ca.trim() : _cJ.toString();
        const _oP = rewriteUrlForProxy(_4, _cJ, _xw, _QT, false, _gh, "");
        if (_oP) {
          _Di.setAttribute("action", _oP);
        } else {
          _Di.setAttribute("action", buildBlockedPagePath(_4, _cJ));
        }
        const _Ci = (_Di.getAttribute("method") || "GET").trim().toUpperCase();
        _Di.setAttribute("method", _Ci === "POST" ? "POST" : "GET");
        const _If = (_Di.getAttribute("enctype") || "").trim().toLowerCase();
        if (_If && !["application/x-www-form-urlencoded", "multipart/form-data", "text/plain"].includes(_If)) {
          _Di.setAttribute("enctype", "application/x-www-form-urlencoded");
        }
        _Di.removeAttribute("target");
      }
    }).on("button, input", {
      element(_Di) {
        const _EM = decodeHtmlEntities(_Di.getAttribute("formaction"));
        if (_EM && _EM.trim()) {
          const _oP = rewriteUrlForProxy(_EM.trim(), _cJ, _xw, _QT, false, _gh, "");
          if (_oP) {
            _Di.setAttribute("formaction", _oP);
          } else {
            _Di.setAttribute("formaction", buildBlockedPagePath(_EM.trim(), _cJ));
          }
        }
        const _pI = (_Di.getAttribute("formmethod") || "").trim().toUpperCase();
        if (_pI) {
          _Di.setAttribute("formmethod", _pI === "POST" ? "POST" : "GET");
        }
        _Di.removeAttribute("formtarget");
      }
    }).on("img", {
      element(_Di) {
        const _ej = decodeHtmlEntities(_Di.getAttribute("src"));
        if (_ej) {
          const _vO = _ej.trim();
          if (!/^(data:image\/|blob:)/i.test(_vO)) {
            const _oP = rewriteUrlForProxy(_vO, _cJ, _xw, _QT, false, _gh, _E, _V);
            if (_oP) {
              _Di.setAttribute("src", _oP);
            } else {
              _Di.remove();
              return;
            }
          }
        }
        const _Eg = _Di.getAttribute("srcset");
        if (_Eg) {
          const _ng = rewriteSrcset(_Eg, _cJ, _xw, _QT, _gh, _E, _V);
          if (_ng) {
            _Di.setAttribute("srcset", _ng);
          } else {
            _Di.removeAttribute("srcset");
          }
        }
        _Di.removeAttribute("loading");
        _Di.removeAttribute("crossorigin");
      }
    }).on("video", {
      element(_Di) {
        const _ej = decodeHtmlEntities(_Di.getAttribute("src"));
        if (_ej && !/^blob:/i.test(_ej.trim())) {
          const _oP = rewriteUrlForProxy(_ej, _cJ, _xw, _QT, false, _gh, _E, _V);
          if (_oP) {
            _Di.setAttribute("src", _oP);
          } else {
            _Di.removeAttribute("src");
          }
        }
        const _Gd = decodeHtmlEntities(_Di.getAttribute("poster"));
        if (_Gd) {
          const _Ks = rewriteUrlForProxy(_Gd, _cJ, _xw, _QT, false, _gh, _E, _V);
          if (_Ks) {
            _Di.setAttribute("poster", _Ks);
          } else {
            _Di.removeAttribute("poster");
          }
        }
        _Di.removeAttribute("crossorigin");
      }
    }).on("audio", {
      element(_Di) {
        const _ej = decodeHtmlEntities(_Di.getAttribute("src"));
        if (_ej && !/^blob:/i.test(_ej.trim())) {
          const _oP = rewriteUrlForProxy(_ej, _cJ, _xw, _QT, false, _gh, _E, _V);
          if (_oP) {
            _Di.setAttribute("src", _oP);
          } else {
            _Di.removeAttribute("src");
          }
        }
        _Di.removeAttribute("crossorigin");
      }
    }).on("source", {
      element(_Di) {
        const _ej = decodeHtmlEntities(_Di.getAttribute("src"));
        const _Eg = _Di.getAttribute("srcset");
        let _tx = false;
        if (_ej) {
          const _oP = rewriteUrlForProxy(_ej, _cJ, _xw, _QT, false, _gh, _E, _V);
          if (_oP) {
            _Di.setAttribute("src", _oP);
            _tx = true;
          } else {
            _Di.removeAttribute("src");
          }
        }
        if (_Eg) {
          const _ng = rewriteSrcset(_Eg, _cJ, _xw, _QT, _gh, _E, _V);
          if (_ng) {
            _Di.setAttribute("srcset", _ng);
            _tx = true;
          } else {
            _Di.removeAttribute("srcset");
          }
        }
        if (!_tx) {
          _Di.remove();
        }
      }
    }).on("track", {
      element(_Di) {
        const _ej = decodeHtmlEntities(_Di.getAttribute("src"));
        const _oP = _ej && rewriteUrlForProxy(_ej, _cJ, _xw, _QT, false, _gh, _E, _V);
        if (_oP) {
          _Di.setAttribute("src", _oP);
        } else {
          _Di.remove();
        }
      }
    }).on("style", {
      element(_Di) {
        _oa = "";
        _Yb = true;
        _Di.onEndTag(() => {
          _oa = "";
          _Yb = false;
        });
      },
      text(_Bt) {
        if (!_Yb) {
          return;
        }
        try {
          if (_oa.length + _Bt.text.length > MAX_CSS_BYTES) {
            if (_oa) {
              _Bt.before(_oa, {
                html: true
              });
              _oa = "";
            }
            _Yb = false;
            return;
          }
          _oa += _Bt.text;
          if (_Bt.lastInTextNode) {
            const _oP = rewriteCssUrls(_oa, _cJ, _gL, _xw, _QT, _E, _V);
            _Bt.replace(_oP, {
              html: true
            });
            _oa = "";
            _Yb = false;
          } else {
            _Bt.remove();
          }
        } catch {
          _oa = "";
          _Yb = false;
        }
      }
    });
  }
  if (_XV) {
    _FW.on("[style]", {
      element(_Di) {
        const _Qx = _Di.getAttribute("style");
        if (_Qx && (_Qx.includes("url(") || _Qx.includes("URL("))) {
          _Di.setAttribute("style", rewriteCssUrls(decodeHtmlEntities(_Qx), _cJ, _gL, _xw, _QT, _E, _V));
        }
      }
    }).on("[background]", {
      element(_Di) {
        _Di.removeAttribute("background");
      }
    });
  } else {
    _FW.on("*", {
      element(_Di) {
        const _Oj = _Di.tagName.toLowerCase();
        const _6 = new Set(["img", "source", "video", "audio", "track"]);
        for (const [_lC] of [..._Di.attributes]) {
          const _dQ = _lC.toLowerCase();
          if (_dQ.startsWith("on") || ["srcdoc", "autofocus", "background", "xlink:href"].includes(_dQ)) {
            _Di.removeAttribute(_lC);
            continue;
          }
          if (_dQ === "src" && !_6.has(_Oj)) {
            _Di.removeAttribute(_lC);
          }
          if (_dQ === "formaction" && _Oj !== "button" && _Oj !== "input") {
            _Di.removeAttribute(_lC);
          }
          if (_dQ === "action" && _Oj !== "form") {
            _Di.removeAttribute(_lC);
          }
          if (_dQ === "srcset" && _Oj !== "img" && _Oj !== "source") {
            _Di.removeAttribute(_lC);
          }
          if (_dQ === "style") {
            const _Qx = _Di.getAttribute(_lC);
            if (_Qx && (_Qx.includes("url(") || _Qx.includes("URL("))) {
              _Di.setAttribute(_lC, rewriteCssUrls(decodeHtmlEntities(_Qx), _cJ, _gL, _xw, _QT, _E, _V));
            }
          }
        }
        _Di.removeAttribute("target");
        _Di.removeAttribute("ping");
      }
    });
  }
  return {
    rewriter: _FW,
    bootTag: _ka,
    wasBootInjected: () => _pe
  };
}
async function rewriteHtmlResponse(_Lj, _cJ, _gL, _xw, _zy) {
  const {
    jsEnabled: _XV,
    isDocumentNavigation: _Y0
  } = _zy;
  const _wf = _gL.origin;
  const _iT = _Lj.headers.get("content-type") || "";
  const _sZ = _iT.toLowerCase();
  const _ah = /charset\s*=\s*["']?utf-?8\b/i.test(_sZ);
  if (_Y0 && _ah) {
    const {
      rewriter: _FW
    } = createHtmlRewriter(_cJ, _gL, _xw, _zy);
    const _Xm = new Response(_Lj.body, {
      status: 200,
      headers: {
        "content-type": "text/html; charset=utf-8"
      }
    });
    const _f4 = _FW.transform(_Xm);
    const _qA = createHtmlResponseHeaders(_Lj.status, _XV, _wf);
    const _yF = _Lj.headers.get("refresh");
    if (_yF) {
      const _Cl = rewriteRefreshContent(_yF, _cJ, _xw, _zy.prefix, _gL.hostname);
      if (_Cl) {
        _qA.set("refresh", _Cl);
      }
    }
    appendProxiedSetCookies(_qA, _Lj.headers, _cJ.hostname, _gL, _xw);
    return new Response(_f4.body, {
      status: 200,
      headers: _qA
    });
  }
  const _la = await readResponseBodyWithLimit(_Lj, MAX_HTML_BYTES);
  if (_XV && !_Y0 && looksLikeJson(_la)) {
    const _qA = new Headers({
      "content-type": _iT || "application/json; charset=utf-8",
      "cache-control": "no-store",
      "x-nova-proxy": NOVA_PROXY_VERSION,
      "x-nova-upstream-status": String(_Lj.status)
    });
    copySafeResponseHeaders(_qA, _Lj.headers);
    appendProxiedSetCookies(_qA, _Lj.headers, _cJ.hostname, _gL, _xw);
    return new Response(_la, {
      status: _Lj.status,
      headers: _qA
    });
  }
  const _fO = detectHtmlCharset(_la, _sZ);
  let _C4;
  try {
    _C4 = new TextDecoder(_fO);
  } catch {
    _C4 = new TextDecoder("utf-8");
  }
  const _jS = _C4.decode(_la);
  const _Xm = new Response(_jS, {
    headers: {
      "content-type": "text/html; charset=utf-8"
    }
  });
  const {
    rewriter: _FW,
    bootTag: _ka,
    wasBootInjected: _gT
  } = createHtmlRewriter(_cJ, _gL, _xw, _zy);
  const _f4 = _FW.transform(_Xm);
  let _cw;
  {
    try {
      _cw = await _f4.text();
    } catch (_zU) {
      const _Fz = renderErrorPageHtml(`ページの表示処理中にエラーが発生しました。`);
      const _qA = createHtmlResponseHeaders(502, false, _wf);
      return new Response(_Fz, {
        status: 502,
        headers: _qA
      });
    }
    if (_XV && _Y0 && !_gT() && _cw) {
      _cw = `${_ka}\n${_cw}`;
    }
    if (!_cw || !_cw.trim()) {
      if (!_Y0) {
        const _qA = new Headers({
          "content-type": _iT || "text/html; charset=utf-8",
          "cache-control": "no-store",
          "x-robots-tag": X_ROBOTS_TAG_VALUE,
          "x-nova-proxy": NOVA_PROXY_VERSION,
          "x-nova-upstream-status": String(_Lj.status)
        });
        appendProxiedSetCookies(_qA, _Lj.headers, _cJ.hostname, _gL, _xw);
        return new Response("", {
          status: _Lj.status,
          headers: _qA
        });
      }
      const _Fz = renderErrorPageHtml("接続先からHTMLを取得しましたが、表示できる内容が空でした。");
      const _qA = createHtmlResponseHeaders(502, false, _wf);
      return new Response(_Fz, {
        status: 502,
        headers: _qA
      });
    }
  }
  const _qA = createHtmlResponseHeaders(_Lj.status, _XV, _wf);
  const _XW = _Lj.headers.get("refresh");
  if (_XW) {
    const _Cl = rewriteRefreshContent(_XW, _cJ, _xw, _zy.prefix, _gL.hostname);
    if (_Cl) {
      _qA.set("refresh", _Cl);
    }
  }
  appendProxiedSetCookies(_qA, _Lj.headers, _cJ.hostname, _gL, _xw);
  return new Response(_cw, {
    status: 200,
    headers: _qA
  });
}
async function handleProxyRequest(_CH, _xw) {
  const _Nq = _CH.method.toUpperCase();
  const _gL = new URL(_CH.url);
  const _nR = isDocumentNavigationRequest(_CH);
  const _hX = (_CH.headers.get("sec-fetch-dest") || "").toLowerCase();
  try {
    const {
      jsEnabled: _XV,
      isWsRoute: _Uc,
      prefix: _QT,
      target: _jI,
      needsTrailingSlashRedirect: _Rq
    } = parseProxyRequestUrl(_gL, _xw);
    const _q3 = (_CH.headers.get("upgrade") || "").toLowerCase() === "websocket";
    const _w9 = parseProxyUrlContext(_CH.headers.get("referer"), _gL, _xw) || parseProxyUrlContext(_CH.headers.get("x-nova-client-url"), _gL, _xw);
    const _Q = getAdblockAllowlistHosts(_CH);
    const _wG = _nR ? _jI.hostname : _w9 ? _w9.target.hostname : _jI.hostname;
    const _SH = _Q.length > 0 && hostMatchesList(_wG.toLowerCase(), _Q);
    const _s = isAdblockEnabled(_CH) && !_SH;
    const _a = getAdblockMode(_CH);
    const _q4 = _a === "strict";
    const _E = _s ? await loadAdblockFilterList(_xw) : "";
    if (_s && isUrlBlockedByAdblock(_jI, _E, null, _xw, _q4, !_nR)) {
      return createBlockedAdResponse(_CH, _jI, _nR, _q3 || _Uc, _gL.origin);
    }
    if (_q3 || _Uc) {
      if (!_XV) {
        return new Response("WebSocket disabled in safe mode", {
          status: 403
        });
      }
      if (!_q3) {
        return new Response("Expected Upgrade: websocket", {
          status: 426
        });
      }
      return proxyWebSocket(_CH, _jI, _gL, _xw);
    }
    const _R = _XV ? ["GET", "HEAD", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"] : ["GET", "HEAD", "POST"];
    if (!_R.includes(_Nq)) {
      return new Response("Method not allowed", {
        status: 405
      });
    }
    if (_Rq && (_Nq === "GET" || _Nq === "HEAD")) {
      return Response.redirect(`${_gL.origin}${buildProxyPath(_jI, _QT)}`, 308);
    }
    if (_Nq === "OPTIONS" && _XV) {
      return new Response(null, {
        status: 204,
        headers: {
          "access-control-allow-origin": _gL.origin,
          "access-control-allow-methods": "GET, HEAD, POST, PUT, PATCH, DELETE, OPTIONS",
          "access-control-allow-headers": _CH.headers.get("access-control-request-headers") || "*",
          "x-nova-proxy": NOVA_PROXY_VERSION
        }
      });
    }
    const _y1 = new Headers();
    if (_XV) {
      for (const [_Yt, _RN] of _CH.headers.entries()) {
        const _AM = _Yt.toLowerCase();
        if (STRIPPED_REQUEST_HEADERS.has(_AM)) {
          continue;
        }
        if (_AM.startsWith("cf-") || _AM.startsWith("x-forwarded-") || _AM.startsWith("x-nova-") || _AM.startsWith("sec-fetch-")) {
          continue;
        }
        _y1.set(_Yt, _RN);
      }
    } else {
      for (const _G5 of ["accept", "accept-language", "sec-ch-ua", "sec-ch-ua-mobile", "sec-ch-ua-platform", "upgrade-insecure-requests"]) {
        const _Ns = _CH.headers.get(_G5);
        if (_Ns) {
          _y1.set(_G5, _Ns);
        }
      }
      if (_Nq === "GET" || _Nq === "HEAD") {
        for (const _AW of ["range", "if-range", "if-none-match", "if-modified-since"]) {
          const _Ns = _CH.headers.get(_AW);
          if (_Ns) {
            _y1.set(_AW, _Ns);
          }
        }
      }
    }
    const _YN = getUserAgentPresetKey(_CH);
    if (_YN !== "auto") {
      _y1.set("user-agent", USER_AGENT_PRESETS[_YN]);
      for (const _e8 of ["sec-ch-ua", "sec-ch-ua-mobile", "sec-ch-ua-platform", "sec-ch-ua-full-version-list", "sec-ch-ua-arch", "sec-ch-ua-model"]) {
        _y1.delete(_e8);
      }
    } else if (!_y1.has("user-agent")) {
      _y1.set("user-agent", _CH.headers.get("user-agent") || DEFAULT_USER_AGENT);
    }
    if (!_y1.has("accept")) {
      _y1.set("accept", "text/html,application/xhtml+xml,text/css,image/*,video/*,audio/*,*/*;q=0.8");
    }
    if (!_y1.has("accept-language")) {
      _y1.set("accept-language", "ja,en-US;q=0.9,en;q=0.8");
    }
    const _B5 = buildUpstreamCookieHeader(_CH.headers.get("cookie"), _jI.hostname);
    if (_B5) {
      _y1.set("cookie", _B5);
    }
    const _m6 = parseProxyUrlContext(_CH.headers.get("referer"), _gL, _xw) || parseProxyUrlContext(_CH.headers.get("x-nova-client-url"), _gL, _xw);
    if (_m6) {
      _y1.set("referer", _m6.target.toString());
    } else if (_XV || _Nq === "POST") {
      _y1.set("referer", `${_jI.origin}/`);
    }
    if (_Nq !== "GET" && _Nq !== "HEAD") {
      _y1.set("origin", _m6 ? _m6.target.origin : _jI.origin);
    }
    let _ZF;
    if (!["GET", "HEAD", "OPTIONS"].includes(_Nq)) {
      const _sZ = _CH.headers.get("content-type") || "";
      const _FR = _sZ.split(";")[0].trim().toLowerCase();
      if (!_XV && _FR && !["application/x-www-form-urlencoded", "multipart/form-data", "text/plain"].includes(_FR)) {
        return new Response(renderErrorPageHtml(`安全モードではこのPOST送信形式は未対応です（${_FR}）。`), {
          status: 415,
          headers: createHtmlResponseHeaders(415, false, _gL.origin)
        });
      }
      if (_sZ) {
        _y1.set("content-type", _sZ);
      }
      _ZF = _XV ? _CH.body : await readRequestBodyWithLimit(_CH, MAX_REQUEST_BODY_BYTES);
    }
    const _Lj = await fetch(_jI.toString(), {
      method: _Nq,
      redirect: "manual",
      headers: _y1,
      body: _ZF
    });
    if ([301, 302, 303, 307, 308].includes(_Lj.status)) {
      const location = _Lj.headers.get("location");
      _Lj.body?.cancel();
      if (!location) {
        throw new ProxyError("リダイレクト先が指定されていません。", 502);
      }
      const _tO = new URL(location, _jI);
      let _Ts;
      if (_tO.hostname.toLowerCase().replace(/\.$/, "") === _gL.hostname.toLowerCase().replace(/\.$/, "") && /^\/p\/(?:js\/)?https\//i.test(_tO.pathname)) {
        _Ts = parseProxyRequestUrl(_tO, _xw).target;
      } else {
        _tO.pathname = stripNestedProxyPrefixes(_tO.pathname);
        _Ts = validateTargetUrl(_tO.toString(), _xw, _gL.hostname);
      }
      const _eS = new Headers({
        location: buildProxyPath(_Ts, _QT),
        "cache-control": "no-store",
        "x-nova-proxy": NOVA_PROXY_VERSION
      });
      appendProxiedSetCookies(_eS, _Lj.headers, _jI.hostname, _gL, _xw);
      return new Response(null, {
        status: _Lj.status,
        headers: _eS
      });
    }
    if (_Lj.status === 204 || _Lj.status === 304 || _Lj.status === 416) {
      _Lj.body?.cancel();
      const _qA = new Headers({
        "x-nova-proxy": NOVA_PROXY_VERSION
      });
      for (const _lC of ["content-range", "etag", "last-modified", "cache-control", "accept-ranges"]) {
        const _RN = _Lj.headers.get(_lC);
        if (_RN) {
          _qA.set(_lC, _RN);
        }
      }
      appendProxiedSetCookies(_qA, _Lj.headers, _jI.hostname, _gL, _xw);
      return new Response(null, {
        status: _Lj.status,
        headers: _qA
      });
    }
    const _iT = _Lj.headers.get("content-type") || "";
    const _cD = _iT.split(";")[0].trim().toLowerCase();
    const _V5 = _cD === "text/html" || _cD === "application/xhtml+xml";
    if (!_Lj.ok && _Lj.status !== 206) {
      if (_XV && !_nR) {
        const _Mv = new Headers({
          "content-type": _iT || "text/plain; charset=utf-8",
          "cache-control": "no-store",
          "x-nova-proxy": NOVA_PROXY_VERSION,
          "x-nova-error-source": "upstream",
          "x-nova-upstream-status": String(_Lj.status)
        });
        copySafeResponseHeaders(_Mv, _Lj.headers);
        appendProxiedSetCookies(_Mv, _Lj.headers, _jI.hostname, _gL, _xw);
        return new Response(_Nq === "HEAD" ? null : _Lj.body, {
          status: _Lj.status,
          headers: _Mv
        });
      }
      _Lj.body?.cancel();
      if (_nR || _V5) {
        const _YL = renderErrorPageHtml(`接続先が ${_Lj.status} を返しました。検索エンジン側の制限（429など）または存在しないページの可能性があります。`, _Lj.status);
        const _qA = createHtmlResponseHeaders(_Lj.status, false, _gL.origin);
        appendProxiedSetCookies(_qA, _Lj.headers, _jI.hostname, _gL, _xw);
        return new Response(_YL, {
          status: 502,
          headers: _qA
        });
      }
      return new Response("Resource unavailable", {
        status: _Lj.status >= 400 ? _Lj.status : 502,
        headers: {
          "x-nova-error-source": "upstream"
        }
      });
    }
    const _zu = _jI.pathname.toLowerCase();
    const _vy = _hX === "script" || _hX === "worker" || _zu.endsWith(".js") || _zu.endsWith(".mjs");
    const _aO = _hX === "style" || _zu.endsWith(".css");
    const _Gk = _cD === "text/css" || _aO && (!_cD || _cD === "application/octet-stream" || _cD === "binary/octet-stream");
    const _NM = ["application/javascript", "text/javascript", "application/x-javascript", "text/ecmascript", "application/ecmascript"].includes(_cD) || _XV && _vy && (!_cD || _cD === "application/octet-stream" || _cD === "binary/octet-stream" || _cD === "text/plain");
    const _JE = _cD.startsWith("image/");
    const _K7 = _cD.startsWith("font/") || _cD.includes("font-woff") || _cD === "application/vnd.ms-fontobject" || _cD === "application/x-font-ttf" || _cD === "application/font-sfnt";
    const _WH = _cD.startsWith("video/") || _cD.startsWith("audio/") || _cD === "application/ogg" || _cD === "application/vnd.apple.mpegurl" || _cD === "application/x-mpegurl" || _cD === "application/dash+xml";
    const _wC = _cD === "text/plain" || _cD === "text/vtt";
    const _ci = _cD === "application/json" || _cD.endsWith("+json") || _cD === "application/xml" || _cD === "text/xml" || _cD.endsWith("+xml") || _cD === "application/wasm" || _cD === "application/manifest+json" || _cD === "application/octet-stream" || _cD === "binary/octet-stream" || _cD === "text/event-stream" || _cD === "text/csv";
    if (_V5) {
      if (_Nq === "HEAD") {
        _Lj.body?.cancel();
        const _qA = createHtmlResponseHeaders(_Lj.status, _XV, _gL.origin);
        appendProxiedSetCookies(_qA, _Lj.headers, _jI.hostname, _gL, _xw);
        return new Response(null, {
          status: 200,
          headers: _qA
        });
      }
      return rewriteHtmlResponse(_Lj, _jI, _gL, _xw, {
        jsEnabled: _XV,
        prefix: _QT,
        isDocumentNavigation: _nR,
        adblockEnabled: _s,
        adblockFilter: _E,
        adblockMode: _a,
        cosmeticEnabled: isCosmeticFilteringEnabled(_CH)
      });
    }
    if (_Gk) {
      const _qA = new Headers({
        "content-type": "text/css; charset=utf-8",
        "cache-control": "public, max-age=300",
        "x-content-type-options": "nosniff",
        "cross-origin-resource-policy": "same-origin",
        "x-nova-proxy": NOVA_PROXY_VERSION
      });
      appendProxiedSetCookies(_qA, _Lj.headers, _jI.hostname, _gL, _xw);
      if (_Nq === "HEAD") {
        _Lj.body?.cancel();
        return new Response(null, {
          status: 200,
          headers: _qA
        });
      }
      const _Qr = Number(_Lj.headers.get("content-length") || 0);
      if (_Qr > MAX_CSS_BYTES) {
        return new Response(_Lj.body, {
          status: 200,
          headers: _qA
        });
      }
      const _m5 = await readStreamWithLimit(_Lj.body, MAX_CSS_BYTES);
      if (_m5.exceeded) {
        return new Response(_m5.stream, {
          status: 200,
          headers: _qA
        });
      }
      const _TH = new TextDecoder("utf-8").decode(_m5.bytes);
      const _oP = rewriteCssUrls(_TH, _jI, _gL, _xw, _QT, _E, {
        remaining: 10,
        enabled: _s,
        strict: _q4
      });
      return new Response(_oP, {
        status: 200,
        headers: _qA
      });
    }
    if (_NM) {
      if (!_XV) {
        _Lj.body?.cancel();
        return new Response("JavaScript disabled in safe mode", {
          status: 415
        });
      }
      const _qA = new Headers({
        "content-type": "application/javascript; charset=utf-8",
        "cache-control": "private, no-cache",
        "x-content-type-options": "nosniff",
        "cross-origin-resource-policy": "same-origin",
        "x-nova-proxy": NOVA_PROXY_VERSION
      });
      appendProxiedSetCookies(_qA, _Lj.headers, _jI.hostname, _gL, _xw);
      if (_Nq === "HEAD") {
        _Lj.body?.cancel();
        return new Response(null, {
          status: 200,
          headers: _qA
        });
      }
      const _Qr = Number(_Lj.headers.get("content-length") || 0);
      if (_Qr > MAX_JS_BYTES) {
        _qA.set("x-nova-js-mode", "stream");
        return new Response(_Lj.body, {
          status: 200,
          headers: _qA
        });
      }
      const _m5 = await readStreamWithLimit(_Lj.body, MAX_JS_BYTES);
      if (_m5.exceeded) {
        _qA.set("x-nova-js-mode", "stream");
        return new Response(_m5.stream, {
          status: 200,
          headers: _qA
        });
      }
      const _Zf = new TextDecoder("utf-8").decode(_m5.bytes);
      const _Pz = _hX === "worker" || _hX === "sharedworker";
      const _hg = rewriteScriptLocationReferences(_Zf, !_Pz);
      _qA.set("x-nova-js-mode", _hg === _Zf ? "passthrough" : "rewritten");
      return new Response(_hg, {
        status: 200,
        headers: _qA
      });
    }
    const _Sr = _cD === "application/vnd.apple.mpegurl" || _cD === "application/x-mpegurl" || _zu.endsWith(".m3u8");
    const _Ag = _cD === "application/dash+xml" || _zu.endsWith(".mpd");
    if (_Sr || _Ag) {
      const _qA = new Headers({
        "content-type": _iT || (_Sr ? "application/vnd.apple.mpegurl; charset=utf-8" : "application/dash+xml; charset=utf-8"),
        "x-content-type-options": "nosniff",
        "cross-origin-resource-policy": "same-origin",
        "cache-control": "no-store",
        "x-nova-proxy": NOVA_PROXY_VERSION
      });
      appendProxiedSetCookies(_qA, _Lj.headers, _jI.hostname, _gL, _xw);
      if (_Nq === "HEAD") {
        _Lj.body?.cancel();
        return new Response(null, {
          status: 200,
          headers: _qA
        });
      }
      const _m5 = await readStreamWithLimit(_Lj.body, MAX_MANIFEST_BYTES);
      if (_m5.exceeded) {
        return new Response(_m5.stream, {
          status: 200,
          headers: _qA
        });
      }
      const _A9 = new TextDecoder("utf-8").decode(_m5.bytes);
      const _Cn = _Sr ? rewriteHlsManifest(_A9, _jI, _gL, _xw, _QT) : rewriteDashManifest(_A9, _jI, _gL, _xw, _QT);
      return new Response(_Cn, {
        status: 200,
        headers: _qA
      });
    }
    if (_WH) {
      const _qA = new Headers({
        "content-type": _iT || _cD,
        "x-content-type-options": "nosniff",
        "cross-origin-resource-policy": "same-origin",
        "cache-control": "public, max-age=300",
        "x-nova-proxy": NOVA_PROXY_VERSION
      });
      for (const _lC of ["content-length", "content-range", "accept-ranges", "etag", "last-modified"]) {
        const _RN = _Lj.headers.get(_lC);
        if (_RN) {
          _qA.set(_lC, _RN);
        }
      }
      if (!_qA.has("accept-ranges")) {
        _qA.set("accept-ranges", "bytes");
      }
      appendProxiedSetCookies(_qA, _Lj.headers, _jI.hostname, _gL, _xw);
      return new Response(_Nq === "HEAD" ? null : _Lj.body, {
        status: _Lj.status === 206 ? 206 : 200,
        headers: _qA
      });
    }
    if (_JE || _K7) {
      const _qA = new Headers({
        "content-type": _iT || _cD,
        "cache-control": "public, max-age=300",
        "x-content-type-options": "nosniff",
        "cross-origin-resource-policy": "same-origin",
        "x-nova-proxy": NOVA_PROXY_VERSION
      });
      if (_cD === "image/svg+xml" && !_XV) {
        _qA.set("content-security-policy", "default-src 'none'; script-src 'none'; sandbox");
      }
      appendProxiedSetCookies(_qA, _Lj.headers, _jI.hostname, _gL, _xw);
      if (_Nq === "HEAD") {
        _Lj.body?.cancel();
        return new Response(null, {
          status: 200,
          headers: _qA
        });
      }
      return new Response(_Lj.body, {
        status: 200,
        headers: _qA
      });
    }
    if (_wC) {
      const _qA = new Headers({
        "content-type": `${_cD}; charset=utf-8`,
        "x-content-type-options": "nosniff",
        "cache-control": "no-store",
        "x-nova-proxy": NOVA_PROXY_VERSION,
        "x-nova-upstream-status": String(_Lj.status)
      });
      if (!_XV) {
        _qA.set("content-security-policy", "default-src 'none'; frame-ancestors 'self'");
      }
      copySafeResponseHeaders(_qA, _Lj.headers);
      appendProxiedSetCookies(_qA, _Lj.headers, _jI.hostname, _gL, _xw);
      if (_Nq === "HEAD") {
        _Lj.body?.cancel();
        return new Response(null, {
          status: 200,
          headers: _qA
        });
      }
      return new Response(_Lj.body, {
        status: 200,
        headers: _qA
      });
    }
    if (_XV && _ci) {
      const _qA = new Headers({
        "content-type": _iT || _cD,
        "cache-control": "no-store",
        "x-content-type-options": "nosniff",
        "cross-origin-resource-policy": "same-origin",
        "x-nova-proxy": NOVA_PROXY_VERSION
      });
      copySafeResponseHeaders(_qA, _Lj.headers);
      appendProxiedSetCookies(_qA, _Lj.headers, _jI.hostname, _gL, _xw);
      if (_Nq === "HEAD") {
        _Lj.body?.cancel();
        return new Response(null, {
          status: 200,
          headers: _qA
        });
      }
      return new Response(_Lj.body, {
        status: 200,
        headers: _qA
      });
    }
    if (_XV && !_nR) {
      const _qA = new Headers({
        "content-type": _iT || "application/octet-stream",
        "cache-control": "no-store",
        "x-content-type-options": "nosniff",
        "cross-origin-resource-policy": "same-origin",
        "x-nova-proxy": NOVA_PROXY_VERSION
      });
      copySafeResponseHeaders(_qA, _Lj.headers);
      appendProxiedSetCookies(_qA, _Lj.headers, _jI.hostname, _gL, _xw);
      return new Response(_Nq === "HEAD" ? null : _Lj.body, {
        status: _Lj.status,
        headers: _qA
      });
    }
    const _kM = _Lj.headers.get("content-disposition") || "";
    if (/^attachment/i.test(_kM.trim()) || _cD === "application/pdf") {
      const _XZ = new Headers({
        "content-type": _iT || "application/octet-stream",
        "x-content-type-options": "nosniff",
        "x-nova-proxy": NOVA_PROXY_VERSION
      });
      copySafeResponseHeaders(_XZ, _Lj.headers);
      appendProxiedSetCookies(_XZ, _Lj.headers, _jI.hostname, _gL, _xw);
      return new Response(_Nq === "HEAD" ? null : _Lj.body, {
        status: _Lj.status,
        headers: _XZ
      });
    }
    _Lj.body?.cancel();
    if (_nR) {
      return new Response(renderErrorPageHtml(`この形式はまだ表示できません（${_cD || "Content-Type不明"}）。`), {
        status: 415,
        headers: createHtmlResponseHeaders(_Lj.status, false, _gL.origin)
      });
    }
    return new Response("Resource type blocked", {
      status: 415,
      headers: {
        "x-nova-error-source": "worker"
      }
    });
  } catch (_YL) {
    const _vK = _YL instanceof ProxyError ? _YL.status : 502;
    const _mU = _YL instanceof ProxyError ? _YL.message : "ページの取得に失敗しました。";
    if (_nR) {
      const _qA = createHtmlResponseHeaders(_vK, false, _gL.origin);
      return new Response(renderErrorPageHtml(_mU, _vK), {
        status: _vK,
        headers: _qA
      });
    }
    return new Response(_mU, {
      status: _vK,
      headers: {
        "content-type": "text/plain; charset=utf-8",
        "x-nova-error-source": "worker"
      }
    });
  }
}
function handleClearCookiesRequest(_CH) {
  if (_CH.method !== "POST") {
    return jsonResponse({
      error: "POST only"
    }, 405);
  }
  const _gL = new URL(_CH.url);
  const _JT = _CH.headers.get("referer") || "";
  if (_JT.startsWith(`${_gL.origin}/p/`) || _CH.headers.get("x-nova-shell") !== "1") {
    return jsonResponse({
      error: "このAPIはNOVA本体からのみ利用できます。"
    }, 403);
  }
  const _qA = new Headers({
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
    "x-content-type-options": "nosniff"
  });
  const _r2 = _gL.protocol === "https:";
  const _om = _CH.headers.get("cookie") || "";
  let _LE = 0;
  for (const _Un of _om.split(";")) {
    const _vO = _Un.trim();
    const _jD = _vO.indexOf("=");
    if (_jD <= 0) {
      continue;
    }
    const _tz = _vO.slice(0, _jD).trim();
    if (!_tz.startsWith("__np_")) {
      continue;
    }
    const _eC = `${_tz}=; Path=/p/; Max-Age=0; SameSite=Lax${_r2 ? "; Secure" : ""}`;
    _qA.append("set-cookie", _eC);
    _LE += 1;
  }
  return new Response(JSON.stringify({
    ok: true,
    cleared: _LE
  }), {
    status: 200,
    headers: _qA
  });
}
function handlePageRedirectRequest(_CH, _xw) {
  if (_CH.method !== "GET" && _CH.method !== "HEAD") {
    return new Response("GET only", {
      status: 405
    });
  }
  const _gL = new URL(_CH.url);
  try {
    const _jI = validateTargetUrl(_gL.searchParams.get("url"), _xw, _gL.hostname);
    const _eE = _gL.searchParams.get("js") === "1";
    return Response.redirect(`${_gL.origin}${buildProxyPath(_jI, getProxyPrefix(_eE))}`, 302);
  } catch (_YL) {
    return new Response(renderErrorPageHtml(_YL?.message || "不正なURLです。"), {
      status: 400,
      headers: createHtmlResponseHeaders(400, false, _gL.origin)
    });
  }
}
function handleBlockedPageRequest(_CH) {
  const _gL = new URL(_CH.url);
  const _rJ = _gL.searchParams.get("host") || "不明なドメイン";
  return new Response(renderErrorPageHtml(`この送信先・遷移先にはアクセスできません: ${_rJ}`, 403), {
    status: 403,
    headers: createHtmlResponseHeaders(403, false, _gL.origin)
  });
}
async function handleSearchRequest(_CH, _xw) {
  if (_CH.method !== "GET") {
    return jsonResponse({
      error: "GET only"
    }, 405);
  }
  const _gL = new URL(_CH.url);
  const _JT = _CH.headers.get("referer") || "";
  if (_JT.startsWith(`${_gL.origin}/p/`) || _CH.headers.get("x-nova-shell") !== "1") {
    return jsonResponse({
      error: "このAPIはNOVA本体からのみ利用できます。"
    }, 403);
  }
  const _lr = _gL.searchParams.get("q")?.trim() || "";
  if (!_lr || _lr.length > 600) {
    return jsonResponse({
      error: "検索語は1〜600文字で指定してください。"
    }, 400);
  }
  if (!_xw.BRAVE_SEARCH_API_KEY) {
    return jsonResponse({
      configured: false,
      results: []
    });
  }
  try {
    const _y = new URL("https://api.search.brave.com/res/v1/web/search");
    _y.searchParams.set("q", _lr);
    _y.searchParams.set("country", "JP");
    _y.searchParams.set("search_lang", "ja");
    _y.searchParams.set("ui_lang", "ja-JP");
    _y.searchParams.set("safesearch", "moderate");
    _y.searchParams.set("count", "10");
    const _Qn = await fetch(_y, {
      headers: {
        accept: "application/json",
        "x-subscription-token": _xw.BRAVE_SEARCH_API_KEY
      }
    });
    if (!_Qn.ok) {
      return jsonResponse({
        configured: true,
        error: `Brave Search API が HTTP ${_Qn.status} を返しました。`
      }, 502);
    }
    const _Dn = await _Qn.json();
    const _F5 = (_Dn.web?.results || []).slice(0, 10).map(_En => ({
      title: String(_En.title || "タイトルなし").slice(0, 300),
      url: String(_En.url || ""),
      description: String(_En.description || "").slice(0, 1200),
      domain: String(_En.profile?.long_name || _En.meta_url?.hostname || "").slice(0, 180)
    })).filter(_En => /^https:\/\//i.test(_En.url));
    return jsonResponse({
      configured: true,
      query: _lr,
      results: _F5
    });
  } catch {
    return jsonResponse({
      configured: true,
      error: "Brave Search APIへの接続に失敗しました。"
    }, 502);
  }
}
async function serveStaticAsset(_CH, _xw, _dE, _pM) {
  const _xn = new URL(_dE, _CH.url);
  const _m5 = await _xw.ASSETS.fetch(new Request(_xn.toString(), {
    method: _CH.method
  }));
  const _qA = new Headers(_m5.headers);
  for (const [_Yt, _RN] of Object.entries(_pM)) {
    _qA.set(_Yt, _RN);
  }
  return new Response(_m5.body, {
    status: _m5.status,
    headers: _qA
  });
}
export default {
  async fetch(_CH, _xw) {
    const _rp = new URL(_CH.url);
    {
      if (_rp.pathname === "/robots.txt") {
        return new Response("User-agent: *\nDisallow: /\n", {
          status: 200,
          headers: {
            "content-type": "text/plain; charset=utf-8",
            "cache-control": "public, max-age=86400",
            "x-robots-tag": X_ROBOTS_TAG_VALUE
          }
        });
      }
      if (_rp.pathname === "/api/health") {
        return jsonResponse({
          ok: true,
          service: "nova-proxy",
          version: NOVA_PROXY_VERSION
        });
      }
      if (_rp.pathname === "/api/auth") {
        return handleAuthRequest(_CH, _xw);
      }
      if (!(await isAuthenticated(_CH, _xw))) {
        if (isDocumentNavigationRequest(_CH) || _rp.pathname === "/") {
          return new Response(renderAuthPageHtml(), {
            status: 401,
            headers: {
              "content-type": "text/html; charset=utf-8",
              "cache-control": "no-store",
              "x-robots-tag": X_ROBOTS_TAG_VALUE
            }
          });
        }
        return new Response("Unauthorized", {
          status: 401
        });
      }
      if (_rp.pathname === "/sw.js") {
        return serveStaticAsset(_CH, _xw, "/sw.js", {
          "content-type": "application/javascript; charset=utf-8",
          "service-worker-allowed": "/p/js/",
          "cache-control": "no-cache, no-store, must-revalidate",
          "x-content-type-options": "nosniff"
        });
      }
      if (_rp.pathname === "/__nova/boot.js") {
        return serveStaticAsset(_CH, _xw, "/nova-boot.js", {
          "content-type": "application/javascript; charset=utf-8",
          "cache-control": "no-cache",
          "x-content-type-options": "nosniff",
          "x-robots-tag": X_ROBOTS_TAG_VALUE
        });
      }
    }
    {
      if (_rp.pathname === "/__nova/cosmetic.css") {
        return serveStaticAsset(_CH, _xw, "/cosmetic.css", {
          "content-type": "text/css; charset=utf-8",
          "cache-control": "public, max-age=600",
          "x-content-type-options": "nosniff",
          "x-robots-tag": X_ROBOTS_TAG_VALUE
        });
      }
      if (_rp.pathname === "/__nova/ad-stub.js") {
        return serveStaticAsset(_CH, _xw, "/ad-stub.js", {
          "content-type": "application/javascript; charset=utf-8",
          "cache-control": "public, max-age=3600",
          "x-content-type-options": "nosniff",
          "x-robots-tag": X_ROBOTS_TAG_VALUE
        });
      }
      if (_rp.pathname === "/p/__clear_cookies") {
        return handleClearCookiesRequest(_CH);
      }
      if (_rp.pathname.startsWith(JS_PROXY_PREFIX) || _rp.pathname.startsWith(SAFE_PROXY_PREFIX) || _rp.pathname.startsWith(WS_PROXY_PREFIX)) {
        return handleProxyRequest(_CH, _xw);
      }
      if (_rp.pathname === "/api/page" || _rp.pathname === "/api/resource") {
        return handlePageRedirectRequest(_CH, _xw);
      }
      if (_rp.pathname === "/api/blocked") {
        return handleBlockedPageRequest(_CH);
      }
      if (_rp.pathname === "/api/search") {
        return handleSearchRequest(_CH, _xw);
      }
    }
    const _PK = parseProxyUrlContext(_CH.headers.get("referer"), _rp, _xw) || parseProxyUrlContext(_CH.headers.get("x-nova-client-url"), _rp, _xw);
    if (_PK) {
      const _Zb = (_CH.headers.get("sec-fetch-dest") || "").toLowerCase();
      const _tL = ["/style.css", "/app.js", "/nova-boot.js", "/cosmetic.css", "/ad-stub.js", "/sw.js"].includes(_rp.pathname);
      if (_Zb === "iframe" || !_tL) {
        const _ZG = new URL(`${_rp.pathname}${_rp.search}`, _PK.target.origin);
        return Response.redirect(`${_rp.origin}${buildProxyPath(_ZG, _PK.prefix)}`, 307);
      }
    }
    const _Yf = await _xw.ASSETS.fetch(_CH);
    const _Gp = new Headers(_Yf.headers);
    _Gp.set("x-robots-tag", X_ROBOTS_TAG_VALUE);
    return new Response(_Yf.body, {
      status: _Yf.status,
      headers: _Gp
    });
  }
};

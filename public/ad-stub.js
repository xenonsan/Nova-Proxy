// Deobfuscated from mangandade-hub/Nova-Proxy (public/ad-stub.js).
// Original copyright: 満俺電池. License: Custom Non-Commercial Copyleft License (see LICENSE).
// String-array/XOR decoding reversed; behavior unchanged.
(() => {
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
    if (!window.adsbygoogle) {
      window.adsbygoogle = {
        loaded: true,
        push() {
          return 0;
        }
      };
    }
    if (!window.googletag) {
      const _R = () => {};
      const _B = {
        addService() {
          return _B;
        },
        setTargeting() {
          return _B;
        },
        setCollapseEmptyDiv() {
          return _B;
        },
        defineSizeMapping() {
          return _B;
        },
        clearTargeting() {
          return _B;
        }
      };
      const _Z = {
        enableSingleRequest: _R,
        collapseEmptyDivs: _R,
        disableInitialLoad: _R,
        setTargeting: _R,
        refresh: _R,
        addEventListener: _R,
        removeEventListener: _R,
        setPrivacySettings: _R,
        setRequestNonPersonalizedAds: _R,
        getSlots: () => []
      };
      window.googletag = {
        apiReady: true,
        pubadsReady: true,
        cmd: {
          push(_u) {
            if (typeof _u === "function") {
              try {
                _u();
              } catch {}
            }
            return 0;
          }
        },
        pubads: () => _Z,
        companionAds: () => ({
          setRefreshUnfilledSlots: _R
        }),
        content: () => ({
          setContent: _R
        }),
        defineSlot: () => _B,
        defineOutOfPageSlot: () => _B,
        sizeMapping: () => ({
          addSize() {
            return this;
          },
          build() {
            return [];
          }
        }),
        enableServices: _R,
        display: _R,
        destroySlots: () => true
      };
    }
  } catch {}
})();

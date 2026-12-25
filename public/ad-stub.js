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
      const noop = () => {};
      const fakeSlot = {
        addService() {
          return fakeSlot;
        },
        setTargeting() {
          return fakeSlot;
        },
        setCollapseEmptyDiv() {
          return fakeSlot;
        },
        defineSizeMapping() {
          return fakeSlot;
        },
        clearTargeting() {
          return fakeSlot;
        }
      };
      const fakePubAdsService = {
        enableSingleRequest: noop,
        collapseEmptyDivs: noop,
        disableInitialLoad: noop,
        setTargeting: noop,
        refresh: noop,
        addEventListener: noop,
        removeEventListener: noop,
        setPrivacySettings: noop,
        setRequestNonPersonalizedAds: noop,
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
        pubads: () => fakePubAdsService,
        companionAds: () => ({
          setRefreshUnfilledSlots: noop
        }),
        content: () => ({
          setContent: noop
        }),
        defineSlot: () => fakeSlot,
        defineOutOfPageSlot: () => fakeSlot,
        sizeMapping: () => ({
          addSize() {
            return this;
          },
          build() {
            return [];
          }
        }),
        enableServices: noop,
        display: noop,
        destroySlots: () => true
      };
    }
  } catch {}
})();

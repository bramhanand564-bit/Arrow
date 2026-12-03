window.AE = window.AE || {};

AE.Ads = (() => {
  'use strict';

  // Play Store release ke liye IS_TEST_MODE: false rakhein.
  // Phone par ads test karne ke liye temporarily true kar sakte hain.
  const CONFIG = {
    IS_TEST_MODE: false,
    COOLDOWN_MS: 60000, // Strict 60-second Interstitial cooldown
    TEST_IDS: {
      banner: 'ca-app-pub-3940256099942544/6300978111',
      interstitial: 'ca-app-pub-3940256099942544/1033173712',
      rewarded: 'ca-app-pub-3940256099942544/5224354917'
    },
    PROD_IDS: {
      banner: 'ca-app-pub-3333844774245544/4664882044',
      interstitial: 'ca-app-pub-3333844774245544/2030979843',
      rewarded: 'ca-app-pub-3333844774245544/9614615534'
    }
  };

  const state = {
    initialized: false,
    bannerVisible: false,
    interstitialReady: false,
    rewardedReady: false,
    busyReward: false,
    matchesSinceAd: 0,
    lastInterstitialAt: 0,
    shopHooked: false
  };

  function getPlugin() {
    return (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.AdMob) || null;
  }

  function getUnitId(type) {
    return CONFIG.IS_TEST_MODE ? CONFIG.TEST_IDS[type] : CONFIG.PROD_IDS[type];
  }

  function toast(msg, type = 'info') {
    if (AE.Game && AE.Game.showToast) AE.Game.showToast(msg, type, 2400);
  }

  async function init() {
    hookShopRewardUI();
    const AdMob = getPlugin();
    if (!AdMob || state.initialized) return;

    try {
      await AdMob.initialize({
        initializeForTesting: CONFIG.IS_TEST_MODE
      });
      state.initialized = true;
      preloadInterstitial();
      preloadRewarded();
    } catch (err) {
      console.warn('AdMob init failed:', err);
    }
  }

  // -------------------- BANNER (Menu & Levels Only) --------------------
  async function showBanner() {
    const AdMob = getPlugin();
    if (!AdMob || !state.initialized || state.bannerVisible) return;

    try {
      await AdMob.showBanner({
        adId: getUnitId('banner'),
        adSize: 'ADAPTIVE_BANNER',
        position: 'BOTTOM_CENTER',
        margin: 0,
        isTesting: CONFIG.IS_TEST_MODE
      });
      state.bannerVisible = true;
      setMenuBannerPadding(true);
    } catch (err) {
      console.warn('Banner show failed:', err);
    }
  }

  async function hideBanner() {
    setMenuBannerPadding(false);
    const AdMob = getPlugin();
    if (!AdMob || !state.bannerVisible) return;

    try {
      await AdMob.hideBanner();
      state.bannerVisible = false;
    } catch (err) {
      console.warn('Banner hide failed:', err);
    }
  }

  function setMenuBannerPadding(active) {
    const pad = active ? '62px' : '';
    const home = document.getElementById('screenHome');
    const lvls = document.getElementById('screenLevels');
    if (home) home.style.paddingBottom = pad;
    if (lvls) lvls.style.paddingBottom = pad;
  }

  function onScreen(screenId) {
    if (screenId === 'screenHome' || screenId === 'screenLevels') {
      showBanner();
    } else {
      hideBanner();
    }
  }

  // -------------------- INTERSTITIAL (Win OR Every 2 Matches + 60s Cooldown) --------------------
  async function preloadInterstitial() {
    const AdMob = getPlugin();
    if (!AdMob || !state.initialized || state.interstitialReady) return;

    try {
      await AdMob.prepareInterstitial({
        adId: getUnitId('interstitial'),
        isTesting: CONFIG.IS_TEST_MODE
      });
      state.interstitialReady = true;
    } catch (err) {
      state.interstitialReady = false;
    }
  }

  async function maybeShowInterstitial(won) {
    state.matchesSinceAd++;
    const now = Date.now();
    const cooldownOk = (now - state.lastInterstitialAt) >= CONFIG.COOLDOWN_MS;
    const ruleMatched = Boolean(won) || state.matchesSinceAd >= 2;

    if (!ruleMatched || !cooldownOk) return;

    const AdMob = getPlugin();
    if (!AdMob || !state.initialized) return;

    try {
      if (!state.interstitialReady) {
        await preloadInterstitial();
      }
      if (!state.interstitialReady) return;

      await AdMob.showInterstitial();
      state.interstitialReady = false;
      state.matchesSinceAd = 0;
      state.lastInterstitialAt = Date.now();
      setTimeout(() => preloadInterstitial(), 1500);
    } catch (err) {
      state.interstitialReady = false;
      setTimeout(() => preloadInterstitial(), 4000);
    }
  }

  // -------------------- STRICT REWARDED VIDEO (Zero Free Reward on No-Fill) --------------------
  async function preloadRewarded() {
    const AdMob = getPlugin();
    if (!AdMob || !state.initialized || state.rewardedReady) return;

    try {
      await AdMob.prepareRewardVideoAd({
        adId: getUnitId('rewarded'),
        isTesting: CONFIG.IS_TEST_MODE
      });
      state.rewardedReady = true;
    } catch (err) {
      state.rewardedReady = false;
    }
  }

  async function showRewarded(onEarnedCallback) {
    if (state.busyReward) return;
    const AdMob = getPlugin();

    if (!AdMob || !state.initialized) {
      toast('Ad not available right now. Please try again later.', 'danger');
      return;
    }

    state.busyReward = true;
    let earned = false;
    let rewardListener = null;

    try {
      if (!state.rewardedReady) {
        toast('Loading video ad...', 'info');
        await preloadRewarded();
      }

      if (!state.rewardedReady) {
        toast('No ad available right now. Try again shortly.', 'danger');
        return;
      }

      if (typeof AdMob.addListener === 'function') {
        rewardListener = await AdMob.addListener('onRewardedVideoAdReward', () => {
          earned = true;
        });
      }

      const result = await AdMob.showRewardVideoAd();
      if (result && (Number(result.amount) > 0 || Boolean(result.type))) {
        earned = true;
      }

      state.rewardedReady = false;

      if (earned) {
        onEarnedCallback();
      } else {
        toast('Watch the full video ad to claim your reward.', 'danger');
      }
    } catch (err) {
      state.rewardedReady = false;
      toast('Ad failed to load. No reward granted.', 'danger');
    } finally {
      if (rewardListener && typeof rewardListener.remove === 'function') {
        try { rewardListener.remove(); } catch (_) {}
      }
      state.busyReward = false;
      setTimeout(() => preloadRewarded(), 1500);
    }
  }

  // -------------------- UI HOOKS (Game Over Revive & Shop Free Coins) --------------------
  function updateReviveButton(won) {
    const primaryBtn = document.getElementById('resPrimaryBtn');
    if (!primaryBtn || !primaryBtn.parentNode) return;

    let reviveBtn = document.getElementById('resReviveAdBtn');
    if (!reviveBtn) {
      reviveBtn = document.createElement('button');
      reviveBtn.id = 'resReviveAdBtn';
      reviveBtn.className = 'btn-main shimmer-btn';
      reviveBtn.style.marginBottom = '8px';
      reviveBtn.style.background = 'linear-gradient(135deg, #0ea5e9, #2563eb)';
      primaryBtn.parentNode.insertBefore(reviveBtn, primaryBtn);
    }

    const canRevive = !won && AE.Game && !AE.Game.revivedThisRun;
    if (canRevive) {
      reviveBtn.style.display = 'block';
      reviveBtn.textContent = '🎬 Watch Ad • Revive (+1 ❤️)';
      reviveBtn.onclick = () => {
        showRewarded(() => {
          if (AE.Game && AE.Game.reviveFromAd) AE.Game.reviveFromAd();
        });
      };
    } else {
      reviveBtn.style.display = 'none';
    }
  }

  function hookShopRewardUI() {
    if (state.shopHooked || !AE.Game || typeof AE.Game.openShopModal !== 'function') return;
    state.shopHooked = true;

    const origOpenShop = AE.Game.openShopModal.bind(AE.Game);
    AE.Game.openShopModal = function () {
      origOpenShop();
      const box = document.getElementById('shopItemsList');
      if (!box) return;

      const row = document.createElement('div');
      row.className = 'shop-item';
      row.style.border = '1px solid rgba(56, 189, 248, 0.45)';
      row.innerHTML = `
        <div style="display:flex; align-items:center; gap:10px;">
          <div class="shop-ico">🎬</div>
          <div>
            <div style="font-size:13.5px; font-weight:800;">Free +50 Coins</div>
            <div style="font-size:11px; color:var(--ui-muted); font-weight:600;">Watch a short video ad</div>
          </div>
        </div>
        <button class="shop-buy" style="background:linear-gradient(135deg,#0ea5e9,#2563eb); color:#fff;">
          ▶ Watch
        </button>`;

      row.querySelector('.shop-buy').onclick = () => {
        showRewarded(() => {
          AE.Game.profile.coins += 50;
          AE.AudioFX.win();
          AE.Vault.save(AE.Game.profile);
          AE.Game.refreshHomeUI();
          if (AE.Game.lvl) AE.Game.updateGameHUD();
          AE.Game.openShopModal();
          toast('🎉 +50 Coins Earned!', 'gold');
        });
      };

      box.insertBefore(row, box.firstChild);
    };
  }

  function onMatchEnd(won) {
    updateReviveButton(won);
    setTimeout(() => maybeShowInterstitial(won), 250);
  }

  return { init, onScreen, onMatchEnd, showRewarded, CONFIG };
})();

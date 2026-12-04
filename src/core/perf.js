/* =========================================================================
   Adaptive Mobile Thermal & Battery Performance Manager
   =========================================================================
   Modes:
   - 'eco'  (Smart Eco, default on mobile/touch): WebGL idle sleep, analytic
             lightweight shader, 5x lighter mesh, DPR <= 1.2, single shared
             WebGL overlay for 3D chest flights & pack swaps (0% idle cost),
             static binder pixel thumbnails, 5 FPS result portrait,
             compositor-only CSS animations (no drop-shadow blur passes).
   - 'high' (Standard 3D, default on desktop): full 3D foil pack + shared
             single WebGL overlay for swaps/chests, idle WebGL auto-sleep
             after inactivity, fast analytic shader, lazy i18n, zero reflows.
   - 'lite' (Ultra Lite): zero WebGL (2D cached foil pack artwork), minimal
             particles, static portraits, maximum battery & thermal savings.
   ========================================================================= */

const PERF_STORAGE_KEY = 'archive-perf-mode';
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const isTouchDevice =
  matchMedia('(pointer:coarse)').matches ||
  /iPhone|iPad|iPod|Android/i.test(navigator.userAgent) ||
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

const Perf = (() => {
  const VALID = new Set(['eco', 'high', 'lite']);
  function readSaved() {
    try {
      const v = localStorage.getItem(PERF_STORAGE_KEY);
      if (VALID.has(v)) return v;
    } catch {}
    return null;
  }

  let mode = readSaved() || (motion.matches ? 'lite' : isTouchDevice ? 'eco' : 'high');

  function applyClasses() {
    const cl = document.documentElement.classList;
    cl.toggle('perf-eco', mode === 'eco' || mode === 'lite');
    cl.toggle('perf-high', mode === 'high');
    cl.toggle('perf-lite', mode === 'lite');
  }

  applyClasses();

  return {
    get mode() { return mode; },
    get isMobile() { return isTouchDevice; },
    get isEco() { return mode === 'eco' || mode === 'lite'; },
    get isLite() { return mode === 'lite'; },
    get useWebGL() { return mode !== 'lite'; },
    get useWebGLOverlays() { return mode !== 'lite' && !motion.matches; },
    get animateBinderPortraits() { return mode === 'high' && !motion.matches; },
    get portraitIntervalMs() { return mode === 'high' ? 140 : 210; },
    get packLabelSize() { return mode === 'high' ? 1024 : 512; },
    get earthWidth() { return mode === 'high' ? 1024 : 512; },
    get earthHeight() { return mode === 'high' ? 512 : 256; },
    get packMesh() { return mode === 'high' ? [32, 52] : [20, 32]; },
    get miniMesh() { return mode === 'high' ? [22, 34] : [16, 24]; },
    get idleSleepMs() { return mode === 'high' ? 6000 : 1200; },
    get idleFrameGapMs() { return mode === 'high' ? 50 : 66; },
    get fxFrameGapMs() { return mode === 'high' ? 0 : 32; },
    get particleScale() { return mode === 'lite' ? 0.3 : mode === 'eco' ? 0.5 : 1; },
    get particleCap() { return mode === 'lite' ? 80 : mode === 'eco' ? 180 : 500; },
    get cardBackSize() { return mode === 'high' ? [720, 1440] : [540, 1080]; },
    dpr(maxCap) {
      const cap = maxCap ?? (mode === 'high' ? 1.75 : mode === 'eco' ? 1.2 : 1.0);
      const pixelBudget = mode === 'high' ? 2800000 : mode === 'eco' ? 900000 : 700000;
      return Math.min(
        window.devicePixelRatio || 1,
        cap,
        Math.sqrt(pixelBudget / Math.max(1, innerWidth * innerHeight))
      );
    },
    setMode(next) {
      if (!VALID.has(next) || next === mode) return;
      mode = next;
      try { localStorage.setItem(PERF_STORAGE_KEY, mode); } catch {}
      applyClasses();
      document.dispatchEvent(new CustomEvent('perfmodechange', { detail: { mode } }));
    },
  };
})();

// Backward-compatible aliases referenced across rendering modules
const mobileRender = isTouchDevice;
const renderDpr = () => Perf.dpr();

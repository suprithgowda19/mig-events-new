(function () {
  var canvas = document.getElementById("h3d-bg");
  if (!canvas) return;
  var root = document.documentElement;
  if (navigator.deviceMemory && navigator.deviceMemory <= 2) return;

  var reduceMotion = false;
  var isMobile = window.matchMedia("(max-width: 960px)").matches;
  var bgApi = null;
  var darkBands = [];
  var lastTone = -1;

  function docProgress() {
    var maxScroll = Math.max(1, root.scrollHeight - window.innerHeight);
    return Math.min(1, Math.max(0, (window.pageYOffset || 0) / maxScroll));
  }

  function updateTone() {
    var mid = window.innerHeight * 0.5;
    var tone = 0;
    for (var i = 0; i < darkBands.length; i++) {
      var rect = darkBands[i].getBoundingClientRect();
      if (rect.top <= mid && rect.bottom >= mid) {
        tone = 1;
        break;
      }
    }
    if (tone !== lastTone) {
      lastTone = tone;
      bgApi.setTone(tone);
    }
  }

  var hero = document.querySelector(".h3d");
  var heroCovers = false;
  function updateVisibility() {
    if (!hero || !bgApi) return;
    var rect = hero.getBoundingClientRect();
    var covers = rect.top <= 160 && rect.bottom >= window.innerHeight - 4;
    if (covers !== heroCovers) {
      heroCovers = covers;
      covers ? bgApi.pause() : bgApi.resume();
    }
  }

  var scheduled = false;
  function onScrollOrResize() {
    if (!bgApi || scheduled) return;
    scheduled = true;
    requestAnimationFrame(function () {
      scheduled = false;
      bgApi.setScroll(docProgress(), 1);
      updateTone();
      updateVisibility();
    });
  }

  async function initBg() {
    try {
      var initFn = window.__migInitScene;
      if (!initFn) {
        var sceneUrl = new URL(canvas.getAttribute("data-scene"), document.baseURI).href;
        var mod = await import(sceneUrl);
        initFn = mod.initScene;
      }
      bgApi = await initFn({
        canvas: canvas,
        container: canvas,
        reduceMotion: reduceMotion,
        isMobile: isMobile,
        showGlobe: false,
        density: 1
      });
      if (!bgApi) return;
      window.__h3dBg = bgApi;
      darkBands = Array.prototype.slice.call(
        document.querySelectorAll('[data-h3d-tone="dark"], .h3n, .drs-wr, footer.mig-footer')
      );
      bgApi.setScroll(docProgress(), 1);
      updateTone();
      updateVisibility();
      root.classList.add("h3d-bg-on");
      if (hero && "IntersectionObserver" in window) {
        new IntersectionObserver(function (entries) {
          root.classList.toggle("h3d-soft", entries[0].intersectionRatio < 0.5);
        }, { threshold: [0, 0.25, 0.5, 0.75, 1] }).observe(hero);
      }
      window.addEventListener("scroll", onScrollOrResize, { passive: true });
      window.addEventListener("resize", onScrollOrResize, { passive: true });
    } catch (err) {
      console.warn("3D background failed", err);
    }
  }

  var started = false;
  function kick() {
    if (started) return;
    started = true;
    if ("requestIdleCallback" in window) {
      requestIdleCallback(initBg, { timeout: 800 });
    } else {
      setTimeout(initBg, 180);
    }
  }
  if (document.readyState === "complete") {
    kick();
  } else {
    window.addEventListener("load", kick, { once: true });
    setTimeout(kick, 600);
  }
})();

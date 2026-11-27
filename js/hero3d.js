(function () {
  var hero = document.querySelector(".h3d");
  if (!hero) return;
  var Motion = window.Motion;
  var qs = function (sel, root) { return (root || hero).querySelector(sel); };
  var qsa = function (sel, root) { return Array.prototype.slice.call((root || hero).querySelectorAll(sel)); };

  if (!Motion) {
    hero.classList.remove("h3d-js");
    return;
  }

  window.__h3dReady = true;
  var animate = Motion.animate;
  var scroll = Motion.scroll;
  var stagger = Motion.stagger;
  var spring = Motion.spring;
  var reduceMotion = false;
  window.__h3dReduce = reduceMotion;
  var isMobile = window.matchMedia("(max-width: 960px)").matches || (navigator.deviceMemory && navigator.deviceMemory <= 2);
  var easeOut = [0.2, 0.7, 0.2, 1];
  var heroProg = 0;
  var pageProg = 0;
  var sceneApi = null;

  function syncScroll() {
    if (sceneApi) sceneApi.setScroll(pageProg, heroProg);
  }

  async function boot3D() {
    try {
      var initFn = window.__migInitScene;
      if (!initFn) {
        var sceneUrl = new URL(hero.getAttribute("data-scene"), document.baseURI).href;
        var mod = await import(sceneUrl);
        initFn = mod.initScene;
      }
      sceneApi = await initFn({
        canvas: qs(".h3d__scene"),
        container: hero,
        reduceMotion: reduceMotion,
        isMobile: isMobile
      });
      if (!sceneApi) {
        hero.classList.add("h3d-no-webgl");
        return;
      }
      window.__h3dScene = sceneApi;
      syncScroll();
      hero.classList.add("h3d-scene-on");
      if ("IntersectionObserver" in window) {
        new IntersectionObserver(function (entries) {
          entries[0].isIntersecting ? sceneApi.resume() : sceneApi.pause();
        }, { threshold: 0 }).observe(hero);
      }
    } catch (err) {
      console.warn("3D scene failed", err);
      hero.classList.add("h3d-no-webgl");
    }
  }

  var booted = false;
  function scheduleBoot() {
    if (booted) return;
    booted = true;
    boot3D();
  }
  scheduleBoot();

  function updateHeroScroll() {
    var docEl = document.documentElement;
    var maxScroll = Math.max(1, docEl.scrollHeight - window.innerHeight);
    pageProg = Math.min(1, Math.max(0, (window.pageYOffset || 0) / maxScroll));
    var r = hero.getBoundingClientRect();
    heroProg = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height)));
    syncScroll();
  }
  window.addEventListener("scroll", updateHeroScroll, { passive: true });
  window.addEventListener("resize", updateHeroScroll, { passive: true });
  updateHeroScroll();
  if (!reduceMotion) {
    scroll(animate(".h3d__cue", { opacity: [1, 0] }, { ease: "linear" }), { target: hero, offset: ["start start", "140px start"] });
  }

  function splitWords(el, chClass) {
    var text = el.textContent.trim();
    el.textContent = "";
    var frag = document.createDocumentFragment();
    var words = text.split(" ");
    words.forEach(function (word, idx) {
      var wSpan = document.createElement("span");
      wSpan.className = "word";
      wSpan.setAttribute("aria-hidden", "true");
      Array.prototype.forEach.call(word, function (ch) {
        var cSpan = document.createElement("span");
        cSpan.className = chClass;
        cSpan.textContent = ch;
        if (!reduceMotion) cSpan.style.opacity = 0;
        wSpan.appendChild(cSpan);
      });
      frag.appendChild(wSpan);
      if (idx < words.length - 1) frag.appendChild(document.createTextNode(" "));
    });
    el.appendChild(frag);
  }

  var titleSplit = qs("[data-split]");
  if (titleSplit) splitWords(titleSplit, "ch");
  var welcome = qs(".h3d__welcome");
  if (welcome) {
    welcome.setAttribute("aria-label", welcome.textContent.trim());
    splitWords(welcome, "wch");
  }

  if (reduceMotion) {
    hero.classList.remove("h3d-js");
    return;
  }

  var scale = Math.max(1, parseFloat(getComputedStyle(qs(".h3d__name")).fontSize) / 66);
  var wScale = Math.max(1, parseFloat(getComputedStyle(qs(".h3d__welcome")).fontSize) / 26);
  var chars = qsa(".h3d__name .ch");
  var tagline = qs(".h3d__tagline");
  var badge = qs(".h3d__badge");
  var t0 = 0.12;

  animate(".h3d__welcome .wch", { opacity: [0, 1], y: [22 * wScale, 0] }, {
    delay: stagger(0.035, { startDelay: t0 }),
    duration: 0.6,
    ease: easeOut
  });

  var t1 = t0 + 0.42;
  var chStagger = stagger(0.028, { startDelay: t1 });
  animate(chars, { y: [64 * scale, 0], scale: [0.82, 1], rotate: [6, 0] }, {
    type: spring,
    stiffness: 150,
    damping: 15,
    delay: chStagger
  });
  animate(chars, isMobile ? { opacity: [0, 1] } : { opacity: [0, 1], filter: ["blur(14px)", "blur(0px)"] }, {
    duration: 0.75,
    ease: "easeOut",
    delay: chStagger
  });

  var t2 = t1 + chars.length * 0.028 + 0.08;
  tagline.style.opacity = 1;
  tagline.style.clipPath = "inset(-12px 100% -12px -12px)";
  animate(tagline, {
    clipPath: ["inset(-12px 100% -12px -12px)", "inset(-12px -12px -12px -12px)"],
    x: [-10 * scale, 0]
  }, { duration: 1.05, delay: t2, ease: [0.6, 0.05, 0.2, 1] });

  animate(badge, { opacity: [0, 1], scale: [0.6, 1], y: [18 * scale, 0] }, {
    delay: t2 + 0.55,
    duration: 0.5,
    ease: easeOut
  });
  animate(badge, { scale: [0.6, 1] }, {
    type: spring,
    stiffness: 240,
    damping: 14,
    delay: t2 + 0.55
  });

  var idleStart = (t2 + 1.15) * 1000;
  var visible = true;
  var loops = [];
  function toggleLoops(play) {
    loops.forEach(function (anim) { play ? anim.play() : anim.pause(); });
  }

  setTimeout(function () {
    loops.push(animate(chars, { y: [0, -6 * scale, 0] }, { duration: 3.1, ease: "easeInOut", repeat: Infinity, delay: stagger(0.085) }));
    loops.push(animate(".h3d__welcome .wch", { y: [0, -5.5 * wScale, 0] }, { duration: 3.1, ease: "easeInOut", repeat: Infinity, delay: stagger(0.11) }));
    loops.push(animate(tagline, {
      y: [0, -4.5 * scale, 0],
      textShadow: ["0 0 0 rgba(255,255,255,0)", "0 0 24px rgba(255,255,255,.6)", "0 0 0 rgba(255,255,255,0)"]
    }, { duration: 3.8, ease: "easeInOut", repeat: Infinity }));
    loops.push(animate(badge, { scale: [1, 1.035, 1] }, { duration: 3.0, ease: "easeInOut", repeat: Infinity }));

    var wave = function () {
      if (!visible || document.hidden) return setTimeout(wave, 1000);
      animate(chars, { color: ["#ffffff", "#f04b2b", "#e7e4e7", "#ffffff"] }, {
        delay: stagger(0.032),
        duration: 0.95,
        ease: "easeInOut"
      }).finished.then(function () { setTimeout(wave, 3200); });
    };
    wave();

    setInterval(function () {
      if (visible && !document.hidden) {
        var ch = chars[Math.random() * chars.length | 0];
        animate(ch, {
          scale: [1, 1.38, 1],
          textShadow: ["0 6px 40px rgba(56,6,38,.45)", "0 0 28px rgba(240,75,43,.95)", "0 6px 40px rgba(56,6,38,.45)"]
        }, { duration: 0.8, ease: "easeOut" });
      }
    }, 1900);

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
        toggleLoops(visible && !document.hidden);
      }, { threshold: 0.05 }).observe(hero);
    }
    document.addEventListener("visibilitychange", function () {
      toggleLoops(visible && !document.hidden);
    });
  }, idleStart + 250);

  // Magnetic cursor repulsion on hero title letters
  var offsets = chars.map(function () { return { x: 0, y: 0 }; });
  var mx = -9999, my = -9999, pending = false;
  var applyRepulse = function () {
    pending = false;
    chars.forEach(function (el, idx) {
      var rect = el.getBoundingClientRect();
      var cx = rect.left + rect.width / 2 - offsets[idx].x;
      var cy = rect.top + rect.height / 2 - offsets[idx].y;
      var dx = cx - mx, dy = cy - my;
      var dist = Math.hypot(dx, dy) || 1;
      var force = Math.max(0, 1 - dist / (170 * scale));
      offsets[idx].x = (dx / dist) * force * 16 * scale;
      offsets[idx].y = (dy / dist) * force * 12 * scale;
      el.style.translate = force ? offsets[idx].x.toFixed(1) + "px " + offsets[idx].y.toFixed(1) + "px" : "";
    });
  };
  var reqRepulse = function () {
    if (!pending) {
      pending = true;
      requestAnimationFrame(applyRepulse);
    }
  };
  setTimeout(function () {
    window.addEventListener("pointermove", function (e) {
      if (e.pointerType !== "touch") {
        var r = hero.getBoundingClientRect();
        if (e.clientY < r.top || e.clientY > r.bottom) {
          mx = my = -9999;
        } else {
          mx = e.clientX;
          my = e.clientY;
        }
        reqRepulse();
      }
    }, { passive: true });
    hero.addEventListener("pointerleave", function () {
      mx = my = -9999;
      reqRepulse();
    });
  }, idleStart);

  scroll(animate(".h3d__copy", { y: [0, -70 * scale], opacity: [1, 0] }, { ease: "linear" }), {
    target: hero,
    offset: ["start start", "center start"]
  });
})();

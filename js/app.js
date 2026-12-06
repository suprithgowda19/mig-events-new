(function () {
  // 1. Mobile Navigation Drawer & Dropdown Toggles
  var navToggle = document.querySelector(".nav-toggle");
  var nav = document.querySelector(".primary-nav");
  var overlay = document.querySelector(".drs-mnav-overlay");
  var closeBtn = document.querySelector(".drs-mnav-close");
  var mobMenuBtn = document.querySelector(".drs-mbar__menu");

  function closeAllMenus(except) {
    document.querySelectorAll(".menu-item--has-children.is-open").forEach(function (item) {
      if (item !== except) {
        item.classList.remove("is-open");
        var btn = item.querySelector(".menu-item__toggle");
        if (btn) btn.setAttribute("aria-expanded", "false");
      }
    });
  }

  function setDrawer(open) {
    if (!nav) return;
    nav.classList.toggle("is-open", open);
    if (overlay) overlay.classList.toggle("is-open", open);
    document.documentElement.classList.toggle("h3d-nav-open", open);
    if (navToggle) navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    if (!open) closeAllMenus(null);
  }

  if (navToggle) navToggle.addEventListener("click", function () { setDrawer(!nav.classList.contains("is-open")); });
  if (mobMenuBtn) mobMenuBtn.addEventListener("click", function () { setDrawer(!nav.classList.contains("is-open")); });
  if (closeBtn) closeBtn.addEventListener("click", function () { setDrawer(false); });
  if (overlay) overlay.addEventListener("click", function () { setDrawer(false); });

  document.querySelectorAll(".menu-item__toggle").forEach(function (toggle) {
    toggle.addEventListener("click", function (e) {
      e.preventDefault();
      var parent = toggle.closest(".menu-item--has-children");
      var isOpen = parent.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
      if (isOpen) closeAllMenus(parent);
    });
  });

  if (nav) {
    nav.querySelectorAll("a[href^='#']").forEach(function (link) {
      link.addEventListener("click", function () {
        if (window.innerWidth <= 1180) setDrawer(false);
      });
    });
  }

  document.addEventListener("click", function (e) {
    if (!e.target.closest(".menu-item--has-children")) closeAllMenus(null);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      closeAllMenus(null);
      setDrawer(false);
      closeServiceModal();
      closeVideoModal();
    }
  });

  // 2. Intersection Observer for Stagger Reveals
  var reveals = document.querySelectorAll(".reveal-stagger, .h3c");
  if ("IntersectionObserver" in window) {
    var revObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible", "is-in");
          revObs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    reveals.forEach(function (el) { revObs.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("is-visible", "is-in"); });
  }

  // 3. Bento Portfolio 3D Tilt on Desktop Pointer
  var bento = document.querySelector(".h3c");
  if (bento && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    bento.querySelectorAll(".h3c__g").forEach(function (card) {
      card.addEventListener("pointermove", function (e) {
        if (!bento.classList.contains("is-in")) return;
        var rect = card.getBoundingClientRect();
        var x = (e.clientX - rect.left) / rect.width - 0.5;
        var y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transition = "box-shadow .35s";
        card.style.transform = "perspective(900px) rotateY(" + (x * 10).toFixed(2) + "deg) rotateX(" + (-y * 10).toFixed(2) + "deg)";
      });
      card.addEventListener("pointerleave", function () {
        card.style.transition = "";
        card.style.transform = "";
      });
    });
  }

  // 4. Achievements Section Animated Counters + Pulse
  var numSec = document.querySelector(".h3n");
  if (numSec) {
    var fmt = new Intl.NumberFormat("en-IN");
    var counts = numSec.querySelectorAll(".h3n__count");
    var cards = numSec.querySelectorAll(".h3n__grid li");
    var animateNum = function (el) {
      var target = parseInt(el.getAttribute("data-to"), 10);
      var suffix = el.getAttribute("data-suffix") || "";
      var t0 = null;
      function frame(now) {
        if (t0 === null) t0 = now;
        var p = Math.min((now - t0) / 2200, 1);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = fmt.format(Math.round(target * eased)) + suffix;
        if (p < 1) requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    };

    var numDone = false;
    var numVis = false;
    function syncNum() {
      numSec.classList.toggle("live", numDone && numVis && !document.hidden);
    }

    if ("IntersectionObserver" in window) {
      var numObs = new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) {
          counts.forEach(animateNum);
          setTimeout(function () { numDone = true; syncNum(); }, 2500);
          numObs.disconnect();
        }
      }, { threshold: 0.35 });
      numObs.observe(numSec);

      new IntersectionObserver(function (entries) {
        numVis = entries[0].isIntersecting;
        syncNum();
      }, { threshold: 0.05 }).observe(numSec);
    } else {
      counts.forEach(function (el) {
        el.textContent = fmt.format(parseInt(el.getAttribute("data-to"), 10)) + (el.getAttribute("data-suffix") || "");
      });
    }
    document.addEventListener("visibilitychange", syncNum);

    var pIdx = 0;
    setInterval(function () {
      if (numSec.classList.contains("live") && cards.length) {
        var c = cards[pIdx++ % cards.length];
        c.classList.add("pulse");
        setTimeout(function () { c.classList.remove("pulse"); }, 1100);
      }
    }, 1900);
  }

  // 5. Spotlight Section Counters + Lazy YouTube Player
  var wrSec = document.getElementById("spotlight");
  if (wrSec) {
    var wrBox = wrSec.querySelector("[data-wr-video]");
    var playBtn = wrSec.querySelector("[data-wr-play]");
    function mountWrVideo() {
      if (!wrBox || wrBox.querySelector("iframe")) return;
      var vidId = wrBox.getAttribute("data-wr-video");
      var iframe = document.createElement("iframe");
      iframe.src = "https://www.youtube-nocookie.com/embed/" + vidId + "?autoplay=1&rel=0";
      iframe.allow = "accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture";
      iframe.allowFullscreen = true;
      iframe.title = "MIG Events Production Showreel";
      wrBox.innerHTML = "";
      wrBox.appendChild(iframe);
    }
    if (wrBox) {
      wrBox.addEventListener("click", mountWrVideo);
      wrBox.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); mountWrVideo(); }
      });
    }
    if (playBtn) {
      playBtn.addEventListener("click", function () {
        wrBox.scrollIntoView({ behavior: "smooth", block: "center" });
        setTimeout(mountWrVideo, 450);
      });
    }

    var wrCounters = wrSec.querySelectorAll(".drs-wr__c");
    var wrStatsRan = false;
    function runWrCounters() {
      if (wrStatsRan || !wrCounters.length) return;
      wrStatsRan = true;
      wrCounters.forEach(function (el) {
        var to = parseInt(el.getAttribute("data-to"), 10);
        var t0 = null;
        function step(now) {
          if (!t0) t0 = now;
          var p = Math.min((now - t0) / 1400, 1);
          el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
          if (p < 1) requestAnimationFrame(step);
        }
        el.textContent = "0";
        requestAnimationFrame(step);
      });
    }
    if ("IntersectionObserver" in window && wrCounters.length) {
      var wrObs = new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) {
          runWrCounters();
          wrObs.disconnect();
        }
      }, { threshold: 0.05 });
      wrObs.observe(wrSec);
      window.addEventListener("scroll", function onWrScroll() {
        if (wrStatsRan) { window.removeEventListener("scroll", onWrScroll); return; }
        var r = wrSec.getBoundingClientRect();
        if (r.top < window.innerHeight * 0.9 && r.bottom > 0) {
          runWrCounters();
          wrObs.disconnect();
          window.removeEventListener("scroll", onWrScroll);
        }
      }, { passive: true });
    } else {
      wrCounters.forEach(function (el) { el.textContent = el.getAttribute("data-to"); });
    }
  }

  // 6. Client Quote Slider (.drs-ps)
  var ps = document.querySelector(".drs-ps");
  if (ps) {
    var track = ps.querySelector(".drs-ps__track");
    var dots = ps.querySelectorAll(".drs-ps__dot");
    var prevBtn = ps.querySelector(".drs-ps__prev");
    var nextBtn = ps.querySelector(".drs-ps__next");
    var total = dots.length;
    var cur = 0;
    var timer = null;

    function goSlide(idx) {
      cur = (idx + total) % total;
      track.style.transform = "translateX(-" + (cur * 100) + "%)";
      dots.forEach(function (d, i) { d.classList.toggle("is-on", i === cur); });
    }
    function restartTimer() {
      clearInterval(timer);
      timer = setInterval(function () { goSlide(cur + 1); }, 6500);
    }

    dots.forEach(function (d, i) {
      d.addEventListener("click", function () { goSlide(i); restartTimer(); });
    });
    if (prevBtn) prevBtn.addEventListener("click", function () { goSlide(cur - 1); restartTimer(); });
    if (nextBtn) nextBtn.addEventListener("click", function () { goSlide(cur + 1); restartTimer(); });
    ps.addEventListener("mouseenter", function () { clearInterval(timer); });
    ps.addEventListener("mouseleave", restartTimer);
    restartTimer();
  }

  // 7. Video Reel Modal (for clicking any event reel card)
  var vModal = document.getElementById("mig-video-modal");
  var vFrameWrap = document.getElementById("mig-video-frame");
  function closeVideoModal() {
    if (!vModal) return;
    vModal.classList.remove("is-open");
    vModal.setAttribute("aria-hidden", "true");
    if (vFrameWrap) vFrameWrap.innerHTML = "";
  }
  document.querySelectorAll("[data-yt-modal]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var id = btn.getAttribute("data-yt-modal");
      var title = btn.getAttribute("data-yt-title") || "MIG Events Video";
      if (!vModal || !vFrameWrap) return;
      vFrameWrap.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0" title="' + title + '" allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>';
      vModal.classList.add("is-open");
      vModal.setAttribute("aria-hidden", "false");
    });
  });
  if (vModal) {
    vModal.querySelector(".mig-modal__close").addEventListener("click", closeVideoModal);
    vModal.addEventListener("click", function (e) { if (e.target === vModal) closeVideoModal(); });
  }

  // 8. Service Details Modal (complete real copy from all 6 MIG service pages)
  var SERVICES = {
    corporate: {
      eyebrow: "Corporate Events",
      title: "Corporate Events & Brand Experiences",
      img: "assets/images/2026/06/Corporate-Hero.webp",
      summary: "MIG Events specializes in delivering innovative corporate event solutions that strengthen brands, engage audiences, and create memorable experiences. From conferences and product launches to annual celebrations and employee engagement programs, we execute every event with creativity, precision, and professionalism.",
      highlights: ["Annual Day Celebration", "Brand Activations", "Conferences & Summits", "Dealer & Distributor Meets", "Product Launches", "RNR & Family Day", "Leadership Summits"]
    },
    weddings: {
      eyebrow: "Weddings & Celebrations",
      title: "Complete Wedding Planning & Management",
      img: "assets/images/2026/06/wedding-hero.webp",
      summary: "MIG Events creates unforgettable wedding celebrations with elegant planning, creative décor, seamless coordination, and memorable experiences. From intimate ceremonies to grand destination weddings, our experienced team handles every ritual and production detail so your family enjoys every moment stress-free.",
      highlights: ["Engagement Ceremony", "Haldi Ceremony", "Mehendi Ceremony", "Sangeet Night", "Wedding Ceremony", "Destination Weddings", "Stage, Floral & DJ Production"]
    },
    mice: {
      eyebrow: "MICE Solutions",
      title: "Meetings, Incentives, Conferences & Exhibitions",
      img: "assets/images/2026/06/About-4-scaled-2.webp",
      summary: "We deliver seamless MICE experiences designed to connect people, strengthen business relationships, and achieve corporate objectives. From venue selection, travel, and accommodation to delegate management, branding, production, and on-ground execution, every touchpoint is handled end-to-end.",
      highlights: ["Board & Leadership Meets", "Management Retreats & Offsites", "International Conferences", "Incentive Travel & Corporate Tours", "Exhibitions & Trade Shows", "Gala Dinners & Awards Nights"]
    },
    adfilms: {
      eyebrow: "Ad Films & Celebrity PR",
      title: "Media, Ad Films & Celebrity Management",
      img: "assets/images/2026/07/DSC04829-scaled.jpg",
      summary: "MIG Events creates powerful ad films and celebrity-led campaigns that capture attention, strengthen brand identity, and connect with audiences. From concept development and shoot production to celebrity collaborations, press conferences, and PR, we build campaigns that get noticed.",
      highlights: ["Ad Film Production", "TV Commercials", "Brand & Corporate Films", "Celebrity Meet & Greet", "Press Conferences", "Celebrity Endorsements & Launches"]
    },
    liveshows: {
      eyebrow: "Live Shows & Ticketed",
      title: "Live Concerts, Comedy & Ticketed Shows",
      img: "assets/images/2026/06/Hero-Music.jpg",
      summary: "We craft high-energy live shows and ticketed experiences that bring massive audiences together through entertainment, music, and unforgettable moments. From artist management and ticketing to mega-stage production, promotions, and crowd logistics, every show delivers seamless impact.",
      highlights: ["Live Concerts & Music Festivals", "Comedy & Cultural Shows", "Artist & Talent Management", "Influencer Campaigns", "Ticketing & Venue Operations", "Full Stage & Crowd Logistics"]
    },
    decor: {
      eyebrow: "Decor & Productions",
      title: "Stage Design, Lighting, Sound & AV Production",
      img: "assets/images/2026/06/CAM04990-scaled.jpg",
      summary: "MIG Events transforms venues into extraordinary environments. From custom stage fabrication and floral/thematic décor to trussing, concert-grade audio, intelligent lighting design, LED walls, and projection mapping, our in-house production team brings every element together.",
      highlights: ["Sound & Audio Production", "Stage & Set Fabrication", "Lighting & Light Design", "LED Walls & Visual Display", "AV & Projection Mapping", "Truss & Rigging"]
    }
  };

  var sModal = document.getElementById("mig-service-modal");
  function closeServiceModal() {
    if (!sModal) return;
    sModal.classList.remove("is-open");
    sModal.setAttribute("aria-hidden", "true");
  }
  document.querySelectorAll("[data-service-modal]").forEach(function (trigger) {
    trigger.addEventListener("click", function (e) {
      e.preventDefault();
      var key = trigger.getAttribute("data-service-modal");
      var data = SERVICES[key];
      if (!data || !sModal) return;
      sModal.querySelector(".mig-smodal__eyebrow").textContent = data.eyebrow;
      sModal.querySelector(".mig-smodal__title").textContent = data.title;
      sModal.querySelector(".mig-smodal__img").src = data.img;
      sModal.querySelector(".mig-smodal__img").alt = data.title;
      sModal.querySelector(".mig-smodal__desc").textContent = data.summary;
      var ul = sModal.querySelector(".mig-smodal__list");
      ul.innerHTML = "";
      data.highlights.forEach(function (h) {
        var li = document.createElement("li");
        li.textContent = h;
        ul.appendChild(li);
      });
      sModal.classList.add("is-open");
      sModal.setAttribute("aria-hidden", "false");
    });
  });
  if (sModal) {
    sModal.querySelector(".mig-modal__close").addEventListener("click", closeServiceModal);
    sModal.querySelector("[data-smodal-cta]").addEventListener("click", function () {
      closeServiceModal();
      var f = document.getElementById("enquiry-form");
      if (f) f.scrollIntoView({ behavior: "smooth", block: "center" });
    });
    sModal.addEventListener("click", function (e) { if (e.target === sModal) closeServiceModal(); });
  }

  // 9. Enquiry Form Submission (Instant Client Confirmation + WhatsApp Option)
  var form = document.getElementById("mig-enquiry-form");
  var statusBox = document.getElementById("mig-form-status");
  if (form && statusBox) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      var name = form.querySelector("[name='client_name']").value.trim();
      var phone = form.querySelector("[name='phone']").value.trim();
      var email = form.querySelector("[name='email']").value.trim();
      var evType = form.querySelector("[name='event_type']").value;
      var city = form.querySelector("[name='city']").value.trim();

      statusBox.className = "mig-form-status is-success";
      statusBox.innerHTML =
        "<strong>Thank you, " + name.replace(/</g, "&lt;") + "!</strong> Your <em>" + evType +
        "</em> enquiry has been prepared. Our Bengaluru &amp; UAE production team will reach out to <strong>" +
        phone.replace(/</g, "&lt;") + "</strong> within 24 hours. " +
        '<a href="https://wa.me/916366225477?text=' +
        encodeURIComponent("Hi MIG Events, I'm " + name + " (" + phone + ", " + email + "). Looking for " + evType + (city ? " in " + city : "") + ".") +
        '" target="_blank" rel="noopener">Send instantly via WhatsApp &rarr;</a>';
      form.reset();
    });
  }

  // 10. Back to Top Visibility
  var topBtn = document.getElementById("mig-top-btn");
  if (topBtn) {
    window.addEventListener("scroll", function () {
      topBtn.classList.toggle("is-visible", window.scrollY > 500);
    }, { passive: true });
    topBtn.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  // 11. Before & After "Transformation Reveal" Slider + Web Audio Foley
  var revealSlider = document.getElementById("revealSlider");
  var revealSection = document.getElementById("transformationSlider");
  var audioToggleBtn = document.getElementById("revealAudioToggle");
  var revealHandle = document.getElementById("revealHandle");

  if (revealSlider) {
    var currentPos = 50;
    var isUserInteracting = false;
    var autoSweepRaf = null;
    var audioCtx = null;
    var isAudioActive = false;
    var masterGain = null;
    var dayGain = null;
    var nightGain = null;
    var metallicTimer = null;

    var initAudioEngine = function () {
      if (audioCtx) return;
      try {
        var AudioContextCtor = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextCtor) return;
        audioCtx = new AudioContextCtor();

        masterGain = audioCtx.createGain();
        masterGain.gain.setValueAtTime(0, audioCtx.currentTime);
        masterGain.connect(audioCtx.destination);

        // Daytime outdoor setup wind + metallic truss pings
        dayGain = audioCtx.createGain();
        dayGain.gain.setValueAtTime(0.5, audioCtx.currentTime);
        dayGain.connect(masterGain);

        var bufferSize = audioCtx.sampleRate * 3;
        var noiseBuffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
        var output = noiseBuffer.getChannelData(0);
        var b0 = 0, b1 = 0, b2 = 0;
        for (var i = 0; i < bufferSize; i++) {
          var white = Math.random() * 2 - 1;
          b0 = 0.99886 * b0 + white * 0.0555179;
          b1 = 0.99332 * b1 + white * 0.0750759;
          b2 = 0.96900 * b2 + white * 0.1538520;
          output[i] = (b0 + b1 + b2) * 0.15;
        }

        var dayNoiseSource = audioCtx.createBufferSource();
        dayNoiseSource.buffer = noiseBuffer;
        dayNoiseSource.loop = true;

        var dayFilter = audioCtx.createBiquadFilter();
        dayFilter.type = "lowpass";
        dayFilter.frequency.setValueAtTime(320, audioCtx.currentTime);
        dayNoiseSource.connect(dayFilter);
        dayFilter.connect(dayGain);
        dayNoiseSource.start(0);

        var triggerMetallicPing = function () {
          if (!audioCtx) return;
          if (isAudioActive) {
            var osc = audioCtx.createOscillator();
            var pingGain = audioCtx.createGain();
            var freqs = [1420, 1840, 2260, 2750];
            osc.type = "sine";
            osc.frequency.setValueAtTime(freqs[Math.floor(Math.random() * freqs.length)], audioCtx.currentTime);
            pingGain.gain.setValueAtTime(0.08, audioCtx.currentTime);
            pingGain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.35);
            osc.connect(pingGain);
            pingGain.connect(dayGain);
            osc.start();
            osc.stop(audioCtx.currentTime + 0.36);
          }
          metallicTimer = setTimeout(triggerMetallicPing, Math.random() * 3200 + 1800);
        };
        metallicTimer = setTimeout(triggerMetallicPing, 1500);

        // Nighttime arena crowd + sub-bass drone
        nightGain = audioCtx.createGain();
        nightGain.gain.setValueAtTime(0.5, audioCtx.currentTime);
        nightGain.connect(masterGain);

        var crowdBuffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
        var cOut = crowdBuffer.getChannelData(0);
        for (var j = 0; j < bufferSize; j++) {
          cOut[j] = (Math.random() * 2 - 1) * 0.2;
        }
        var crowdNoiseSource = audioCtx.createBufferSource();
        crowdNoiseSource.buffer = crowdBuffer;
        crowdNoiseSource.loop = true;

        var crowdFilter = audioCtx.createBiquadFilter();
        crowdFilter.type = "bandpass";
        crowdFilter.frequency.setValueAtTime(1100, audioCtx.currentTime);
        crowdFilter.Q.setValueAtTime(1.2, audioCtx.currentTime);
        crowdNoiseSource.connect(crowdFilter);
        crowdFilter.connect(nightGain);
        crowdNoiseSource.start(0);

        var bassOsc = audioCtx.createOscillator();
        bassOsc.type = "triangle";
        bassOsc.frequency.setValueAtTime(48, audioCtx.currentTime);
        var bassGain = audioCtx.createGain();
        bassGain.gain.setValueAtTime(0.22, audioCtx.currentTime);
        bassOsc.connect(bassGain);
        bassGain.connect(nightGain);
        bassOsc.start(0);
      } catch (err) {
        if (window.console && console.warn) console.warn("Web Audio unavailable:", err);
      }
    };

    var updateAudioCrossfade = function (percent) {
      if (!audioCtx || !isAudioActive) return;
      var now = audioCtx.currentTime;
      var dayRatio = Math.max(0, Math.min(1, percent / 100));
      var nightRatio = 1 - dayRatio;
      if (dayGain) dayGain.gain.linearRampToValueAtTime(dayRatio * 0.5, now + 0.05);
      if (nightGain) nightGain.gain.linearRampToValueAtTime(nightRatio * 0.7, now + 0.05);
    };

    if (audioToggleBtn) {
      audioToggleBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        initAudioEngine();
        if (!audioCtx) return;
        if (audioCtx.state === "suspended") audioCtx.resume();

        isAudioActive = !isAudioActive;
        var now = audioCtx.currentTime;
        var statusText = audioToggleBtn.querySelector(".mig-reveal__sound-text");
        audioToggleBtn.setAttribute("aria-pressed", isAudioActive ? "true" : "false");

        if (isAudioActive) {
          masterGain.gain.linearRampToValueAtTime(0.35, now + 0.3);
          audioToggleBtn.classList.add("is-active");
          if (statusText) statusText.textContent = "SOUND: LIVE";
          updateAudioCrossfade(currentPos);
        } else {
          masterGain.gain.linearRampToValueAtTime(0, now + 0.2);
          audioToggleBtn.classList.remove("is-active");
          if (statusText) statusText.textContent = "SOUND: OFF";
        }
      });
    }

    var setReveal = function (percent, triggerAudio) {
      if (triggerAudio === undefined) triggerAudio = true;
      percent = Math.max(5, Math.min(95, percent));
      currentPos = percent;
      revealSlider.style.setProperty("--reveal-pos", percent.toFixed(2) + "%");
      if (revealHandle) revealHandle.setAttribute("aria-valuenow", String(Math.round(percent)));
      if (triggerAudio) updateAudioCrossfade(percent);
    };

    var handlePointerPos = function (clientX) {
      var rect = revealSlider.getBoundingClientRect();
      if (!rect.width) return;
      var percent = ((clientX - rect.left) / rect.width) * 100;
      setReveal(percent, true);
    };

    var cancelAutoSweep = function () {
      if (autoSweepRaf) {
        cancelAnimationFrame(autoSweepRaf);
        autoSweepRaf = null;
      }
      if (revealHandle) revealHandle.classList.remove("is-sweeping");
      isUserInteracting = true;
    };

    revealSlider.addEventListener("mousemove", function (e) {
      cancelAutoSweep();
      handlePointerPos(e.clientX);
    });

    revealSlider.addEventListener("mousedown", function (e) {
      cancelAutoSweep();
      handlePointerPos(e.clientX);
    });

    revealSlider.addEventListener("touchmove", function (e) {
      cancelAutoSweep();
      if (e.touches && e.touches[0]) {
        handlePointerPos(e.touches[0].clientX);
      }
    }, { passive: true });

    revealSlider.addEventListener("touchstart", function (e) {
      cancelAutoSweep();
      if (e.touches && e.touches[0]) {
        handlePointerPos(e.touches[0].clientX);
      }
    }, { passive: true });

    if (revealHandle) {
      revealHandle.addEventListener("keydown", function (e) {
        var step = e.shiftKey ? 10 : 4;
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          cancelAutoSweep();
          setReveal(currentPos - step, true);
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          cancelAutoSweep();
          setReveal(currentPos + step, true);
        } else if (e.key === "Home") {
          e.preventDefault();
          cancelAutoSweep();
          setReveal(5, true);
        } else if (e.key === "End") {
          e.preventDefault();
          cancelAutoSweep();
          setReveal(95, true);
        }
      });
    }

    // Smooth auto-sweep demo + telemetry count-up when scrolled into view
    var runAutoSweep = function () {
      if (isUserInteracting) return;
      if (revealHandle) revealHandle.classList.add("is-sweeping");
      var segments = [
        { from: 50, to: 30, dur: 650 },
        { from: 30, to: 70, dur: 820 },
        { from: 70, to: 50, dur: 520 }
      ];
      var segIdx = 0;
      var segStart = null;
      var easeInOut = function (t) {
        return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      };
      var tick = function (ts) {
        if (isUserInteracting) return;
        if (segStart === null) segStart = ts;
        var seg = segments[segIdx];
        var p = Math.min(1, (ts - segStart) / seg.dur);
        var val = seg.from + (seg.to - seg.from) * easeInOut(p);
        setReveal(val, false);
        if (p < 1) {
          autoSweepRaf = requestAnimationFrame(tick);
        } else if (segIdx < segments.length - 1) {
          segIdx++;
          segStart = ts;
          autoSweepRaf = requestAnimationFrame(tick);
        } else {
          autoSweepRaf = null;
          if (revealHandle) revealHandle.classList.remove("is-sweeping");
        }
      };
      autoSweepRaf = requestAnimationFrame(tick);
    };

    var animateTelemetry = function () {
      var nums = document.querySelectorAll(".mig-reveal__num[data-target]");
      nums.forEach(function (el) {
        var target = parseInt(el.getAttribute("data-target"), 10) || 0;
        var start = null;
        var duration = 900;
        var step = function (ts) {
          if (start === null) start = ts;
          var p = Math.min(1, (ts - start) / duration);
          var eased = 1 - Math.pow(1 - p, 3);
          el.textContent = String(Math.round(target * eased));
          if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      });
    };

    if (revealSection && "IntersectionObserver" in window) {
      var revealObs = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            revealObs.unobserve(revealSection);
            setTimeout(runAutoSweep, 250);
            animateTelemetry();
          }
        });
      }, { threshold: 0.28 });
      revealObs.observe(revealSection);
    }
  }

  /* ---------------------------------------------------------
     9. SYNCED HERO CAROUSEL & BENTO MOSAIC SPOTLIGHT
     --------------------------------------------------------- */
  var heroSection = document.getElementById("home");
  var heroSlides = document.querySelectorAll("#heroSlides .h3d__slide");
  var heroDots = document.querySelectorAll("#heroDots .h3d__dot-btn");
  var heroPrevBtn = document.getElementById("heroPrev");
  var heroNextBtn = document.getElementById("heroNext");
  var heroCaption = document.getElementById("heroSlideCaption");

  var bentoGrid = document.getElementById("bentoGrid");
  var bentoTiles = document.querySelectorAll("#bentoGrid .mig-tile");
  var bentoSyncLabel = document.getElementById("bentoSyncLabel");
  var bentoToggle = document.getElementById("bentoToggle");
  var bentoPrev = document.getElementById("bentoPrev");
  var bentoNext = document.getElementById("bentoNext");

  if (bentoTiles.length && "IntersectionObserver" in window) {
    var centerTile = document.querySelector(".mig-tile--center");
    bentoTiles.forEach(function (tile, idx) {
      tile.classList.add("mig-reveal-ready");
      var distDelay = tile === centerTile ? 0 : (tile.hasAttribute("data-sync") ? 90 : 170 + ((idx % 4) * 35));
      tile.style.transitionDelay = distDelay + "ms";
    });
    var bentoObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          bentoTiles.forEach(function (tile) { tile.classList.add("is-in"); });
          bentoObs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });
    if (bentoGrid) bentoObs.observe(bentoGrid);
  }

  if (heroSlides.length > 1) {
    var activeSyncIdx = 0;
    var syncAutoTimer = null;
    var syncPausedByUser = false;
    var touchStartX = null;

    var applySyncState = function (idx) {
      var nextIdx = (idx + heroSlides.length) % heroSlides.length;
      heroSlides.forEach(function (slide, i) {
        slide.classList.toggle("is-active", i === nextIdx);
      });
      heroDots.forEach(function (dot, i) {
        var on = i === nextIdx;
        dot.classList.toggle("is-active", on);
        dot.setAttribute("aria-selected", on ? "true" : "false");
      });
      var caption = heroSlides[nextIdx].getAttribute("data-caption") || "";
      if (heroCaption) heroCaption.textContent = caption;

      bentoTiles.forEach(function (tile) {
        var match = tile.getAttribute("data-sync") === String(nextIdx);
        tile.classList.toggle("is-spotlight", match);
        if (match && bentoSyncLabel) {
          bentoSyncLabel.textContent = tile.getAttribute("data-title") || caption;
        }
      });

      activeSyncIdx = nextIdx;
    };

    var stopMasterSync = function () {
      if (syncAutoTimer) {
        clearInterval(syncAutoTimer);
        syncAutoTimer = null;
      }
    };

    var startMasterSync = function () {
      stopMasterSync();
      if (syncPausedByUser) return;
      syncAutoTimer = setInterval(function () {
        applySyncState(activeSyncIdx + 1);
      }, 4500);
    };

    var stepSync = function (delta) {
      applySyncState(activeSyncIdx + delta);
      startMasterSync();
    };

    if (heroPrevBtn) heroPrevBtn.addEventListener("click", function () { stepSync(-1); });
    if (heroNextBtn) heroNextBtn.addEventListener("click", function () { stepSync(1); });
    if (bentoPrev) bentoPrev.addEventListener("click", function () { stepSync(-1); });
    if (bentoNext) bentoNext.addEventListener("click", function () { stepSync(1); });

    if (bentoToggle) {
      bentoToggle.addEventListener("click", function () {
        syncPausedByUser = !syncPausedByUser;
        bentoToggle.setAttribute("aria-pressed", syncPausedByUser ? "true" : "false");
        bentoToggle.setAttribute("aria-label", syncPausedByUser ? "Resume showcase sync" : "Pause showcase sync");
        bentoToggle.innerHTML = syncPausedByUser
          ? '<i class="fa-solid fa-play"></i>'
          : '<i class="fa-solid fa-pause"></i>';
        if (syncPausedByUser) stopMasterSync();
        else startMasterSync();
      });
    }

    bentoTiles.forEach(function (tile) {
      tile.addEventListener("click", function () {
        var s = parseInt(tile.getAttribute("data-sync"), 10);
        if (!isNaN(s)) {
          applySyncState(s);
          startMasterSync();
        }
      });
    });

    heroDots.forEach(function (dot) {
      dot.addEventListener("click", function () {
        var target = parseInt(dot.getAttribute("data-slide"), 10);
        if (!isNaN(target)) {
          applySyncState(target);
          startMasterSync();
        }
      });
    });

    if (heroSection) {
      heroSection.addEventListener("mouseenter", stopMasterSync);
      heroSection.addEventListener("mouseleave", startMasterSync);
      heroSection.addEventListener("touchstart", function (e) {
        if (e.touches && e.touches.length === 1) {
          touchStartX = e.touches[0].clientX;
        }
      }, { passive: true });
      heroSection.addEventListener("touchend", function (e) {
        if (touchStartX === null || !e.changedTouches || !e.changedTouches.length) return;
        var dx = e.changedTouches[0].clientX - touchStartX;
        touchStartX = null;
        if (Math.abs(dx) > 45) {
          stepSync(dx < 0 ? 1 : -1);
        }
      }, { passive: true });
    }

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) stopMasterSync();
      else startMasterSync();
    });

    applySyncState(0);
    startMasterSync();
  }

  /* ---------------------------------------------------------
     10. AUTO & MANUAL SCROLLING UNIFORM PRODUCTION FILMSTRIP
     --------------------------------------------------------- */
  var railViewport = document.getElementById("galleryRailViewport");
  var railTrack = document.getElementById("galleryRailTrack");
  var railPrev = document.getElementById("railPrev");
  var railNext = document.getElementById("railNext");
  var railToggle = document.getElementById("railToggle");

  if (railViewport && railTrack) {
    var firstGroup = railTrack.querySelector(".mig-rail__group");
    if (firstGroup) {
      var cloneGroup = firstGroup.cloneNode(true);
      cloneGroup.setAttribute("aria-hidden", "true");
      railTrack.appendChild(cloneGroup);
    }

    var userPaused = false;
    var interactionPausedUntil = 0;
    var isHovering = false;
    var isDragging = false;
    var dragStartX = 0;
    var dragStartScroll = 0;
    var lastFrameTs = null;
    var railSpeedPxPerSec = 42;

    var pauseBriefly = function (ms) {
      interactionPausedUntil = performance.now() + (ms || 1800);
    };

    var wrapRailScroll = function () {
      var loopWidth = railTrack.scrollWidth / 2;
      if (!loopWidth || loopWidth < 50) return;
      if (railViewport.scrollLeft >= loopWidth) {
        railViewport.scrollLeft -= loopWidth;
      } else if (railViewport.scrollLeft <= 0 && loopWidth > 0) {
        railViewport.scrollLeft += loopWidth;
      }
    };

    var stepRail = function (ts) {
      if (lastFrameTs === null) lastFrameTs = ts;
      var dt = Math.min(50, ts - lastFrameTs);
      lastFrameTs = ts;

      if (!userPaused && !isHovering && !isDragging && !document.hidden && ts > interactionPausedUntil) {
        railViewport.scrollLeft += (railSpeedPxPerSec * dt) / 1000;
        wrapRailScroll();
      }
      requestAnimationFrame(stepRail);
    };
    requestAnimationFrame(stepRail);

    railViewport.addEventListener("mouseenter", function () { isHovering = true; });
    railViewport.addEventListener("mouseleave", function () { isHovering = false; });

    railViewport.addEventListener("pointerdown", function (e) {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      isDragging = true;
      dragStartX = e.clientX;
      dragStartScroll = railViewport.scrollLeft;
      railViewport.classList.add("is-dragging");
      pauseBriefly(2000);
    });

    window.addEventListener("pointermove", function (e) {
      if (!isDragging) return;
      var dx = e.clientX - dragStartX;
      railViewport.scrollLeft = dragStartScroll - dx;
      wrapRailScroll();
    });

    window.addEventListener("pointerup", function () {
      if (!isDragging) return;
      isDragging = false;
      railViewport.classList.remove("is-dragging");
      pauseBriefly(1600);
    });

    railViewport.addEventListener("touchstart", function () { pauseBriefly(2400); }, { passive: true });
    railViewport.addEventListener("touchend", function () { pauseBriefly(1800); }, { passive: true });
    railViewport.addEventListener("wheel", function (e) {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey) {
        pauseBriefly(1800);
        setTimeout(wrapRailScroll, 20);
      }
    }, { passive: true });

    var scrollRailBy = function (delta) {
      pauseBriefly(2200);
      var loopWidth = railTrack.scrollWidth / 2;
      if (delta < 0 && railViewport.scrollLeft + delta < 0 && loopWidth > 0) {
        railViewport.scrollLeft += loopWidth;
      }
      railViewport.scrollBy({ left: delta, behavior: "smooth" });
      setTimeout(wrapRailScroll, 480);
    };

    if (railPrev) railPrev.addEventListener("click", function () { scrollRailBy(-360); });
    if (railNext) railNext.addEventListener("click", function () { scrollRailBy(360); });

    if (railToggle) {
      railToggle.addEventListener("click", function () {
        userPaused = !userPaused;
        railToggle.setAttribute("aria-pressed", userPaused ? "true" : "false");
        railToggle.setAttribute("aria-label", userPaused ? "Resume auto scroll" : "Pause auto scroll");
        railToggle.innerHTML = userPaused
          ? '<i class="fa-solid fa-play"></i>'
          : '<i class="fa-solid fa-pause"></i>';
      });
    }
  }
})();

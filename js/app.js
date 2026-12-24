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
      if (typeof closeQuoteModal === "function") closeQuoteModal();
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

  // 3. Bento Portfolio Complete Uncropped Image Preview on Hover
  var bento = document.querySelector(".h3c");
  if (bento && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    var previewEl = document.createElement("div");
    previewEl.className = "h3c-hover-preview";
    previewEl.setAttribute("aria-hidden", "true");
    previewEl.innerHTML = '<img alt="" /><span class="h3c-hover-preview__cap"></span>';
    document.body.appendChild(previewEl);
    var previewImg = previewEl.querySelector("img");
    var previewCap = previewEl.querySelector(".h3c-hover-preview__cap");
    var activeTile = null;

    function positionPreview(card) {
      if (!card) return;
      var rect = card.getBoundingClientRect();
      var pw = previewEl.offsetWidth || Math.min(540, window.innerWidth - 48);
      var ph = previewEl.offsetHeight || Math.min(400, window.innerHeight - 96);
      var cx = rect.left + rect.width / 2 - pw / 2;
      var cy = rect.top + rect.height / 2 - ph / 2;
      var pad = 16;
      cx = Math.max(pad, Math.min(window.innerWidth - pw - pad, cx));
      cy = Math.max(pad + 70, Math.min(window.innerHeight - ph - pad, cy));
      previewEl.style.left = Math.round(cx) + "px";
      previewEl.style.top = Math.round(cy) + "px";
    }

    function hidePreview() {
      activeTile = null;
      previewEl.classList.remove("is-visible");
    }

    bento.querySelectorAll(".h3c__g").forEach(function (card) {
      card.addEventListener("pointerenter", function () {
        var img = card.querySelector("img");
        var cap = card.querySelector("figcaption");
        if (!img) return;
        activeTile = card;
        previewImg.src = img.currentSrc || img.src;
        previewImg.alt = img.alt || "";
        previewCap.textContent = cap ? cap.textContent : "";
        previewCap.style.display = cap ? "" : "none";
        positionPreview(card);
        previewEl.classList.add("is-visible");
      });
      card.addEventListener("pointerleave", hidePreview);
    });
    previewImg.addEventListener("load", function () {
      if (activeTile) positionPreview(activeTile);
    });
    window.addEventListener("scroll", hidePreview, { passive: true });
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

  // 6. Client Quote 3-Card Infinite Carousel (.drs-ps)
  var ps = document.querySelector(".drs-ps");
  if (ps) {
    var track = ps.querySelector(".drs-ps__track");
    var origSlides = Array.prototype.slice.call(track.querySelectorAll(".drs-ps__slide"));
    var dots = ps.querySelectorAll(".drs-ps__dot");
    var prevBtn = ps.querySelector(".drs-ps__prev");
    var nextBtn = ps.querySelector(".drs-ps__next");
    var countEl = ps.querySelector(".drs-ps__count");
    var total = origSlides.length;
    var cur = 0;
    var timer = null;
    var psTouchX = null;

    // Clone first 3 slides so desktop 3-card view loops seamlessly past card 4
    var cloneCount = Math.min(3, total);
    for (var ci = 0; ci < cloneCount; ci++) {
      var clone = origSlides[ci].cloneNode(true);
      clone.setAttribute("aria-hidden", "true");
      track.appendChild(clone);
    }
    var allSlides = Array.prototype.slice.call(track.querySelectorAll(".drs-ps__slide"));

    function stepWidth() {
      var gap = parseFloat(getComputedStyle(track).gap) || 20;
      return origSlides[0].getBoundingClientRect().width + gap;
    }

    function applyOffset(idx, animate) {
      if (!animate) track.style.transition = "none";
      else track.style.transition = "";
      track.style.transform = "translate3d(-" + (idx * stepWidth()) + "px, 0, 0)";
      if (!animate) {
        void track.offsetWidth;
        track.style.transition = "";
      }
      var dotIdx = ((idx % total) + total) % total;
      dots.forEach(function (d, i) { d.classList.toggle("is-on", i === dotIdx); });
      allSlides.forEach(function (s, i) { s.classList.toggle("is-current", i === idx); });
      if (countEl) {
        countEl.textContent = "0" + (dotIdx + 1) + " / 0" + total;
      }
    }

    function goSlide(idx) {
      if (idx < 0) {
        applyOffset(total, false);
        cur = total - 1;
        applyOffset(cur, true);
        return;
      }
      cur = idx;
      applyOffset(cur, true);
    }

    track.addEventListener("transitionend", function (e) {
      if (e.target !== track || e.propertyName !== "transform") return;
      if (cur >= total) {
        cur = cur % total;
        applyOffset(cur, false);
      }
    });

    function restartTimer() {
      clearInterval(timer);
      timer = setInterval(function () { goSlide(cur + 1); }, 3200);
    }

    dots.forEach(function (d, i) {
      d.addEventListener("click", function () { goSlide(i); restartTimer(); });
    });
    if (prevBtn) prevBtn.addEventListener("click", function () { goSlide(cur - 1); restartTimer(); });
    if (nextBtn) nextBtn.addEventListener("click", function () { goSlide(cur + 1); restartTimer(); });
    window.addEventListener("resize", function () { applyOffset(cur, false); });
    ps.addEventListener("mouseenter", function () { clearInterval(timer); });
    ps.addEventListener("mouseleave", restartTimer);
    ps.addEventListener("touchstart", function (e) {
      if (e.touches && e.touches.length === 1) psTouchX = e.touches[0].clientX;
    }, { passive: true });
    ps.addEventListener("touchend", function (e) {
      if (psTouchX === null || !e.changedTouches || !e.changedTouches.length) return;
      var dx = e.changedTouches[0].clientX - psTouchX;
      psTouchX = null;
      if (Math.abs(dx) > 40) {
        goSlide(cur + (dx < 0 ? 1 : -1));
        restartTimer();
      }
    }, { passive: true });
    applyOffset(0, false);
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
      img: "assets/images/2026/07/032A9893-scaled.jpg",
      url: "corporate-events.html",
      summary: "MIG Events specializes in delivering innovative corporate event solutions that strengthen brands, engage audiences, and create memorable experiences. From conferences and product launches to annual celebrations and employee engagement programs, we execute every event with creativity, precision, and professionalism.",
      highlights: ["Annual Day Celebration", "Brand Activations", "Conferences & Summits", "Dealer & Distributor Meets", "Product Launches", "RNR & Family Day", "Leadership Summits"]
    },
    weddings: {
      eyebrow: "Weddings & Celebrations",
      title: "Complete Wedding Planning & Management",
      img: "assets/images/2026/06/DSC06824-scaled.jpg",
      url: "weddings.html",
      summary: "MIG Events creates unforgettable wedding celebrations with elegant planning, creative décor, seamless coordination, and memorable experiences. From intimate ceremonies to grand destination weddings, our experienced team handles every ritual and production detail so your family enjoys every moment stress-free.",
      highlights: ["Engagement Ceremony", "Haldi Ceremony", "Mehendi Ceremony", "Sangeet Night", "Wedding Ceremony", "Destination Weddings", "Stage, Floral & DJ Production"]
    },
    mice: {
      eyebrow: "MICE Solutions",
      title: "Meetings, Incentives, Conferences & Exhibitions",
      img: "assets/images/2026/07/CAM04898-scaled.jpg",
      url: "mice.html",
      summary: "We deliver seamless MICE experiences designed to connect people, strengthen business relationships, and achieve corporate objectives. From venue selection, travel, and accommodation to delegate management, branding, production, and on-ground execution, every touchpoint is handled end-to-end.",
      highlights: ["Board & Leadership Meets", "Management Retreats & Offsites", "International Conferences", "Incentive Travel & Corporate Tours", "Exhibitions & Trade Shows", "Gala Dinners & Awards Nights"]
    },
    adfilms: {
      eyebrow: "Ad Films & Celebrity PR",
      title: "Media, Ad Films & Celebrity Management",
      img: "assets/images/2026/07/DSC08613-scaled.jpg",
      url: "ad-films-pr-celebrity.html",
      summary: "MIG Events creates powerful ad films and celebrity-led campaigns that capture attention, strengthen brand identity, and connect with audiences. From concept development and shoot production to celebrity collaborations, press conferences, and PR, we build campaigns that get noticed.",
      highlights: ["Ad Film Production", "TV Commercials", "Brand & Corporate Films", "Celebrity Meet & Greet", "Press Conferences", "Celebrity Endorsements & Launches"]
    },
    liveshows: {
      eyebrow: "Live Shows & Ticketed",
      title: "Live Concerts, Comedy & Ticketed Shows",
      img: "assets/images/2026/06/Hero-Music.jpg",
      url: "live-shows-and-ticketed.html",
      summary: "We craft high-energy live shows and ticketed experiences that bring massive audiences together through entertainment, music, and unforgettable moments. From artist management and ticketing to mega-stage production, promotions, and crowd logistics, every show delivers seamless impact.",
      highlights: ["Live Concerts & Music Festivals", "Comedy & Cultural Shows", "Artist & Talent Management", "Influencer Campaigns", "Ticketing & Venue Operations", "Full Stage & Crowd Logistics"]
    },
    decor: {
      eyebrow: "Decor & Productions",
      title: "Stage Design, Lighting, Sound & AV Production",
      img: "assets/images/2026/07/DSC03549-scaled.jpg",
      url: "decor-productions.html",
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
      var linkEl = sModal.querySelector("[data-smodal-page]");
      if (linkEl && data.url) linkEl.href = data.url;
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

  // 9. Get a Quote Pop-up Modal & Shared Enquiry Form Submission
  var qModal = document.getElementById("mig-quote-modal");
  function closeQuoteModal() {
    if (!qModal) return;
    qModal.classList.remove("is-open");
    qModal.setAttribute("aria-hidden", "true");
  }
  function openQuoteModal() {
    if (!qModal) return false;
    qModal.classList.add("is-open");
    qModal.setAttribute("aria-hidden", "false");
    var firstInput = qModal.querySelector("input[name='client_name']");
    if (firstInput) setTimeout(function () { firstInput.focus(); }, 60);
    return true;
  }

  document.querySelectorAll("[data-quote-modal]").forEach(function (trigger) {
    trigger.addEventListener("click", function (e) {
      if (openQuoteModal()) e.preventDefault();
    });
  });

  if (qModal) {
    var qClose = qModal.querySelector(".mig-modal__close");
    if (qClose) qClose.addEventListener("click", closeQuoteModal);
    qModal.addEventListener("click", function (e) { if (e.target === qModal) closeQuoteModal(); });
    var qJump = qModal.querySelector("[data-qmodal-jump]");
    if (qJump) {
      qJump.addEventListener("click", function (e) {
        closeQuoteModal();
        var inlineTarget = document.getElementById("enquiry-form");
        if (inlineTarget) {
          e.preventDefault();
          inlineTarget.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      });
    }
  }

  // Paste your deployed Google Apps Script Web App URL (https://script.google.com/macros/s/.../exec)
  // generated from google-apps-script.gs to store enquiries in Google Sheets & email your team.
  var ENQUIRY_ENDPOINT = "https://script.google.com/macros/s/AKfycbwg3SOPjTRs2GZc7btKyk66rquuzDsPFWtX0XuYSYTSQofARFIv74DJRYDm4_aOXNwHQQ/exec";

  function bindEnquiryForm(formEl, statusEl) {
    if (!formEl || !statusEl) return;
    var submitBtn = formEl.querySelector(".mig-submit");
    var defaultBtnHtml = submitBtn ? submitBtn.innerHTML : "";

    formEl.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!formEl.checkValidity()) {
        formEl.reportValidity();
        return;
      }
      var name = formEl.querySelector("[name='client_name']").value.trim();
      var phone = formEl.querySelector("[name='phone']").value.trim();
      var email = formEl.querySelector("[name='email']").value.trim();
      var evType = formEl.querySelector("[name='event_type']").value.trim();
      var city = formEl.querySelector("[name='city']").value.trim();
      var esc = function (s) { return s.replace(/</g, "&lt;").replace(/>/g, "&gt;"); };
      var waHref = "https://wa.me/916366225477?text=" + encodeURIComponent(
        "Hi MIG Events, I'm " + name + " (" + phone + ", " + email + "). Looking for " + evType + (city ? " in " + city : "") + "."
      );

      function showSuccess(savedRemotely) {
        statusEl.className = "mig-form-status is-success";
        statusEl.innerHTML =
          "<strong>Thank you, " + esc(name) + "!</strong> Your <em>" + esc(evType) +
          "</em> enquiry has been " + (savedRemotely ? "submitted" : "prepared") +
          ". Redirecting to confirmation&hellip; " +
          '<a href="' + waHref + '" target="_blank" rel="noopener noreferrer">Send instantly via WhatsApp &rarr;</a>';
        formEl.reset();
        if (savedRemotely) {
          var isLocal = window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1";
          var dest = (isLocal ? "thank-you.html" : "/thank-you") +
            "?name=" + encodeURIComponent(name) +
            "&type=" + encodeURIComponent(evType);
          setTimeout(function () { window.location.href = dest; }, 700);
        }
      }

      function showError() {
        statusEl.className = "mig-form-status is-error";
        statusEl.innerHTML =
          "<strong>Could not reach the enquiry server right now.</strong> Your details are still in the form &mdash; please try again or " +
          '<a href="' + waHref + '" target="_blank" rel="noopener noreferrer">send directly via WhatsApp &rarr;</a>';
      }

      if (!ENQUIRY_ENDPOINT) {
        showSuccess(false);
        return;
      }

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.setAttribute("aria-busy", "true");
        submitBtn.innerHTML = 'Sending... <i class="fa-solid fa-spinner fa-spin" aria-hidden="true"></i>';
      }
      statusEl.className = "mig-form-status";
      statusEl.innerHTML = "";

      var payload = new URLSearchParams();
      payload.append("client_name", name);
      payload.append("phone", phone);
      payload.append("email", email);
      payload.append("city", city);
      payload.append("event_type", evType);
      payload.append("page_url", window.location.href);

      fetch(ENQUIRY_ENDPOINT, {
        method: "POST",
        body: payload
      })
        .then(function (res) {
          if (!res.ok) throw new Error("HTTP " + res.status);
          return res.json();
        })
        .then(function (data) {
          if (data && data.ok === false) throw new Error(data.error || "Submission failed");
          showSuccess(true);
        })
        .catch(function () {
          showError();
        })
        .finally(function () {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.removeAttribute("aria-busy");
            submitBtn.innerHTML = defaultBtnHtml;
          }
        });
    });
  }

  bindEnquiryForm(document.getElementById("mig-enquiry-form"), document.getElementById("mig-form-status"));
  bindEnquiryForm(document.getElementById("mig-quote-form"), document.getElementById("mig-quote-status"));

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
     9. SYNCED HERO CAROUSEL & EDITORIAL CELEBRITY STAGE
     --------------------------------------------------------- */
  var heroSection = document.getElementById("home");
  var heroSlides = document.querySelectorAll("#heroSlides .h3d__slide");
  var heroDots = document.querySelectorAll("#heroDots .h3d__dot-btn");
  var heroPrevBtn = document.getElementById("heroPrev");
  var heroNextBtn = document.getElementById("heroNext");
  var heroCaption = document.getElementById("heroSlideCaption");

  var celebStage = document.getElementById("celebStage");
  var stageSlides = document.querySelectorAll("#celebStage .mig-stage__slide");
  var stageTabs = document.querySelectorAll("#celebStage .mig-stage__tab");
  var stageCaptionTitle = document.getElementById("stageCaptionTitle");
  var stageCaptionSub = document.getElementById("stageCaptionSub");
  var stagePrevBtn = document.getElementById("stagePrev");
  var stageNextBtn = document.getElementById("stageNext");
  var stageToggleBtn = document.getElementById("stageToggle");

  if (heroSlides.length > 1) {
    var activeHeroIdx = 0;
    var activeStageIdx = 0;
    var heroTimer = null;
    var stageTimer = null;
    var stagePaused = false;
    var touchStartX = null;
    var stageVideoFrame = document.getElementById("stageVideoFrame");

    var setHeroSlide = function (idx) {
      var nextIdx = (idx + heroSlides.length) % heroSlides.length;
      heroSlides.forEach(function (slide, i) {
        slide.classList.toggle("is-active", i === nextIdx);
      });
      heroDots.forEach(function (dot, i) {
        var on = i === nextIdx;
        dot.classList.toggle("is-active", on);
        dot.setAttribute("aria-selected", on ? "true" : "false");
      });
      if (heroCaption) heroCaption.textContent = heroSlides[nextIdx].getAttribute("data-caption") || "";
      activeHeroIdx = nextIdx;
    };

    var setStageSlide = function (idx) {
      if (!stageSlides.length) return;
      var nextIdx = (idx + stageSlides.length) % stageSlides.length;
      var activeEl = stageSlides[nextIdx];
      stageSlides.forEach(function (slide, i) {
        slide.classList.toggle("is-active", i === nextIdx);
      });
      stageTabs.forEach(function (tab, i) {
        var on = i === nextIdx;
        tab.classList.toggle("is-active", on);
        tab.setAttribute("aria-selected", on ? "true" : "false");
        var bar = tab.querySelector(".mig-stage__tab-bar");
        if (bar && on) {
          bar.style.animation = "none";
          void bar.offsetWidth;
          bar.style.animation = "";
        }
      });
      var title = activeEl.getAttribute("data-title") || "";
      var sub = activeEl.getAttribute("data-sub") || "";
      var videoId = activeEl.getAttribute("data-video") || "";
      var startSec = activeEl.getAttribute("data-start") || "0";
      if (stageCaptionTitle) stageCaptionTitle.textContent = title;
      if (stageCaptionSub) stageCaptionSub.textContent = sub;
      if (stageVideoFrame && videoId) {
        var nextSrc = "https://www.youtube.com/embed/" + videoId +
          "?autoplay=1&mute=1&loop=1&playlist=" + videoId +
          "&start=" + startSec + "&playsinline=1&rel=0&modestbranding=1";
        if (stageVideoFrame.getAttribute("src") !== nextSrc) {
          stageVideoFrame.setAttribute("src", nextSrc);
        }
        stageVideoFrame.setAttribute("title", title + " Video");
      }
      activeStageIdx = nextIdx;
    };

    var stopHeroClock = function () {
      if (heroTimer) {
        clearInterval(heroTimer);
        heroTimer = null;
      }
    };

    var startHeroClock = function () {
      stopHeroClock();
      heroTimer = setInterval(function () {
        setHeroSlide(activeHeroIdx + 1);
      }, 3000);
    };

    var stopStageClock = function () {
      if (stageTimer) {
        clearInterval(stageTimer);
        stageTimer = null;
      }
      if (celebStage) celebStage.classList.add("is-paused");
    };

    var startStageClock = function () {
      stopStageClock();
      if (stagePaused) return;
      if (celebStage) celebStage.classList.remove("is-paused");
      stageTimer = setInterval(function () {
        setStageSlide(activeStageIdx + 1);
      }, 12000);
    };

    var heroBar = document.getElementById("heroCarousel");
    if (heroBar) {
      heroBar.addEventListener("mouseenter", stopHeroClock);
      heroBar.addEventListener("mouseleave", startHeroClock);
    }

    if (celebStage) {
      celebStage.addEventListener("mouseenter", stopStageClock);
      celebStage.addEventListener("mouseleave", startStageClock);
    }

    if (heroPrevBtn) heroPrevBtn.addEventListener("click", function () { setHeroSlide(activeHeroIdx - 1); startHeroClock(); });
    if (heroNextBtn) heroNextBtn.addEventListener("click", function () { setHeroSlide(activeHeroIdx + 1); startHeroClock(); });
    heroDots.forEach(function (dot) {
      dot.addEventListener("click", function () {
        var t = parseInt(dot.getAttribute("data-slide"), 10);
        if (!isNaN(t)) { setHeroSlide(t); startHeroClock(); }
      });
    });

    if (stagePrevBtn) stagePrevBtn.addEventListener("click", function () { setStageSlide(activeStageIdx - 1); startStageClock(); });
    if (stageNextBtn) stageNextBtn.addEventListener("click", function () { setStageSlide(activeStageIdx + 1); startStageClock(); });
    stageTabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        var t = parseInt(tab.getAttribute("data-stage"), 10);
        if (!isNaN(t)) { setStageSlide(t); startStageClock(); }
      });
    });

    if (stageToggleBtn) {
      stageToggleBtn.addEventListener("click", function () {
        stagePaused = !stagePaused;
        stageToggleBtn.setAttribute("aria-pressed", stagePaused ? "true" : "false");
        stageToggleBtn.setAttribute("aria-label", stagePaused ? "Resume video switcher" : "Pause video switcher");
        stageToggleBtn.innerHTML = stagePaused ? '<i class="fa-solid fa-play"></i>' : '<i class="fa-solid fa-pause"></i>';
        if (stagePaused) stopStageClock();
        else startStageClock();
      });
    }

    if (heroSection) {
      heroSection.addEventListener("touchstart", function (e) {
        if (e.touches && e.touches.length === 1) touchStartX = e.touches[0].clientX;
      }, { passive: true });
      heroSection.addEventListener("touchend", function (e) {
        if (touchStartX === null || !e.changedTouches || !e.changedTouches.length) return;
        var dx = e.changedTouches[0].clientX - touchStartX;
        touchStartX = null;
        if (Math.abs(dx) > 45) {
          setHeroSlide(activeHeroIdx + (dx < 0 ? 1 : -1));
          startHeroClock();
        }
      }, { passive: true });
    }

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) {
        stopHeroClock();
        stopStageClock();
      } else {
        startHeroClock();
        startStageClock();
      }
    });

    setHeroSlide(0);
    setStageSlide(0);
    startHeroClock();
    startStageClock();
  }

  // 10. Lively Directional Scroll Choreography (Headings from Top, Images & Cards from Sides)
  (function initScrollChoreography() {
    var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion || typeof Element.prototype.animate !== "function" || !("IntersectionObserver" in window)) {
      return;
    }

    var ease = "cubic-bezier(0.22, 1, 0.36, 1)";
    var items = [];

    function enqueue(el, fromX, fromY, scaleFrom, delayMs, durationMs) {
      if (!el) return;
      items.push({
        el: el,
        from: "translate3d(" + fromX + "px, " + fromY + "px, 0) scale(" + (scaleFrom || 1) + ")",
        delay: delayMs || 0,
        duration: durationMs || 720,
        done: false
      });
    }

    function enqueueGroup(selector, getOffset, stepDelayMs, durationMs) {
      var list = document.querySelectorAll(selector);
      for (var i = 0; i < list.length; i++) {
        var o = getOffset(i, list[i]);
        enqueue(list[i], o.x || 0, o.y || 0, o.s || 1, i * (stepDelayMs || 75), durationMs || 700);
      }
    }

    // Section headings drop gracefully from top
    enqueueGroup(".sec-head, .mig-about__top, .mig-reveal__head", function () {
      return { x: 0, y: -22, s: 0.98 };
    }, 0, 650);

    // #highlights — left video viewport glides from left, playlist cards cascade from right
    enqueue(document.querySelector(".mig-stage__main"), -42, 0, 0.98, 40, 760);
    enqueueGroup(".mig-stage__tab", function () { return { x: 40, y: 0, s: 0.98 }; }, 75, 650);

    // #about — copy & metrics flow from left, MIG showcase photo sweeps in from right
    enqueueGroup(".mig-about__lead, .mig-about__body", function () { return { x: -28, y: 0, s: 1 }; }, 90, 680);
    enqueueGroup(".mig-about__metric", function () { return { x: 0, y: 24, s: 0.95 }; }, 85, 620);
    enqueue(document.querySelector(".mig-about__showcase"), 46, 0, 0.96, 120, 820);
    enqueue(document.querySelector(".mig-about__regions"), 0, 22, 0.98, 180, 650);

    // #services — 6 category cards alternate diagonally from left/right, dark form glides from right
    enqueueGroup(".acc-card", function (idx) {
      return { x: idx % 2 === 0 ? -30 : 30, y: 24, s: 0.95 };
    }, 70, 680);
    enqueue(document.querySelector(".drs-form-card"), 44, 0, 0.97, 140, 780);

    // #clients — bifurcated logo shelves enter alternating left/right
    enqueue(document.querySelector(".mig-sectors__tabs"), 0, 18, 0.98, 40, 560);
    enqueueGroup(".mig-sector-shelf", function (idx) {
      return { x: idx % 2 === 0 ? -38 : 38, y: 18, s: 0.98 };
    }, 80, 720);

    // #spotlight — left editorial & CTAs glide from left, showreel video sweeps from right
    enqueueGroup("#spotlight .drs-wr__eyebrow, #spotlight h2, #spotlight .drs-wr__lead, #spotlight .drs-wr__pills, #spotlight .drs-wr__actions", function () {
      return { x: -34, y: 0, s: 1 };
    }, 75, 680);
    enqueue(document.querySelector(".drs-wr__video"), 48, 0, 0.95, 140, 820);

    // #testimonials — 3-card slider stage glides up crisply (track JS stays free to slide!)
    enqueue(document.querySelector(".drs-ps__wrap"), 0, 32, 0.97, 80, 720);
    enqueue(document.querySelector(".drs-ps__controls"), 0, 18, 1, 180, 560);

    // #transformationSlider — before/after reveal rises and settles cleanly
    enqueue(document.querySelector(".mig-reveal__stage"), 0, 36, 0.96, 100, 780);

    // #faq — left sticky intro from left, FAQ items cascade from right
    enqueue(document.querySelector(".h3f__intro"), -36, 0, 0.98, 60, 720);
    enqueueGroup(".h3f details", function () { return { x: 34, y: 0, s: 0.98 }; }, 70, 640);

    // #contact footer — 4 columns rise in sequence
    enqueueGroup(".mig-footer__col", function () { return { x: 0, y: 26, s: 0.98 }; }, 85, 640);

    // Subpage components (About Us, 6 Services, Our Works, Contact Us)
    enqueue(document.querySelector(".mig-subsplit__photo"), 44, 0, 0.96, 80, 760);
    enqueue(document.querySelector(".mig-subsplit__copy"), -36, 0, 0.98, 40, 700);
    enqueueGroup(".mig-subcard", function (idx) { return { x: idx % 3 === 0 ? -24 : (idx % 3 === 2 ? 24 : 0), y: 24, s: 0.96 }; }, 65, 640);
    enqueueGroup(".mig-scope-item", function () { return { x: 0, y: 18, s: 0.97 }; }, 35, 520);
    enqueueGroup(".mig-gallery-item", function (idx) { return { x: idx % 2 === 0 ? -22 : 22, y: 20, s: 0.96 }; }, 65, 640);
    enqueueGroup(".mig-vid-card", function (idx) { return { x: idx % 2 === 0 ? -24 : 24, y: 22, s: 0.96 }; }, 85, 680);
    enqueueGroup(".mig-contact-card", function () { return { x: -28, y: 0, s: 0.98 }; }, 75, 640);

    function playItem(item) {
      if (item.done) return;
      item.done = true;
      var anim = item.el.animate(
        [
          { opacity: 0, transform: item.from },
          { opacity: 1, transform: "translate3d(0, 0, 0) scale(1)" }
        ],
        {
          duration: item.duration,
          delay: item.delay,
          easing: ease,
          fill: "both"
        }
      );
      anim.onfinish = function () {
        item.el.style.opacity = "";
        try { anim.cancel(); } catch (e) {}
      };
    }

    var map = new WeakMap();
    var vh = window.innerHeight || document.documentElement.clientHeight;
    var pending = [];

    items.forEach(function (item) {
      var rect = item.el.getBoundingClientRect();
      // Elements already in or scrolled past initial viewport animate/settle immediately
      if (rect.top <= vh * 0.94 && rect.bottom >= 0) {
        item.el.style.opacity = "0";
        requestAnimationFrame(function () { playItem(item); });
      } else if (rect.bottom < 0) {
        item.done = true;
      } else {
        item.el.style.opacity = "0";
        map.set(item.el, item);
        pending.push(item);
      }
    });

    if (!pending.length) return;

    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var item = map.get(entry.target);
        if (item) playItem(item);
        obs.unobserve(entry.target);
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -3% 0px" });

    pending.forEach(function (item) { obs.observe(item.el); });

    // Safety sweep if fast-scrolling past targets (e.g. jump links)
    var sweepTimer = null;
    window.addEventListener("scroll", function () {
      if (sweepTimer) return;
      sweepTimer = setTimeout(function () {
        sweepTimer = null;
        var curH = window.innerHeight || document.documentElement.clientHeight;
        pending.forEach(function (item) {
          if (item.done) return;
          var r = item.el.getBoundingClientRect();
          if (r.top <= curH * 0.98) {
            playItem(item);
            obs.unobserve(item.el);
          }
        });
      }, 140);
    }, { passive: true });
    // 12. Portfolio Gallery Filter Tabs (our-works.html)
  (function initWorksTabs() {
    var worksGrid = document.querySelector("[data-mig-works-grid]");
    var tabs = document.querySelectorAll("[data-works-filter]");
    if (!worksGrid || !tabs.length) return;
    var items = Array.prototype.slice.call(worksGrid.querySelectorAll(".mig-gallery-item"));
    tabs.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var filter = btn.getAttribute("data-works-filter") || "all";
        tabs.forEach(function (t) {
          var on = t === btn;
          t.classList.toggle("is-active", on);
          t.setAttribute("aria-selected", on ? "true" : "false");
        });
        items.forEach(function (item, idx) {
          var match = filter === "all" || item.getAttribute("data-cat") === filter;
          item.classList.toggle("is-hidden", !match);
          if (match) {
            item.style.opacity = "";
            if (typeof item.animate === "function") {
              var wa = item.animate(
                [{ opacity: 0, transform: "translate3d(0,16px,0) scale(0.97)" }, { opacity: 1, transform: "translate3d(0,0,0) scale(1)" }],
                { duration: 340, delay: (idx % 6) * 40, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "both" }
              );
              wa.onfinish = function () { try { wa.cancel(); } catch (e) {} };
            }
          }
        });
      });
    });
  })();
})();

  // 11. Client Sectors & Venues Logo Shelves + Filter Tabs (.mig-sector-shelves)
  (function initClientSectorTabs() {
    var grid = document.querySelector("[data-mig-sectors-grid]");
    var tabs = document.querySelectorAll("[data-sector-filter]");
    if (!grid || !tabs.length) return;
    var shelves = Array.prototype.slice.call(grid.querySelectorAll(".mig-sector-shelf"));

    // Clone each single logo group once for seamless infinite scrolling
    shelves.forEach(function (shelf) {
      var track = shelf.querySelector(".mig-sector-shelf__track");
      var orig = shelf.querySelector(".mig-sector-shelf__group");
      if (track && orig) {
        var dup = orig.cloneNode(true);
        dup.setAttribute("aria-hidden", "true");
        dup.querySelectorAll("img").forEach(function (img) { img.setAttribute("alt", ""); });
        track.appendChild(dup);
      }
    });

    tabs.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var filter = btn.getAttribute("data-sector-filter") || "all";
        tabs.forEach(function (t) {
          var on = t === btn;
          t.classList.toggle("is-active", on);
          t.setAttribute("aria-selected", on ? "true" : "false");
        });

        shelves.forEach(function (shelf) {
          var isAll = filter === "all";
          var match = isAll || shelf.getAttribute("data-sector") === filter;
          shelf.classList.toggle("is-hidden", !match);
          shelf.classList.toggle("is-expanded", !isAll && match);
          if (match) {
            shelf.style.opacity = "";
            if (typeof shelf.animate === "function") {
              var flAnim = shelf.animate(
                [
                  { opacity: 0, transform: "translate3d(0, 14px, 0) scale(0.985)" },
                  { opacity: 1, transform: "translate3d(0, 0, 0) scale(1)" }
                ],
                { duration: 340, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "both" }
              );
              flAnim.onfinish = function () {
                try { flAnim.cancel(); } catch (e) {}
              };
            }
          }
        });
      });
    });
    // 12. Portfolio Gallery Filter Tabs (our-works.html)
  (function initWorksTabs() {
    var worksGrid = document.querySelector("[data-mig-works-grid]");
    var tabs = document.querySelectorAll("[data-works-filter]");
    if (!worksGrid || !tabs.length) return;
    var items = Array.prototype.slice.call(worksGrid.querySelectorAll(".mig-gallery-item"));
    tabs.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var filter = btn.getAttribute("data-works-filter") || "all";
        tabs.forEach(function (t) {
          var on = t === btn;
          t.classList.toggle("is-active", on);
          t.setAttribute("aria-selected", on ? "true" : "false");
        });
        items.forEach(function (item, idx) {
          var match = filter === "all" || item.getAttribute("data-cat") === filter;
          item.classList.toggle("is-hidden", !match);
          if (match) {
            item.style.opacity = "";
            if (typeof item.animate === "function") {
              var wa = item.animate(
                [{ opacity: 0, transform: "translate3d(0,16px,0) scale(0.97)" }, { opacity: 1, transform: "translate3d(0,0,0) scale(1)" }],
                { duration: 340, delay: (idx % 6) * 40, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "both" }
              );
              wa.onfinish = function () { try { wa.cancel(); } catch (e) {} };
            }
          }
        });
      });
    });
  })();
})();
  // 12. Portfolio Gallery Filter Tabs (our-works.html)
  (function initWorksTabs() {
    var worksGrid = document.querySelector("[data-mig-works-grid]");
    var tabs = document.querySelectorAll("[data-works-filter]");
    if (!worksGrid || !tabs.length) return;
    var items = Array.prototype.slice.call(worksGrid.querySelectorAll(".mig-gallery-item"));
    tabs.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var filter = btn.getAttribute("data-works-filter") || "all";
        tabs.forEach(function (t) {
          var on = t === btn;
          t.classList.toggle("is-active", on);
          t.setAttribute("aria-selected", on ? "true" : "false");
        });
        items.forEach(function (item, idx) {
          var match = filter === "all" || item.getAttribute("data-cat") === filter;
          item.classList.toggle("is-hidden", !match);
          if (match) {
            item.style.opacity = "";
            if (typeof item.animate === "function") {
              var wa = item.animate(
                [{ opacity: 0, transform: "translate3d(0,16px,0) scale(0.97)" }, { opacity: 1, transform: "translate3d(0,0,0) scale(1)" }],
                { duration: 340, delay: (idx % 6) * 40, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "both" }
              );
              wa.onfinish = function () { try { wa.cancel(); } catch (e) {} };
            }
          }
        });
      });
    });
  })();
})();

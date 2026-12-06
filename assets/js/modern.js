/* Ambika Associates — interactions (vanilla JS, no dependencies) */
(function () {
  "use strict";

  var doc = document;
  var body = doc.body;

  /* ---- Growth counters (every 30 days from base date) ----
   * With data-step: base + step per period. Without: compound 7% per period.
   * Each [data-base] + [data-start] span gets its data-count updated to
   * base × 1.07^(full 30-day periods elapsed since data-start).
   * Runs once at page load before the IntersectionObserver animates it.
   */
  (function applyGrowth() {
    var MS_PER_PERIOD = 30 * 24 * 60 * 60 * 1000; // 30 days in ms
    var RATE = 1.07;
    doc.querySelectorAll("[data-base][data-start]").forEach(function (el) {
      var base   = parseFloat(el.dataset.base);
      var start  = new Date(el.dataset.start).getTime();
      var now    = Date.now();
      var periods = Math.floor((now - start) / MS_PER_PERIOD);
      if (periods < 0) periods = 0;
      var step   = parseFloat(el.dataset.step);
      var current = isNaN(step)
        ? Math.round(base * Math.pow(RATE, periods))   // compound 7%
        : Math.round(base + step * periods);           // fixed +step per period
      el.dataset.count = current;            // counter animation reads this
      el.textContent   = "0";               // reset display before animation
    });
  })();

  /* ---- Header shadow on scroll ---- */
  var header = doc.querySelector(".site-header");
  var toTop = doc.querySelector(".to-top");
  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    if (header) header.classList.toggle("scrolled", y > 8);
    if (toTop) toTop.classList.toggle("show", y > 500);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---- Mobile nav toggle ---- */
  var toggle = doc.querySelector(".nav-toggle");
  var nav = doc.querySelector(".nav");

  function closeNav() { body.classList.remove("nav-open"); }
  function openNav()  { body.classList.add("nav-open"); }

  if (toggle) {
    toggle.addEventListener("click", function () {
      body.classList.toggle("nav-open");
    });
  }

  /* Tap on backdrop (body::before overlay) closes the menu */
  doc.addEventListener("click", function (e) {
    if (!body.classList.contains("nav-open")) return;
    if (!nav) return;
    var inNav    = nav.contains(e.target);
    var inToggle = toggle && toggle.contains(e.target);
    if (!inNav && !inToggle) closeNav();
  });
  /* dropdown expand on mobile + close menu on link click */
  if (nav) {
    nav.addEventListener("click", function (e) {
      var trigger = e.target.closest(".has-dropdown > a");
      var isMobile = window.matchMedia("(max-width: 980px)").matches;
      if (trigger && isMobile && trigger.getAttribute("href") === "#") {
        e.preventDefault();
        trigger.parentElement.classList.toggle("open");
        return;
      }
      var link = e.target.closest('a[href^="#"]');
      if (link && link.getAttribute("href") !== "#") {
        body.classList.remove("nav-open");
      }
    });
  }

  /* ---- Active nav link via scroll spy ---- */
  var sections = Array.prototype.slice.call(doc.querySelectorAll("main section[id]"));
  var navLinks = Array.prototype.slice.call(doc.querySelectorAll('.nav a[href^="#"]'));
  if (sections.length && "IntersectionObserver" in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          var id = en.target.getAttribute("id");
          navLinks.forEach(function (a) {
            a.parentElement.classList.toggle(
              "current",
              a.getAttribute("href") === "#" + id
            );
          });
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach(function (s) { spy.observe(s); });
  }

  /* ---- Reveal on scroll ---- */
  var reveals = Array.prototype.slice.call(doc.querySelectorAll(".reveal"));
  if ("IntersectionObserver" in window) {
    var ro = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.style.transitionDelay = (en.target.dataset.delay || "0") + "ms";
          en.target.classList.add("in");
          obs.unobserve(en.target);
        }
      });
    }, { threshold: 0.12 });
    reveals.forEach(function (el) { ro.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---- Animated counters ---- */
  function animateCount(el) {
    var target = parseFloat(el.dataset.count);
    var suffix = el.dataset.suffix || "";
    var dur = 1600, start = null;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      var val = Math.floor(eased * target);
      el.firstChild.nodeValue = val.toLocaleString("en-IN");
      if (p < 1) requestAnimationFrame(step);
      else el.firstChild.nodeValue = target.toLocaleString("en-IN");
    }
    requestAnimationFrame(step);
  }
  var counters = Array.prototype.slice.call(doc.querySelectorAll("[data-count]"));
  if (counters.length && "IntersectionObserver" in window) {
    var co = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { animateCount(en.target); obs.unobserve(en.target); }
      });
    }, { threshold: 0.5 });
    counters.forEach(function (c) { co.observe(c); });
  } else {
    counters.forEach(animateCount);
  }

  /* ---- Lightbox gallery ---- */
  var items = Array.prototype.slice.call(doc.querySelectorAll(".gallery-item"));
  var lb = doc.querySelector(".lightbox");
  if (items.length && lb) {
    var lbImg = lb.querySelector("img");
    var urls = items.map(function (it) { return it.dataset.full || it.querySelector("img").src; });
    var current = 0;
    function show(i) {
      current = (i + urls.length) % urls.length;
      lbImg.src = urls[current];
    }
    function open(i) { show(i); lb.classList.add("open"); body.style.overflow = "hidden"; }
    function close() { lb.classList.remove("open"); body.style.overflow = ""; }
    items.forEach(function (it, i) {
      it.addEventListener("click", function () { open(i); });
    });
    lb.querySelector(".lb-close").addEventListener("click", close);
    lb.querySelector(".lb-next").addEventListener("click", function () { show(current + 1); });
    lb.querySelector(".lb-prev").addEventListener("click", function () { show(current - 1); });
    lb.addEventListener("click", function (e) { if (e.target === lb) close(); });
    doc.addEventListener("keydown", function (e) {
      if (!lb.classList.contains("open")) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") show(current + 1);
      if (e.key === "ArrowLeft") show(current - 1);
    });
  }

  /* ---- Back to top ---- */
  if (toTop) {
    toTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ---- Awards carousel (auto-rotating, one by one) ---- */
  (function () {
    var root = doc.querySelector("[data-awards]");
    if (!root) return;
    var track = root.querySelector(".awards-track");
    var slides = Array.prototype.slice.call(root.querySelectorAll(".award-card"));
    if (!track || slides.length < 2) return;

    var dotsWrap = root.querySelector(".awards-dots");
    var prev = root.querySelector(".awards-prev");
    var next = root.querySelector(".awards-next");
    var index = 0, timer = null;
    var DELAY = 4200;
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    var dots = slides.map(function (_, i) {
      var b = doc.createElement("button");
      b.type = "button";
      b.className = "awards-dot";
      b.setAttribute("aria-label", "Show award " + (i + 1) + " of " + slides.length);
      b.addEventListener("click", function () { go(i); restart(); });
      dotsWrap.appendChild(b);
      return b;
    });

    function go(n) {
      index = (n + slides.length) % slides.length;
      track.style.transform = "translateX(" + (-index * 100) + "%)";
      dots.forEach(function (d, i) { d.classList.toggle("is-active", i === index); });
      slides.forEach(function (s, i) { s.setAttribute("aria-hidden", i === index ? "false" : "true"); });
    }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }
    function start() { if (reduce) return; stop(); timer = setInterval(function () { go(index + 1); }, DELAY); }
    function restart() { start(); }

    if (prev) prev.addEventListener("click", function () { go(index - 1); restart(); });
    if (next) next.addEventListener("click", function () { go(index + 1); restart(); });
    root.addEventListener("mouseenter", stop);
    root.addEventListener("mouseleave", start);

    var x0 = null;
    root.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    root.addEventListener("touchend", function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 40) { go(dx < 0 ? index + 1 : index - 1); restart(); }
      x0 = null;
    });

    go(0);
    start();
  })();

  /* ---- Celebration confetti on the Featured Recognition card ---- */
  (function () {
    var card = doc.querySelector(".hero-award");
    if (!card) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    var canvas = doc.createElement("canvas");
    canvas.className = "confetti-canvas";
    doc.body.appendChild(canvas);
    var ctx = canvas.getContext("2d");
    var W, H, dpr;
    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = canvas.width = window.innerWidth * dpr;
      H = canvas.height = window.innerHeight * dpr;
    }
    resize();
    window.addEventListener("resize", resize, { passive: true });

    var colors = ["#d946ef", "#7c3aed", "#f0abfc", "#9333ea", "#ffd166", "#ffffff", "#c026d3"];
    var parts = [], running = false;

    function burst() {
      var r = card.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return; // off-screen
      var cx = (r.left + r.width / 2) * dpr;
      var cy = (r.top + r.height * 0.32) * dpr;
      var n = window.innerWidth < 640 ? 60 : 100;
      for (var i = 0; i < n; i++) {
        var a = Math.random() * Math.PI * 2;
        var sp = (4 + Math.random() * 9) * dpr;
        parts.push({
          x: cx, y: cy,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp - 6 * dpr,
          g: 0.18 * dpr,
          size: (5 + Math.random() * 7) * dpr,
          color: colors[(Math.random() * colors.length) | 0],
          rot: Math.random() * Math.PI,
          vr: (Math.random() - 0.5) * 0.32,
          life: 1,
          decay: 0.008 + Math.random() * 0.006,
          shape: Math.random() < 0.5 ? "rect" : "circle"
        });
      }
      if (!running) { running = true; requestAnimationFrame(loop); }
    }

    function loop() {
      ctx.clearRect(0, 0, W, H);
      for (var i = parts.length - 1; i >= 0; i--) {
        var p = parts[i];
        p.vy += p.g; p.x += p.vx; p.y += p.vy; p.vx *= 0.99;
        p.rot += p.vr; p.life -= p.decay;
        if (p.life <= 0 || p.y > H + 40) { parts.splice(i, 1); continue; }
        ctx.save();
        ctx.globalAlpha = Math.max(p.life, 0);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        if (p.shape === "rect") ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
        else { ctx.beginPath(); ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2); ctx.fill(); }
        ctx.restore();
      }
      if (parts.length) requestAnimationFrame(loop);
      else { running = false; ctx.clearRect(0, 0, W, H); }
    }

    // First celebratory blast when the card comes into view
    var fired = false;
    function fireOnce() { if (fired) return; fired = true; setTimeout(burst, 450); }
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) fireOnce(); });
      }, { threshold: 0.4 });
      io.observe(card);
    } else {
      fireOnce();
    }

    // Re-celebrate on hover (throttled) — playful, doesn't block the links
    var last = 0;
    card.addEventListener("mouseenter", function () {
      var now = Date.now();
      if (now - last > 2500) { last = now; burst(); }
    });
  })();

  /* ---- Footer year ---- */
  var yr = doc.getElementById("year");
  if (yr) yr.textContent = new Date().getFullYear();
})();

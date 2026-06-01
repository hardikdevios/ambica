/* Ambika Associates — interactions (vanilla JS, no dependencies) */
(function () {
  "use strict";

  var doc = document;
  var body = doc.body;

  /* ---- Compound growth counters (7% every 30 days from base date) ----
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
      var current = Math.round(base * Math.pow(RATE, periods));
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

  /* ---- Footer year ---- */
  var yr = doc.getElementById("year");
  if (yr) yr.textContent = new Date().getFullYear();
})();

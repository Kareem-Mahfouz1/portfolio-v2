/* Kareem Mahfouz - portfolio interactions
   GSAP handles scroll pinning, parallax and magnetic physics.
   Everything degrades to visible, readable content without it. */

(() => {
  "use strict";

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = window.matchMedia("(pointer: fine)").matches;
  const body = document.body;
  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;
  const motion = !!gsap && !!ScrollTrigger && !reduce;

  /* ---------- year ---------- */
  const year = document.querySelector("[data-year]");
  if (year) year.textContent = String(new Date().getFullYear());

  /* ---------- mobile menu ---------- */
  const nav = document.querySelector("[data-nav]");
  const toggle = document.querySelector("[data-menu-toggle]");
  const menu = document.querySelector("[data-menu]");

  if (toggle && menu) {
    const links = [...menu.querySelectorAll("a")];
    let open = false;

    const setMenu = (next) => {
      open = next;
      body.classList.toggle("menu-open", next);
      toggle.setAttribute("aria-expanded", String(next));
      toggle.setAttribute("aria-label", next ? "Close menu" : "Open menu");
      menu.setAttribute("aria-hidden", String(!next));
      if (next) {
        nav?.classList.remove("is-hidden");
        window.setTimeout(() => links[0]?.focus(), 250);
      } else {
        toggle.focus({ preventScroll: true });
      }
    };

    toggle.addEventListener("click", () => setMenu(!open));
    links.forEach((link) => link.addEventListener("click", () => setMenu(false)));
    window.addEventListener("resize", () => {
      if (open && window.innerWidth > 980) setMenu(false);
    });

    document.addEventListener("keydown", (event) => {
      if (!open) return;
      if (event.key === "Escape") {
        setMenu(false);
        return;
      }
      if (event.key !== "Tab") return;
      const first = links[0];
      const last = links[links.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });
  }

  /* ---------- reveal on scroll ---------- */
  const reveals = [...document.querySelectorAll(".reveal")];
  if (reduce || !("IntersectionObserver" in window)) {
    reveals.forEach((el) => el.classList.add("in"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("in");
          revealObserver.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    );
    reveals.forEach((el) => revealObserver.observe(el));
  }

  /* ---------- stat counters ---------- */
  const counters = [...document.querySelectorAll("[data-count]")];
  const paintCounters = (el, value) => {
    const decimals = Number(el.dataset.decimals || 0);
    el.textContent = value.toFixed(decimals);
  };

  if (counters.length) {
    if (reduce || !("IntersectionObserver" in window)) {
      counters.forEach((el) => paintCounters(el, Number(el.dataset.count)));
    } else {
      const countObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const el = entry.target;
            countObserver.unobserve(el);
            const target = Number(el.dataset.count);
            const duration = 1500;
            const start = performance.now();
            const tick = (now) => {
              const progress = Math.min(1, (now - start) / duration);
              const eased = 1 - Math.pow(1 - progress, 3);
              paintCounters(el, target * eased);
              if (progress < 1) requestAnimationFrame(tick);
              else paintCounters(el, target);
            };
            requestAnimationFrame(tick);
          });
        },
        { threshold: 0.5 }
      );
      counters.forEach((el) => countObserver.observe(el));
    }
  }

  /* ---------- nav scrolled state ---------- */
  const hero = document.querySelector(".hero");
  if (nav && hero && "IntersectionObserver" in window) {
    const navObserver = new IntersectionObserver(
      ([entry]) => nav.classList.toggle("is-scrolled", !entry.isIntersecting),
      { threshold: 0.02 }
    );
    navObserver.observe(hero);
  }

  /* ---------- spotlight cards ---------- */
  document.querySelectorAll(".spot").forEach((el) => {
    el.addEventListener("pointermove", (event) => {
      const rect = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${event.clientX - rect.left}px`);
      el.style.setProperty("--my", `${event.clientY - rect.top}px`);
    });
  });

  /* ---------- scroll text scramble ---------- */
  document.querySelectorAll("[data-scramble]").forEach((el) => {
    const final = el.dataset.scramble || el.textContent;
    if (reduce) return;
    const glyphs = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%&";
    let timer = null;
    const start = () => {
      window.clearInterval(timer);
      let frame = 0;
      timer = window.setInterval(() => {
        const settled = Math.floor(frame / 2);
        let out = "";
        for (let i = 0; i < final.length; i += 1) {
          out += i < settled ? final[i] : glyphs[Math.floor(Math.random() * glyphs.length)];
        }
        el.textContent = out;
        frame += 1;
        if (settled >= final.length) {
          window.clearInterval(timer);
          el.textContent = final;
        }
      }, 28);
    };
    el.addEventListener("mouseenter", start);
    el.addEventListener("focus", start);
  });

  /* ---------- GSAP ---------- */
  if (!motion) return;

  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });

  /* progress bar */
  const progress = document.querySelector("[data-progress]");
  if (progress) {
    ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: (self) => {
        progress.style.transform = `scaleX(${self.progress})`;
      },
    });
  }

  /* hide nav on the way down, reveal on the way up */
  if (nav) {
    ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: (self) => {
        if (body.classList.contains("menu-open")) return;
        const y = self.scroll();
        nav.classList.toggle("is-hidden", self.direction === 1 && y > 520);
      },
    });
  }

  /* parallax media */
  document.querySelectorAll("[data-parallax]").forEach((img) => {
    const wrap = img.closest("[data-parallax-wrap]") || img;
    gsap.fromTo(
      img,
      { yPercent: -4 },
      {
        yPercent: 4,
        ease: "none",
        scrollTrigger: {
          trigger: wrap,
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      }
    );
  });

  /* magnetic buttons */
  if (fine) {
    document.querySelectorAll(".magnetic").forEach((wrap) => {
      const el = wrap.querySelector(".btn");
      if (!el) return;
      const xTo = gsap.quickTo(el, "x", { duration: 0.5, ease: "power3" });
      const yTo = gsap.quickTo(el, "y", { duration: 0.5, ease: "power3" });
      wrap.addEventListener("pointermove", (event) => {
        const rect = wrap.getBoundingClientRect();
        xTo((event.clientX - rect.left - rect.width / 2) * 0.16);
        yTo((event.clientY - rect.top - rect.height / 2) * 0.22);
      });
      wrap.addEventListener("pointerleave", () => {
        xTo(0);
        yTo(0);
      });
    });
  }

  /* cursor light */
  const glow = document.querySelector(".cursor-glow");
  if (glow && fine) {
    const xTo = gsap.quickTo(glow, "x", { duration: 0.7, ease: "power3" });
    const yTo = gsap.quickTo(glow, "y", { duration: 0.7, ease: "power3" });
    window.addEventListener(
      "pointermove",
      (event) => {
        glow.classList.add("on");
        xTo(event.clientX);
        yTo(event.clientY);
      },
      { passive: true }
    );
  }

  /* horizontal project pan */
  const pan = document.querySelector("[data-pan]");
  const track = document.querySelector("[data-track]");
  if (pan && track) {
    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px)", () => {
      pan.classList.add("pan-pinned");
      const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);
      if (distance() < 10) {
        pan.classList.remove("pan-pinned");
        return undefined;
      }
      const tween = gsap.to(track, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: {
          trigger: pan,
          start: "top top",
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 0.8,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });
      return () => {
        tween.scrollTrigger?.kill();
        tween.kill();
        gsap.set(track, { clearProps: "transform" });
        pan.classList.remove("pan-pinned");
      };
    });
  }

  /* recalc after fonts and images settle */
  const refresh = () => ScrollTrigger.refresh();
  if (document.fonts?.ready) document.fonts.ready.then(refresh);
  window.addEventListener("load", refresh, { once: true });
})();

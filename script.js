const menuButton = document.querySelector(".menu-toggle");
const nav = document.querySelector(".nav");

if (menuButton && nav) {
  menuButton.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("open");
    menuButton.setAttribute("aria-expanded", String(isOpen));
  });

  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      nav.classList.remove("open");
      menuButton.setAttribute("aria-expanded", "false");
    });
  });
}

// Add a subtle reveal as sections enter the viewport.
const revealItems = document.querySelectorAll(
  ".intro-grid, .project-card, .next-builds, .stack-card, .journey-item, .contact-card"
);

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        currentObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  revealItems.forEach((item) => {
    item.classList.add("reveal");
    observer.observe(item);
  });
}


// Version 4 interaction layer: scroll HUD, active navigation and small easter egg.
(() => {
  const progress = document.querySelector(".v4-scroll-progress span");
  const topButton = document.querySelector(".v4-top-button");
  const updateScrollUI = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? window.scrollY / max : 0;
    if (progress) progress.style.width = `${Math.min(100, ratio * 100)}%`;
    if (topButton) topButton.classList.toggle("visible", window.scrollY > 480);
  };
  window.addEventListener("scroll", updateScrollUI, { passive: true });
  updateScrollUI();
  topButton?.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

  const navLinks = [...document.querySelectorAll('.nav a[href^="#"]')];
  const sections = navLinks.map(a => document.querySelector(a.getAttribute("href"))).filter(Boolean);
  if ("IntersectionObserver" in window && sections.length) {
    const activeObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        navLinks.forEach(link => link.classList.toggle("active-nav", link.getAttribute("href") === `#${entry.target.id}`));
      });
    }, { rootMargin: "-30% 0px -60% 0px" });
    sections.forEach(section => activeObserver.observe(section));
  }

})();

// Web Runner effects: background web, custom cursor, click bursts, tilt and magnetic hover.
(() => {
  const root = document.documentElement;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  let stored = null;
  try { stored = localStorage.getItem("fx"); } catch (e) {}
  let on = stored ? stored === "on" : !reduced;

  const make = (tag, cls) => {
    const el = document.createElement(tag);
    el.className = cls || "";
    el.setAttribute("aria-hidden", "true");
    document.body.appendChild(el);
    return el;
  };
  const bg = make("canvas"); bg.id = "web-bg";
  const fx = make("canvas"); fx.id = "fx";
  const dot = make("div", "cur"), ring = make("div", "cur-ring");
  const b = bg.getContext("2d"), f = fx.getContext("2d");
  let w, h, points = [], bursts = [];
  const mouse = { x: -999, y: -999 }, lag = { x: -999, y: -999 };

  const resize = () => {
    const d = Math.min(devicePixelRatio || 1, 2);
    w = innerWidth; h = innerHeight;
    for (const c of [bg, fx]) { c.width = w * d; c.height = h * d; c.getContext("2d").setTransform(d, 0, 0, d, 0, 0); }
    points = Array.from({ length: Math.min(70, Math.floor(w * h / 20000)) }, () => ({
      x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - .5) * .25, vy: (Math.random() - .5) * .25 }));
  };
  addEventListener("resize", resize); resize();

  const line = (ctx, x1, y1, x2, y2, colour) => {
    ctx.strokeStyle = colour; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  };

  const frame = () => {
    b.clearRect(0, 0, w, h); f.clearRect(0, 0, w, h);
    if (on) {
      points.forEach((p, i) => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;
        for (let j = i + 1; j < points.length; j++) {
          const q = points[j], d = Math.hypot(p.x - q.x, p.y - q.y);
          if (d < 130) line(b, p.x, p.y, q.x, q.y, `rgba(160,200,255,${.16 * (1 - d / 130)})`);
        }
        const m = Math.hypot(p.x - mouse.x, p.y - mouse.y);
        if (m < 190) line(b, p.x, p.y, mouse.x, mouse.y, `rgba(34,199,255,${.55 * (1 - m / 190)})`);
      });
      lag.x += (mouse.x - lag.x) * .18; lag.y += (mouse.y - lag.y) * .18;
      ring.style.transform = dot.style.transform = "";
      ring.style.translate = `${lag.x}px ${lag.y}px`; dot.style.translate = `${mouse.x}px ${mouse.y}px`;
      bursts = bursts.filter(s => s.t < 1);
      bursts.forEach(s => {
        s.t += .025;
        const r = 90 * (1 - Math.pow(1 - s.t, 3)), a = 1 - s.t, colour = `rgba(255,255,255,${a})`;
        const at = (k, k2) => [s.x + Math.cos(k * Math.PI / 4) * r * k2, s.y + Math.sin(k * Math.PI / 4) * r * k2];
        f.lineWidth = 1.5;
        for (let k = 0; k < 8; k++) {
          line(f, s.x, s.y, ...at(k, 1), colour);
          for (const step of [.35, .65, .9]) {
            f.beginPath(); f.moveTo(...at(k, step)); f.quadraticCurveTo(...at(k + .5, step * .72), ...at(k + 1, step)); f.stroke();
          }
        }
        line(f, s.fromX, h, s.x, s.y, `rgba(34,199,255,${a * .8})`); // web line shot from below
      });
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);

  addEventListener("pointermove", e => {
    if (e.pointerType === "touch") return;
    mouse.x = e.clientX; mouse.y = e.clientY;
    if (on && fine) root.classList.add("has-cursor");
    ring.classList.toggle("hot", !!e.target.closest("a,button,.project-card,.stack-card,.roadmap-card,.flow-node,.art-node"));
  });
  document.addEventListener("mouseleave", () => { mouse.x = mouse.y = lag.x = lag.y = -999; });

  const words = ["ZIP!", "SNAP!", "WHOOSH!", "BAM!"];
  let n = 0;
  addEventListener("pointerdown", e => {
    if (!on || e.target.closest(".fx-toggle")) return;
    bursts.push({ x: e.clientX, y: e.clientY, t: 0, fromX: e.clientX < w / 2 ? 0 : w });
    const pow = make("span", "pow");
    pow.textContent = words[n++ % words.length];
    pow.style.left = Math.min(e.clientX + 16, w - 110) + "px";
    pow.style.top = e.clientY - 40 + "px";
    setTimeout(() => pow.remove(), 750);
  });

  document.querySelectorAll(".project-card,.stack-card,.detail-panel,.roadmap-card,.key-grid>div,.journey-item").forEach(card => {
    card.addEventListener("pointermove", e => {
      if (!on || !fine) return;
      const r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      card.style.setProperty("--px", x * 100 + "%"); card.style.setProperty("--py", y * 100 + "%");
      card.style.setProperty("--ry", (x - .5) * 6 + "deg"); card.style.setProperty("--rx", (.5 - y) * 6 + "deg");
    });
    card.addEventListener("pointerleave", () => { card.style.setProperty("--rx", "0deg"); card.style.setProperty("--ry", "0deg"); });
  });

  document.querySelectorAll(".button").forEach(btn => {
    btn.addEventListener("pointermove", e => {
      if (!on || !fine) return;
      const r = btn.getBoundingClientRect();
      btn.style.setProperty("--mx", (e.clientX - r.left - r.width / 2) * .12 + "px");
      btn.style.setProperty("--my", (e.clientY - r.top - r.height / 2) * .2 + "px");
    });
    btn.addEventListener("pointerleave", () => { btn.style.removeProperty("--mx"); btn.style.removeProperty("--my"); });
  });

  const hang = document.querySelector(".hang");
  if (hang) addEventListener("scroll", () => {
    const max = root.scrollHeight - innerHeight;
    hang.style.setProperty("--drop", 70 + (max > 0 ? scrollY / max : 0) * (innerHeight - 200) + "px");
  }, { passive: true });

  const toggle = make("button", "fx-toggle");
  toggle.removeAttribute("aria-hidden"); toggle.type = "button";
  const apply = () => {
    root.classList.toggle("no-fx", !on);
    if (!on) root.classList.remove("has-cursor");
    toggle.textContent = on ? "EFFECTS: ON" : "EFFECTS: OFF";
    toggle.setAttribute("aria-pressed", String(on));
    toggle.setAttribute("aria-label", "Visual effects");
  };
  toggle.addEventListener("click", () => { on = !on; try { localStorage.setItem("fx", on ? "on" : "off"); } catch (e) {} apply(); });
  apply();
})();

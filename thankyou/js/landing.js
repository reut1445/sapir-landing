/*
 * Sapir Landing - interactions and motion.
 * Depends on GSAP, ScrollTrigger and Lenis (enqueued separately).
 */
/* In the Elementor editor, widgets are re-rendered while editing, so show every reveal block at once. */
if (new URLSearchParams(location.search).has("elementor-preview")) {
  const showAll = () => document.querySelectorAll(".rv:not(.in)").forEach((el) => el.classList.add("in"));
  showAll();
  setInterval(showAll, 800);
}
/* Hero title: the editor keeps plain words; split them into animated lines and draw the "12" calendar. */
if (!new URLSearchParams(location.search).has("elementor-preview")) {
  document.querySelectorAll(".hero h1").forEach((h) => {
    if (h.querySelector(".ln")) return;
    let i = 0;
    h.innerHTML = h.innerHTML
      .split(/<br\s*\/?>/i)
      .map((line, li) => {
        const tmp = document.createElement("div");
        tmp.innerHTML = line;
        const words = [];
        tmp.childNodes.forEach((n) => {
          if (n.nodeType === 3) n.textContent.split(/\s+/).filter(Boolean).forEach((w) => words.push([w, ""]));
          else words.push([n.textContent.trim(), n.className || ""]);
        });
        const html = words.map(([w, c]) =>
          w === "12"
            ? '<span aria-label="12" class="n12c"><span class="cal"><i></i><i></i><b>12</b></span></span>'
            : `<span class="w ${c}" style="animation-delay:${(0.45 + 0.08 * i++ + (li ? 0.08 : 0)).toFixed(2)}s">${w}</span>`,
        );
        return `<span class="ln">${html.join("\n")}</span>`;
      })
      .join("");
  });
}
const g = document.getElementById("g");
addEventListener("pointermove", (e) => {
  g.style.translate = `calc(-50% + ${(e.clientX / innerWidth - 0.5) * 80}px) ${(e.clientY / innerHeight - 0.5) * 50}px`;
});

document.querySelectorAll(".track").forEach((t) => {
  if (!t.closest(".hero")) t.innerHTML += t.innerHTML;
});
const io = new IntersectionObserver(
  (es) =>
    es.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add("in");
        io.unobserve(e.target);
        e.target.dispatchEvent(new Event("reveal"));
      }
    }),
  { threshold: 0.15, rootMargin: "0px 0px -6% 0px" },
);
document.querySelectorAll(".rv").forEach((el) => {
  const sib = [...el.parentElement.children].filter((c) => c.classList.contains("rv"));
  el.style.transitionDelay = (sib.length > 1 ? (sib.indexOf(el) % 6) * 70 : 0) + "ms";
  io.observe(el);
});
const mob = matchMedia("(max-width:860px)").matches;
/* pain scenes */
const stage = document.querySelector(".stage");
if (stage) {
  if (!mob) {
    const so = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (e.isIntersecting) stage.dataset.scene = e.target.dataset.s;
        }),
      { rootMargin: "-45% 0px -45% 0px" },
    );
    document.querySelectorAll(".sc").forEach((p) => so.observe(p));
  } else {
    let i = 0;
    setInterval(() => {
      i = (i + 1) % 5;
      stage.dataset.scene = i;
    }, 2600);
  }
}
/* counters */
function countUp(el) {
  const to = +el.dataset.to,
    suf = el.dataset.suf || "",
    t0 = performance.now(),
    d = 1400;
  (function f(t) {
    const k = Math.min(1, (t - t0) / d),
      v = Math.round(to * (1 - Math.pow(1 - k, 3)));
    el.textContent = v.toLocaleString("en-US") + suf;
    if (k < 1) requestAnimationFrame(f);
  })(t0);
}
document.querySelectorAll(".stat").forEach((st) =>
  st.addEventListener("reveal", () => {
    st.querySelectorAll(".count").forEach(countUp);
    const w = [...st.querySelectorAll(".women100 i")];
    w.slice(0, 61).forEach((x, i) => setTimeout(() => x.classList.add("on"), 200 + i * 22));
  }),
);
document.querySelectorAll(".facts b").forEach((b) => {
  const n = b.textContent.replace(/,/g, "");
  b.dataset.to = n;
  b.classList.add("count");
  const o = new IntersectionObserver((es) => {
    if (es[0].isIntersecting) {
      countUp(b);
      o.disconnect();
    }
  });
  o.observe(b);
});
/* 12 days + belly morph */
const d12 = document.querySelector(".days12");
if (d12) {
  const days = [...d12.querySelectorAll(".dayrow span")],
    bp = document.getElementById("bellyPath"),
    bl = document.getElementById("bellyLine");
  function belly(k) {
    if (!bl || !bp) return;
    const x = 120 - k * 46,
      x2 = 124 - k * 48,
      y = 74;
    const d = `M60 10 C 60 60, 62 90, 70 110 C ${x} 130, ${x2} 190, ${y} 214 C 72 230, 70 240, 68 250`;
    bl.setAttribute("d", d);
    bp.setAttribute("d", d + " L 20 250 L 20 10Z");
  }
  function upd() {
    const r = d12.getBoundingClientRect(),
      vh = innerHeight;
    let k = (vh * 0.85 - r.top) / (vh * 0.7);
    k = Math.max(0, Math.min(1, k));
    const n = Math.round(k * 12);
    days.forEach((s, i) => s.classList.toggle("on", i < n));
    belly(k);
  }
  addEventListener("scroll", upd, { passive: true });
  upd();
}
/* listening wave */
const wl = document.getElementById("wl");
if (wl) {
  let amp = 18,
    ta = 18,
    ph = 0;
  const sec = wl.closest(".secret");
  sec.addEventListener("pointermove", (e) => {
    const r = sec.getBoundingClientRect();
    ta = 10 + 70 * (1 - Math.abs((e.clientX - r.left) / r.width - 0.5) * 2);
  });
  sec.addEventListener("pointerleave", () => (ta = 18));
  (function f() {
    amp += (ta - amp) * 0.06;
    ph += 0.04;
    let d = "M0 100";
    for (let x = 0; x <= 1200; x += 20) {
      const env = Math.sin((Math.PI * x) / 1200);
      d += ` L${x} ${100 + Math.sin(x / 48 + ph) * amp * env + Math.sin(x / 17 - ph * 1.7) * amp * 0.25 * env}`;
    }
    wl.setAttribute("d", d);
    requestAnimationFrame(f);
  })();
}
/* package parallax */
const pk = document.querySelector(".m-pkg");
if (pk && !mob) {
  pk.addEventListener("pointermove", (e) => {
    const r = pk.getBoundingClientRect(),
      x = (e.clientX - r.left) / r.width - 0.5,
      y = (e.clientY - r.top) / r.height - 0.5;
    [...pk.children].forEach((c, i) => {
      const z = [10, 18, 6, 22, 28][i] || 8;
      c.style.translate = `${x * -z}px ${y * -z}px`;
    });
  });
  pk.addEventListener("pointerleave", () => [...pk.children].forEach((c) => (c.style.translate = "")));
}
/* phone 60 countdown */
document.querySelectorAll(".phone60").forEach((p) =>
  p.addEventListener("reveal", () => {
    const c = p.querySelector(".count60"),
      t0 = performance.now();
    (function f(t) {
      const k = Math.min(1, (t - t0) / 3000);
      c.textContent = Math.ceil(60 * (1 - k));
      if (k < 1) requestAnimationFrame(f);
      else c.textContent = "0";
    })(t0);
  }),
);
/* magnetic buttons */
if (!mob)
  document.querySelectorAll(".btn .elementor-button").forEach((b) => {
    b.addEventListener("pointermove", (e) => {
      const r = b.getBoundingClientRect();
      b.style.translate = `${(e.clientX - r.left - r.width / 2) * 0.12}px ${(e.clientY - r.top - r.height / 2) * 0.25}px`;
    });
    b.addEventListener("pointerleave", () => (b.style.translate = ""));
  });
/* belt progress + sticky */
const belt = document.querySelector(".belt"),
  stk = document.querySelector(".sticky"),
  hero = document.querySelector(".hero");
addEventListener(
  "scroll",
  () => {
    const h = document.documentElement,
      p = h.scrollTop / (h.scrollHeight - h.clientHeight);
    belt.style.setProperty("--p", p.toFixed(4));
    if (stk) stk.classList.toggle("show", h.scrollTop > hero.offsetHeight * 0.8 && p < 0.97);
  },
  { passive: true },
);
/* ===== dark editorial ===== */
const scrubP = [...document.querySelectorAll(".x-scrub p")],
  orb = document.querySelector(".x-balloon");
const words = document.querySelector(".x-words");
if (words) {
  words.innerHTML = words.textContent
    .split(" ")
    .map((w) => `<span class="w">${w}</span>`)
    .join(" ");
}
const ws = words ? [...words.querySelectorAll(".w")] : [];
const hs = document.querySelector(".x-hs"),
  hst = document.querySelector(".x-hs-track"),
  tl = document.querySelector(".x-tl"),
  xp = document.getElementById("xp");
function hsH() {
  if (hs && innerWidth > 860) {
    hs.style.height = innerHeight + Math.max(0, hst.scrollWidth - innerWidth) + innerHeight * 0.35 + "px";
  } else if (hs) {
    hs.style.height = "";
  }
}
hsH();
addEventListener("resize", hsH);
addEventListener("load", hsH);
function xs() {
  const vh = innerHeight;
  if (words) {
    const r = words.getBoundingClientRect();
    let k = (vh * 0.85 - r.top) / (r.height + vh * 0.35);
    k = Math.max(0, Math.min(1, k));
    const n = Math.round(k * ws.length);
    ws.forEach((w, i) => w.classList.toggle("on", i < n));
  }
  if (hs && !mob) {
    const r = hs.getBoundingClientRect();
    let k = -r.top / (r.height - vh);
    k = Math.max(0, Math.min(1, k));
    const max = hst.scrollWidth - innerWidth;
    hst.style.transform = `translateX(${k * max}px)`;
  }
  if (tl) {
    const r = tl.getBoundingClientRect();
    let k = (vh * 0.7 - r.top) / r.height;
    tl.style.setProperty("--tl", Math.max(0, Math.min(1, k)).toFixed(3));
  }
}
addEventListener("scroll", xs, { passive: true });
xs();
if (xp) {
  let ph = 0;
  (function f() {
    ph += 0.05;
    let d = "M0 60";
    for (let x = 0; x <= 1200; x += 6) {
      const c = ((x / 1200) * 3 + ph * 0.15) % 1;
      const beat = c > 0.45 && c < 0.55 ? Math.sin(((c - 0.45) / 0.1) * Math.PI * 2) * -40 : 0;
      d += ` L${x} ${60 + beat + Math.sin(x / 30 + ph) * 2}`;
    }
    xp.setAttribute("d", d);
    requestAnimationFrame(f);
  })();
}
document.querySelectorAll(".x-total s.count").forEach((b) => {
  const o = new IntersectionObserver((es) => {
    if (es[0].isIntersecting) {
      countUp(b);
      o.disconnect();
    }
  });
  o.observe(b);
});
document.querySelectorAll(".x-bign b.count").forEach((b) => {
  const o = new IntersectionObserver((es) => {
    if (es[0].isIntersecting) {
      countUp(b);
      o.disconnect();
    }
  });
  o.observe(b);
});

(() => {
  const RM = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const MOB = matchMedia("(max-width:860px)").matches;
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const hasG = window.gsap && window.ScrollTrigger;
  if (hasG) gsap.registerPlugin(ScrollTrigger);

  /* smooth scroll */
  if (!RM && window.Lenis && !navigator.webdriver) {
    const lenis = new Lenis({ lerp: 0.11, smoothWheel: true });
    if (hasG) {
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add((t) => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      (function r(t) {
        lenis.raf(t);
        requestAnimationFrame(r);
      })(performance.now());
    }
    $$('a[href^="#"]').forEach((a) =>
      a.addEventListener("click", (e) => {
        const t = document.querySelector(a.getAttribute("href"));
        if (t) {
          e.preventDefault();
          lenis.scrollTo(t, { offset: -20 });
        }
      }),
    );
  }

  /* word-mask heading reveals */
  function split(el) {
    const walk = (n) => {
      [...n.childNodes].forEach((c) => {
        if (c.nodeType === 3) {
          const parts = c.textContent.split(/(\s+)/);
          const f = document.createDocumentFragment();
          parts.forEach((p) => {
            if (!p) return;
            if (/^\s+$/.test(p)) {
              f.appendChild(document.createTextNode(p));
              return;
            }
            const w = document.createElement("span");
            w.className = "w";
            const i = document.createElement("span");
            i.textContent = p;
            w.appendChild(i);
            f.appendChild(w);
          });
          c.replaceWith(f);
        } else if (c.nodeType === 1 && c.tagName !== "BR" && !c.classList.contains("w")) walk(c);
      });
    };
    walk(el);
    if (getComputedStyle(el).display.includes("flex")) {
      const wr = document.createElement("span");
      while (el.firstChild) wr.appendChild(el.firstChild);
      el.appendChild(wr);
    }
  }
  if (hasG && !RM) {
    $$(".elementor-widget-heading:is(.big,.h2,.x-giant,.x-h,.sp,.x-h3)").forEach((h) => {
      if (h.closest(".hero")) return;
      h.classList.remove("rv");
      h.style.opacity = 1;
      h.style.transform = "none";
      split(h);
      const ws = $$(".w>span", h);
      gsap.set(ws, { yPercent: 110 });
      if (document.body.classList.contains("dark"))
        gsap.to(ws, {
          yPercent: 0,
          ease: "none",
          stagger: 0.08,
          scrollTrigger: { trigger: h, start: "top 98%", end: "top 70%", scrub: 0.3 },
        });
      else
        ScrollTrigger.create({
          trigger: h,
          start: "top 86%",
          once: true,
          onEnter: () => gsap.to(ws, { yPercent: 0, duration: 1, ease: "expo.out", stagger: 0.045 }),
        });
    });
  }

  /* reveal helper (uses existing .in class or own observer) */
  function onIn(el, fn, th = 0.35) {
    const o = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (e.isIntersecting) {
            fn(el);
            o.disconnect();
          }
        }),
      { threshold: 0, rootMargin: "0px 0px 10% 0px" },
    );
    o.observe(el);
  }

  /* lesson sims */
  $$(".sim").forEach((s, k) => {
    s.style.setProperty("--pr", ["25%", "58%", "92%"][k % 3]);
    onIn(s, () => {
      s.classList.add("in");
      const ic = $$(".sim-ic span", s);
      ic.forEach((x, i) => setTimeout(() => x.classList.add("lit"), 300 + i * 170));
      const d = $$(".sim-days span", s);
      d.forEach((x, i) => setTimeout(() => x.classList.add("on"), 300 + i * 140));
    });
  });

  /* planner fills itself, checklist ticks itself */
  $$(".m-planner").forEach((m) =>
    onIn(m, () => {
      m.classList.add("fill");
      const cells = $$(".pg i", m);
      const pick = [2, 5, 8, 10, 12, 15, 17, 20, 22, 25];
      pick.forEach(
        (n, i) =>
          cells[n] && setTimeout(() => cells[n].classList.add(i % 3 === 2 ? "f2" : "f"), 200 + i * 160),
      );
    }),
  );
  $$(".m-check").forEach((m) =>
    onIn(m, () => {
      $$(".a4 i", m).forEach((x, i) => setTimeout(() => x.classList.add("t"), 400 + i * 260));
    }),
  );

  /* cursor glow on cards */
  if (matchMedia("(hover:hover)").matches) {
    $$(".pb-t,.tile,.mod,.bon,.x-mod,.x-row .x-vis,.x-vs-grid>*,.x-quote,.item").forEach((c) => {
      c.classList.add("glow");
      c.addEventListener("pointermove", (e) => {
        const r = c.getBoundingClientRect();
        c.style.setProperty("--mx", e.clientX - r.left + "px");
        c.style.setProperty("--my", e.clientY - r.top + "px");
      });
    });
    /* gentle 3D tilt on mockups */
    $$(".mock,.sim,.pb-me .ph").forEach((m) => {
      m.addEventListener("pointermove", (e) => {
        const r = m.getBoundingClientRect(),
          x = (e.clientX - r.left) / r.width - 0.5,
          y = (e.clientY - r.top) / r.height - 0.5;
        m.style.transform = `perspective(900px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg)`;
      });
      m.addEventListener("pointerleave", () => (m.style.transform = ""));
    });
  }

  /* light: sticky stack cards shrink as next one arrives */
  if (hasG && !RM) {
    const mods = $$(".course .mod");
    mods.forEach((m, i) => {
      if (i === mods.length - 1) return;
      gsap.to(m, {
        scale: 0.93,
        ease: "none",
        scrollTrigger: { trigger: mods[i + 1], start: "top 85%", end: "top 20%", scrub: true },
      });
    });
  }

  /* light: pain bento illustrations draw in */
  if (hasG && !RM) {
    $$(".pb-t .pv").forEach((t, i) => {
      gsap.from(t, {
        scale: 0.6,
        rotate: i % 2 ? 8 : -8,
        opacity: 0,
        duration: 1.1,
        ease: "back.out(1.8)",
        scrollTrigger: { trigger: t, start: "top 85%", once: true },
      });
    });
  }

  /* dark: pain story, normal scroll; lines reveal once and stay, chips build on the sticky ring */
  const pl = document.querySelector(".x-pl");
  if (pl) {
    const ps = $$(".x-pstack p", pl),
      cs = $$(".x-pviz .chip", pl),
      nb = pl.querySelector(".x-pn"),
      viz = pl.querySelector(".x-pviz");
    let mx = -1;
    const set = () => {
      ps.forEach((p, j) => {
        p.classList.toggle("on", j <= mx);
        p.classList.toggle("now", j === mx);
      });
      cs.forEach((c, j) => {
        c.classList.toggle("on", j <= mx);
        c.classList.toggle("now", j === mx);
      });
      if (nb) nb.textContent = mx + 1;
      viz.style.setProperty("--pk", ((mx + 1) / ps.length).toFixed(3));
    };
    const io = new IntersectionObserver(
      (es) => {
        es.forEach((e) => {
          if (e.isIntersecting) {
            const j = ps.indexOf(e.target);
            if (j > mx) {
              mx = j;
              set();
            }
          }
        });
      },
      { rootMargin: "0px 0px -22% 0px" },
    );
    ps.forEach((p) => io.observe(p));
    if (RM) {
      mx = ps.length - 1;
      set();
    }
  }
  /* story path progress */
  const path = document.querySelector(".path");
  if (path) {
    let cur = 0,
      tg = 0,
      raf = 0;
    const tick = () => {
      cur += (tg - cur) * 0.14;
      if (Math.abs(tg - cur) < 0.0005) cur = tg;
      path.style.setProperty("--pp", cur.toFixed(4));
      raf = cur !== tg ? requestAnimationFrame(tick) : 0;
    };
    const up = () => {
      const r = path.getBoundingClientRect();
      tg = Math.max(0, Math.min(1, (innerHeight * 0.6 - r.top) / r.height));
      if (!raf) raf = requestAnimationFrame(tick);
    };
    addEventListener("scroll", up, { passive: true });
    addEventListener("resize", up);
    up();
  }
  /* 1,000 women dots */
  $$(".ab-dots").forEach((d) =>
    onIn(d, () => $$("i", d).forEach((x, i) => setTimeout(() => x.classList.add("on"), i * 45))),
  );

  /* dark: every reveal follows the scroll (no waiting, no empty screens) */
  if (hasG && !RM && document.body.classList.contains("dark")) {
    $$(".rv").forEach((el) => {
      if (el.closest(".hero")) return;
      el.classList.remove("rv");
      el.style.transition = "none";
      gsap.fromTo(
        el,
        { opacity: 0, y: 36 },
        {
          opacity: 1,
          y: 0,
          ease: "none",
          scrollTrigger: { trigger: el, start: "top 102%", end: "top 78%", scrub: 0.25 },
        },
      );
    });
    $$(".x-61").forEach((e) => e.classList.add("in"));
    $$(".x-strike").forEach((e) =>
      ScrollTrigger.create({ trigger: e, start: "top 92%", onEnter: () => e.classList.add("in") }),
    );
  }
  /* ===== dark v3 ===== */
  $$(".x-flip,.x-proc").forEach((el) => onIn(el, () => el.classList.add("in"), 0.3));
  $$(".x-years").forEach((y) => {
    $$("i", y).forEach((x, i) => x.style.setProperty("--k", i));
    onIn(y, () => $$("i", y).forEach((x, i) => setTimeout(() => x.classList.add("on"), 200 + i * 160)));
  });
  $$(".x-dots").forEach((d) =>
    onIn(d, () => $$("i", d).forEach((x, i) => setTimeout(() => x.classList.add("on"), i * 14))),
  );
  const deck = document.getElementById("deck");
  if (deck) {
    const cs = $$(".dk", deck),
      n = cs.length,
      cnt = document.querySelector(".dcount b");
    let top = 0,
      tm;
    const lay = () => {
      cs.forEach((c, i) => {
        let p = (i - top + n) % n;
        if (p > n / 2) p -= n;
        const a = Math.abs(p);
        c.style.setProperty("--p", p);
        c.style.setProperty("--a", a);
        c.classList.toggle("top", p === 0);
      });
      if (cnt) cnt.textContent = top + 1;
    };
    const go = (d) => {
      top = (top + d + n) % n;
      lay();
    };
    const auto = () => {
      clearInterval(tm);
      if (!RM) tm = setInterval(() => go(1), 3200);
    };
    document.querySelector(".dnext").addEventListener("click", () => {
      go(1);
      auto();
    });
    document.querySelector(".dprev").addEventListener("click", () => {
      go(-1);
      auto();
    });
    cs.forEach((c, i) =>
      c.addEventListener("click", () => {
        top = i;
        lay();
        auto();
      }),
    );
    deck.addEventListener("pointerenter", () => clearInterval(tm));
    deck.addEventListener("pointerleave", auto);
    let sx = null;
    deck.addEventListener("touchstart", (e) => (sx = e.touches[0].clientX), { passive: true });
    deck.addEventListener("touchend", (e) => {
      if (sx === null) return;
      const dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 40) {
        go(dx < 0 ? -1 : 1);
        auto();
      }
      sx = null;
    });
    lay();
    auto();
  }
  if (hasG && !RM) {
    $$(".x-eq").forEach((e) =>
      gsap.from(e.children, {
        scale: 0.5,
        opacity: 0,
        y: 40,
        ease: "none",
        stagger: 0.15,
        scrollTrigger: { trigger: e, start: "top 100%", end: "top 70%", scrub: 0.3 },
      }),
    );
    $$(".x-num").forEach((e) =>
      gsap.from(e, {
        letterSpacing: ".6em",
        opacity: 0,
        ease: "none",
        scrollTrigger: { trigger: e, start: "top 100%", end: "top 80%", scrub: 0.3 },
      }),
    );
    $$(".x-hand").forEach((e) => {
      if (e.closest(".x-ask")) return;
      gsap.from(e, {
        clipPath: "inset(0 0 0 100%)",
        ease: "none",
        scrollTrigger: { trigger: e, start: "top 98%", end: "top 72%", scrub: 0.3 },
      });
    });
    $$(".x-fact").forEach((e, i) =>
      gsap.from(e, {
        y: 60,
        opacity: 0,
        rotate: i % 2 ? 2 : -2,
        ease: "none",
        scrollTrigger: { trigger: e, start: "top 102%", end: "top 78%", scrub: 0.3 },
      }),
    );
    $$(".x-out").forEach((e) =>
      gsap.to(e, {
        yPercent: -18,
        ease: "none",
        scrollTrigger: { trigger: e, start: "top bottom", end: "bottom top", scrub: true },
      }),
    );
  }
  if (hasG) addEventListener("load", () => ScrollTrigger.refresh());
})();
(function () {
  const b = document.querySelector(".n12c b");
  if (!b) return;
  let n = 1;
  b.textContent = "1";
  setTimeout(function t() {
    n++;
    b.textContent = n;
    b.classList.remove("fl");
    void b.offsetWidth;
    b.classList.add("fl");
    if (n < 12) setTimeout(t, n > 8 ? 150 : 85);
  }, 1300);
})();
(function () {
  const st = document.querySelector(".hst"),
    cs = [...document.querySelectorAll(".ocard")];
  if (!st || !cs.length) return;
  const MX = document.body.classList.contains("mix");
  if (MX) {
    const par = cs[0].parentNode;
    cs.slice().forEach((c) => {
      const d = c.cloneNode(true);
      d.setAttribute("aria-hidden", "true");
      par.appendChild(d);
      cs.push(d);
    });
  }
  const N = cs.length,
    half = Math.ceil(N / 2),
    T = MX ? 22000 : 28000,
    red = matchMedia("(prefers-reduced-motion:reduce)").matches;
  let t0 = performance.now();
  function frame(now) {
    const W = st.clientWidth,
      H = st.clientHeight,
      cw = cs[0].offsetWidth,
      mob = W < 820;
    const Rx = W / 2 - cw * (mob ? 0.15 : 0.35),
      Ry = H * (mob ? 0.18 : 0.32);
    cs.forEach((c, i) => {
      const side = i % 2 ? 1 : -1,
        k = Math.floor(i / 2);
      let p = ((red ? 0 : (now - t0) / T) + k / half) % 1;
      const th = p * Math.PI * 0.5 * 1.05,
        sx = Math.sin(th);
      const x = side * Rx * sx,
        y = -Ry * (1 - Math.cos(th));
      const sc = 0.72 + 0.28 * Math.min(1, sx * 1.15);
      const ss = (t) => t * t * (3 - 2 * t),
        op = MX
          ? p < 0.04
            ? 0
            : p < 0.14
              ? ss((p - 0.04) / 0.1)
              : p > 0.82
                ? ss(Math.max(0, (1 - p) / 0.18))
                : 1
          : p < 0.14
            ? 0
            : p < 0.3
              ? ss((p - 0.14) / 0.16)
              : p > 0.7
                ? ss(Math.max(0, (1 - p) / 0.3))
                : 1;
      c.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale(${sc.toFixed(3)}) rotate(${(side * 3 * sx).toFixed(2)}deg)`;
      c.style.filter = "none";
      c.style.opacity = op.toFixed(3);
      c.style.zIndex = Math.round(sx * 10);
    });
    if (!red) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();

(function () {
  const fit = () => {
    document.querySelectorAll(".btn .elementor-button").forEach((b) => {
      b.style.fontSize = "";
      if (innerWidth > 860) return;
      let fs = parseFloat(getComputedStyle(b).fontSize),
        n = 0;
      while (b.scrollWidth > b.clientWidth + 1 && fs > 13 && n < 20) {
        fs -= 0.5;
        n++;
        b.style.fontSize = fs + "px";
      }
    });
  };
  addEventListener("load", fit);
  addEventListener("resize", fit);
  fit();
})();

(function () {
  const c = document.querySelector(".x-cord");
  if (!c) return;
  const u = () => {
    const r = c.getBoundingClientRect(),
      vh = innerHeight;
    let k = (vh * 0.85 - r.top) / (r.height + vh * 0.25);
    c.style.setProperty("--cp", Math.max(0, Math.min(1, k)).toFixed(3));
  };
  addEventListener("scroll", u, { passive: true });
  u();
})();

(function () {
  const st = document.querySelector(".st");
  if (!st) return;
  const cs = [...st.querySelectorAll(".st-cards li")];
  let cur = -1;
  st.querySelectorAll(".s2-g i").forEach((e, k) => e.style.setProperty("--i", k));
  function show(k) {
    if (k === cur) return;
    cur = k;
    st.classList.remove("go");
    st.dataset.step = k;
    cs.forEach((c, j) => {
      c.classList.toggle("on", j === k);
      c.classList.toggle("past", j < k);
    });
    const cd = st.querySelector(".s0-n");
    if (k === 0) {
      const t0 = performance.now();
      (function f(now) {
        if (cur !== 0) return;
        const p = Math.min(1, Math.max(0, (now - t0 - 200) / 2300));
        cd.textContent = Math.round(60 * (1 - p));
        if (p < 1) requestAnimationFrame(f);
      })(t0);
    }
    void st.offsetWidth;
    requestAnimationFrame(() => st.classList.add("go"));
  }
  const mob = matchMedia("(max-width:820px)");
  function upd() {
    let k = 0;
    if (mob.matches) {
      const r = st.getBoundingClientRect(),
        pin = st.querySelector(".st-pin"),
        span = r.height - pin.offsetHeight;
      const p = Math.max(0, Math.min(0.999, (58 - r.top) / span));
      k = Math.floor(p * cs.length);
      cs.forEach((c, j) => {
        c.classList.toggle("seen", j <= k);
        c.style.setProperty("--d", k - j);
      });
    } else {
      cs.forEach((c, j) => {
        const t = parseFloat(getComputedStyle(c).top) || 0;
        if (c.getBoundingClientRect().top <= t + 4) k = j;
      });
    }
    show(k);
  }
  addEventListener("scroll", upd, { passive: true });
  addEventListener("resize", upd);
  upd();
  cs.forEach((c, j) =>
    c.addEventListener("click", () => {
      cur = -1;
      show(j);
    }),
  );
})();

(function () {
  if (!document.body.classList.contains("mix")) return;
  const hs = new Set([...document.querySelectorAll(".mk")].map((m) => m.closest("h2,h3,p") || m.parentNode));
  const o = new IntersectionObserver(
    (es) =>
      es.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("mk-in");
          o.unobserve(e.target);
        }
      }),
    { rootMargin: "0px 0px -18% 0px" },
  );
  hs.forEach((h) => o.observe(h));
})();

(function () {
  const q = [...document.querySelectorAll(".hqi")];
  if (!q.length) return;
  let i = 0;
  q[0].classList.add("on");
  setInterval(() => {
    if (getComputedStyle(q[0].parentNode).display === "none") return;
    const a = q[i];
    a.classList.remove("on");
    a.classList.add("out");
    setTimeout(() => a.classList.remove("out"), 600);
    i = (i + 1) % q.length;
    q[i].classList.add("on");
  }, 3400);
})();

(function () {
  if (!document.body.classList.contains("mix")) return;
  const qs = [...document.querySelectorAll(".faq .qa")];
  if (!qs.length) return;
  const items = qs
    .map((q) => {
      const t = q.querySelector(".b-a .txt");
      if (!t) return null;
      const ws = [];
      (function walk(n) {
        [...n.childNodes].forEach((c) => {
          if (c.nodeType === 3) {
            const f = document.createDocumentFragment();
            c.textContent.split(/(\s+)/).forEach((p) => {
              if (!p) return;
              if (/^\s+$/.test(p)) {
                f.appendChild(document.createTextNode(p));
                return;
              }
              const s = document.createElement("span");
              s.className = "tw";
              s.textContent = p;
              ws.push(s);
              f.appendChild(s);
            });
            c.replaceWith(f);
          } else if (c.nodeType === 1 && c.tagName !== "BR") walk(c);
        });
      })(t);
      return { a: q.querySelector(".b-a"), ws, done: 0 };
    })
    .filter(Boolean);
  function upd() {
    const vh = innerHeight;
    items.forEach((it) => {
      if (it.done >= it.ws.length) return;
      const r = it.a.getBoundingClientRect();
      const p = Math.max(0, Math.min(1, (vh * 0.98 - r.top) / (vh * 0.32)));
      const n = Math.ceil(p * it.ws.length);
      for (let i = it.done; i < n; i++) it.ws[i].classList.add("on");
      it.done = Math.max(it.done, n);
    });
  }
  addEventListener("scroll", upd, { passive: true });
  addEventListener("resize", upd);
  upd();
})();

(function () {
  if (!document.body.classList.contains("mix")) return;
  const h = document.querySelector(".hero");
  if (!h || !matchMedia("(min-width:821px) and (hover:hover)").matches) return;
  // blobs removed (Reut: generic)
  [].forEach((c) => {
    const d = document.createElement("i");
    d.className = "hx-blob " + c;
    d.setAttribute("aria-hidden", "true");
    h.appendChild(d);
  });
  const bl = [...h.querySelectorAll(".hx-blob")],
    dp = [38, -26, 52, -34],
    lns = [...h.querySelectorAll("h1 .ln")],
    cal = h.querySelector(".n12c .cal"),
    cta = h.querySelector(".cta .elementor-button");
  let tx = 0,
    ty = 0,
    cx = 0,
    cy = 0,
    raf = 0;
  function loop() {
    cx += (tx - cx) * 0.08;
    cy += (ty - cy) * 0.08;
    bl.forEach(
      (b, i) => (b.style.transform = `translate(${(cx * dp[i]).toFixed(1)}px,${(cy * dp[i]).toFixed(1)}px)`),
    );
    lns.forEach(
      (l, i) =>
        (l.style.transform = `translate(${(cx * (i ? -8 : 6)).toFixed(1)}px,${(cy * (i ? -4 : 3)).toFixed(1)}px)`),
    );
    if (cal)
      cal.style.transform = `perspective(500px) rotateY(${(cx * -22).toFixed(1)}deg) rotateX(${(cy * 16).toFixed(1)}deg)`;
    raf = Math.abs(tx - cx) + Math.abs(ty - cy) > 0.001 ? requestAnimationFrame(loop) : 0;
  }
  h.addEventListener("pointermove", (e) => {
    const r = h.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width,
      y = (e.clientY - r.top) / r.height;
    h.style.setProperty("--mx", (x * 100).toFixed(1) + "%");
    h.style.setProperty("--my", (y * 100).toFixed(1) + "%");
    tx = x * 2 - 1;
    ty = y * 2 - 1;
    h.querySelectorAll(".ocard").forEach((o) => {
      const c = o.getBoundingClientRect();
      if (!c.width) return;
      const d = Math.hypot(e.clientX - (c.left + c.width / 2), e.clientY - (c.top + c.height / 2)),
        k = Math.max(0, 1 - d / 260);
      o.style.translate = k ? `0 ${(-34 * k).toFixed(1)}px` : "";
      o.style.scale = k ? (1 + 0.09 * k).toFixed(3) : "";
      o.style.filter =
        k > 0.2 ? `drop-shadow(0 ${(18 * k).toFixed(0)}px ${(22 * k).toFixed(0)}px rgba(53,22,47,.28))` : "";
    });
    if (cta) {
      const c = cta.getBoundingClientRect(),
        dx = e.clientX - (c.left + c.width / 2),
        dy = e.clientY - (c.top + c.height / 2),
        dd = Math.hypot(dx, dy);
      cta.style.transform =
        dd < 180 ? `translate(${(dx * 0.18).toFixed(1)}px,${(dy * 0.25).toFixed(1)}px)` : "";
    }
    if (!raf) raf = requestAnimationFrame(loop);
  });
  h.addEventListener("pointerleave", () => {
    tx = 0;
    ty = 0;
    h.querySelectorAll(".ocard").forEach((o) => {
      o.style.translate = "";
      o.style.scale = "";
      o.style.filter = "";
    });
    if (cta) cta.style.transform = "";
    if (!raf) raf = requestAnimationFrame(loop);
  });
})();
(function () {
  if (!document.body.classList.contains("mix")) return;
  const h = document.querySelector(".hero .hst"),
    q = document.querySelector(".hero .hq");
  if (!h || !q) return;
  function fit() {
    if (innerWidth > 820) {
      h.style.removeProperty("--hsth");
      return;
    }
    const items = [...q.querySelectorAll(".hqi")];
    const ch = Math.max(...items.map((e) => e.offsetHeight)) || 110;
    const top = h.getBoundingClientRect().top + scrollY;
    const v = Math.round(Math.max(190, Math.min(480, innerHeight - top - ch - 28)));
    h.style.setProperty("--hsth", v + "px");
    q.style.height = ch + "px";
    h.style.marginBottom = ch + 8 + "px";
  }
  fit();
  addEventListener("load", fit);
  let w = innerWidth;
  addEventListener("resize", () => {
    if (innerWidth !== w) {
      w = innerWidth;
      fit();
    }
  });
  document.fonts && document.fonts.ready.then(fit);
})();

/* Offer mockups: the stage is drawn at one fixed size and scaled to the width of its box. */
const fitPk = () =>
  document.querySelectorAll(".pkg2").forEach((pk) => {
    const m = pk.clientWidth < 700;
    pk.classList.toggle("pk-m", m);
    pk.style.setProperty("--pk-s", pk.clientWidth / (m ? 600 : 1100));
    pk.style.setProperty("--pk-h", (m ? 860 : 560) + "px");
  });
fitPk();
addEventListener("resize", fitPk);
if (new URLSearchParams(location.search).has("elementor-preview")) setInterval(fitPk, 800);

// Дерево-символ ВТВ: фон, листья-акценты и микроанимации (нужен tree-data.js).
(function () {
  const T = window.VTV_TREE;
  if (!T) return;
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const paths = (a) => a.map((d) => `<path d="${d}"/>`).join("");
  const svgOf = (o) => `<svg viewBox="${o.vb}" aria-hidden="true">${paths(o.d)}</svg>`;

  document.body.insertAdjacentHTML("afterbegin",
    `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><g id="vt-body">${paths(T.body)}</g></defs></svg>`);

  // Точка крепления листьев кроны к ветке (в % рамки листа): листья качаются вокруг неё
  const PIV = [[3.4, 99.9], [100.0, 100.0], [3.9, 0.3], [1.2, 99.9], [100.0, 100.0], [99.3, 98.6], [41.3, 100.0], [2.3, 100.0]];

  const tree = (cls) => {
    const d = document.createElement("div");
    d.className = "vt " + cls;
    d.setAttribute("aria-hidden", "true");
    d.innerHTML = `<svg viewBox="${T.vb}"><use class="vt-body" href="#vt-body"/>` +
      T.leaves.map((p, i) => `<path class="vt-leaf" style="--i:${i};--ox:${PIV[i][0]}%;--oy:${PIV[i][1]}%" d="${p}"/>`).join("") + `</svg>`;
    return d;
  };
  const leaf = (cls, parent, ref) => {
    const s = document.createElement("span");
    s.className = "vt-l " + cls;
    s.setAttribute("aria-hidden", "true");
    s.innerHTML = svgOf(T.leaf);
    ref ? parent.insertBefore(s, ref) : parent.append(s);
    return s;
  };
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
  }), { threshold: 0.3 });
  const reveal = (el) => (reduce ? el.classList.add("is-in") : io.observe(el));

  // 1. Фон: деревья на секциях (левые отзеркалены)
  let hosts = $$("main .section-alt");
  if (!hosts.length) hosts = $$("main .section:not(.cta-section)").filter((_, i) => i % 2 === 0).slice(0, 3);
  const marks = hosts.map((s, i) => {
    const m = tree("vt-mark " + (i % 2 ? "r" : "l"));
    s.classList.add("vt-host");
    s.prepend(m);
    return { m, s };
  });

  // 2. Подвал: корни врастают
  const foot = $$(".site-footer")[0];
  if (foot) { const t = tree("vt-foot vt-grow"); foot.prepend(t); reveal(t); }

  // 3. Веточка над заголовками разделов
  $$(".section-head").forEach((h) => {
    const s = document.createElement("span");
    s.className = "vt-l vt-sprig";
    s.setAttribute("aria-hidden", "true");
    s.innerHTML = svgOf(T.sprig);
    h.prepend(s);
    reveal(s);
  });

  // 5. Карточки: листик в углу
  //$$(".service-card, .article-card, .contact-list li").forEach((c) => leaf("vt-card", c));
  //$$(".doctor-photo").forEach((p) => { p.style.position = "relative"; leaf("vt-card", p); });
  // 6. Отзывы и карточки «как это работает»
  $$(".review, .how-card").forEach((c) => leaf("vt-quote-leaf", c));

  // 7. Hero: бледное зеркальное дерево слева
  const hero = document.getElementById("hero-slideshow");
  if (hero) {
    const t = tree("vt-hero vt-grow");
    const wrap = document.createElement("div");
    wrap.className = "vt-hero-wrap";
    wrap.setAttribute("aria-hidden", "true");
    wrap.append(t);
    const ov = hero.querySelector(".v2-overlay-bottom");
    ov ? ov.after(wrap) : hero.prepend(wrap);
    setTimeout(() => t.classList.add("is-in"), 300);
  }

  // 8. Параллакс фоновых деревьев
  if (reduce) return;
  let queued = false;
  const parallax = () => {
    queued = false;
    const H = innerHeight;
    marks.forEach(({ m, s }) => {
      const r = s.getBoundingClientRect();
      if (r.bottom > 0 && r.top < H) m.style.setProperty("--py", ((r.top + r.height / 2 - H / 2) * -0.12).toFixed(1) + "px");
    });
  };
  addEventListener("scroll", () => { if (!queued) { queued = true; requestAnimationFrame(parallax); } }, { passive: true });
  parallax();
})();

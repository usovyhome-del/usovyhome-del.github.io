const slider = document.querySelector("[data-slider]");
if (slider) {
const slides = [...slider.querySelectorAll(".slide")];
const dots = [...slider.querySelectorAll(".slider-dots button")];
let current = 0;
let timer = null;

function showSlide(index) {
  current = (index + slides.length) % slides.length;
  slides.forEach((s, i) => s.classList.toggle("is-active", i === current));
  dots.forEach((d, i) => d.setAttribute("aria-selected", String(i === current)));
}
function startAutoplay() {
  stopAutoplay();
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  timer = setInterval(() => showSlide(current + 1), 6000);
}
function stopAutoplay() {
  clearInterval(timer);
}
slider.querySelector("[data-next]").addEventListener("click", () => { showSlide(current + 1); startAutoplay(); });
slider.querySelector("[data-prev]").addEventListener("click", () => { showSlide(current - 1); startAutoplay(); });
dots.forEach((d) => d.addEventListener("click", () => { showSlide(Number(d.dataset.go)); startAutoplay(); }));
slider.addEventListener("mouseenter", stopAutoplay);
slider.addEventListener("mouseleave", startAutoplay);
slider.addEventListener("keydown", (e) => {
  if (e.key === "ArrowRight") { showSlide(current + 1); startAutoplay(); }
  if (e.key === "ArrowLeft") { showSlide(current - 1); startAutoplay(); }
});
startAutoplay();
}

document.querySelectorAll(".compare").forEach((box) => {
  const range = box.querySelector(".compare-range");
  const set = () => box.style.setProperty("--pos", range.value + "%");
  range.addEventListener("input", set);
  set();
});

const tabs = [...document.querySelectorAll('[role="tab"]:not([data-go])')];
const panels = [...document.querySelectorAll(".price-list")];

function selectTab(tab) {
  tabs.forEach((t) => {
    const on = t === tab;
    t.setAttribute("aria-selected", String(on));
    t.classList.toggle("is-active", on);
    t.tabIndex = on ? 0 : -1;
  });
  const key = tab.id.replace("tab-", "");
  panels.forEach((p) => (p.hidden = p.dataset.panel !== key));
  const panel = document.getElementById("price-panel");
  if (panel) panel.setAttribute("aria-labelledby", tab.id);
}

tabs.forEach((tab, i) => {
  tab.addEventListener("click", () => selectTab(tab));
  tab.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const next = tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
    next.focus();
    selectTab(next);
  });
});

function setupCarousel(name, trackId) {
  const track = document.getElementById(trackId);
  const prev = document.querySelector(`[data-carousel-prev="${name}"]`);
  const next = document.querySelector(`[data-carousel-next="${name}"]`);
  if (!track || !prev || !next) return null;
  const step = () => {
    const card = [...track.children].find((c) => !c.hidden);
    return card ? card.getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap) : track.clientWidth;
  };
  const update = () => {
    const max = track.scrollWidth - track.clientWidth;
    prev.disabled = track.scrollLeft <= 2;
    next.disabled = track.scrollLeft >= max - 2;
  };
  prev.addEventListener("click", () => track.scrollBy({ left: -step() }));
  next.addEventListener("click", () => track.scrollBy({ left: step() }));
  track.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  update();
  return { track, update };
}
const teamCarousel = setupCarousel("team", "team-grid");
setupCarousel("reviews", "reviews-track");
const articlesTrack = document.getElementById("articles-track");
if (articlesTrack) setupCarousel("articles", "articles-track");
document.querySelectorAll(".chip").forEach((chip) =>
  chip.addEventListener("click", () => {
    if (!teamCarousel) return;
    teamCarousel.track.scrollLeft = 0;
    teamCarousel.update();
  })
);

const caseTabs = [...document.querySelectorAll(".case-tab")];
const worksTrack = document.querySelector("[data-works-track]");
const worksDots = document.querySelector("[data-works-dots]");
const worksPrev = document.querySelector("[data-works-prev]");
const worksNext = document.querySelector("[data-works-next]");
const worksCards = [...document.querySelectorAll(".works-track .work")];

const WORKS_DOTS_MAX = 9;
let worksDotStart = -1;

function visibleWorks() {
  return worksCards.filter((w) => !w.hidden);
}
function worksPerView() {
  return matchMedia("(min-width: 901px)").matches ? 3 : 1;
}
function worksPages() {
  return Math.max(1, visibleWorks().length - worksPerView() + 1);
}
function worksStep() {
  const first = visibleWorks()[0];
  return first ? first.offsetWidth + parseFloat(getComputedStyle(worksTrack).columnGap || 0) : 1;
}
function worksIndex() {
  if (!worksTrack) return 0;
  const i = Math.round(worksTrack.scrollLeft / worksStep());
  return Math.min(Math.max(i, 0), worksPages() - 1);
}
function syncWorks() {
  if (!worksTrack || !worksDots || !worksPrev || !worksNext) return;
  const pages = worksPages();
  const index = worksIndex();
  const count = Math.min(pages, WORKS_DOTS_MAX);
  const start = Math.min(Math.max(index - Math.floor((count - 1) / 2), 0), pages - count);
  if (start !== worksDotStart || worksDots.children.length !== count) {
    worksDotStart = start;
    worksDots.innerHTML = "";
    for (let i = 0; i < count; i += 1) {
      const page = start + i;
      const dot = document.createElement("button");
      dot.type = "button";
      dot.dataset.page = String(page);
      dot.setAttribute("aria-label", `Работа ${page + 1}`);
      dot.addEventListener("click", () => worksTrack.scrollTo({ left: page * worksStep(), behavior: "smooth" }));
      worksDots.appendChild(dot);
    }
  }
  [...worksDots.children].forEach((d) =>
    d.setAttribute("aria-selected", String(Number(d.dataset.page) === index))
  );
  worksPrev.disabled = index <= 0;
  worksNext.disabled = index >= pages - 1;
}
function renderWorks() {
  if (!worksTrack || !worksDots || !worksPrev || !worksNext) return;
  worksTrack.scrollTo({ left: 0 });
  worksDotStart = -1;
  syncWorks();
}
caseTabs.forEach((tab) =>
  tab.addEventListener("click", () => {
    const key = tab.dataset.caseFilter;
    caseTabs.forEach((t) => {
      const on = t === tab;
      t.classList.toggle("is-active", on);
      t.setAttribute("aria-pressed", String(on));
    });
    worksCards.forEach((w) => (w.hidden = !(key === "all" || w.dataset.cat === key)));
    renderWorks();
  })
);

const firstTopicTab = caseTabs.find((tab) => tab.dataset.caseFilter !== "all");
if (firstTopicTab) firstTopicTab.click();

if (worksTrack && worksDots && worksPrev && worksNext) {
  worksPrev.addEventListener("click", () => worksTrack.scrollBy({ left: -worksStep(), behavior: "smooth" }));
  worksNext.addEventListener("click", () => worksTrack.scrollBy({ left: worksStep(), behavior: "smooth" }));
  worksTrack.addEventListener("scroll", syncWorks, { passive: true });
  window.addEventListener("resize", renderWorks);
  renderWorks();
}

const galleryItems = [...document.querySelectorAll(".gallery-item")];
document.querySelector(".gallery")?.classList.add("is-js");
const revealObserver = new IntersectionObserver(
  (entries) =>
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("is-in");
      revealObserver.unobserve(e.target);
    }),
  { threshold: 0.2 }
);
galleryItems.forEach((item) => revealObserver.observe(item));

if (matchMedia("(hover: hover) and (pointer: fine)").matches && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  galleryItems.forEach((item) => {
    item.addEventListener("pointermove", (e) => {
      const r = item.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = (e.clientY - r.top) / r.height;
      item.style.setProperty("--ry", ((x - 0.5) * 16).toFixed(2) + "deg");
      item.style.setProperty("--rx", ((0.5 - y) * 16).toFixed(2) + "deg");
      item.style.setProperty("--mx", x * 100 + "%");
      item.style.setProperty("--my", y * 100 + "%");
    });
    item.addEventListener("pointerleave", () => {
      item.style.setProperty("--rx", "0deg");
      item.style.setProperty("--ry", "0deg");
    });
  });
}

const lightbox = document.getElementById("lightbox");
if (lightbox) initLightbox(lightbox);

function initLightbox(lightbox) {
const lbImg = lightbox.querySelector("img");
const lbCaption = lightbox.querySelector("figcaption");
const lbFigure = lightbox.querySelector(".lb-figure");
let lbIndex = 0;
let lbReturnFocus = null;

function showLightbox(index) {
  lbIndex = (index + galleryItems.length) % galleryItems.length;
  const img = galleryItems[lbIndex].querySelector("img");
  lbImg.src = img.src;
  lbImg.alt = img.alt;
  lbCaption.textContent = img.alt;
  lbFigure.classList.remove("is-swap");
  void lbFigure.offsetWidth;
  lbFigure.classList.add("is-swap");
}
function openLightbox(index) {
  lbReturnFocus = document.activeElement;
  showLightbox(index);
  lightbox.hidden = false;
  document.body.style.overflow = "hidden";
  lightbox.querySelector("[data-lb-close]").focus();
}
function closeLightbox() {
  lightbox.hidden = true;
  document.body.style.overflow = "";
  if (lbReturnFocus) lbReturnFocus.focus();
}

galleryItems.forEach((item, i) => item.querySelector(".gallery-btn").addEventListener("click", () => openLightbox(i)));
lightbox.querySelector("[data-lb-close]").addEventListener("click", closeLightbox);
lightbox.querySelector("[data-lb-prev]").addEventListener("click", () => showLightbox(lbIndex - 1));
lightbox.querySelector("[data-lb-next]").addEventListener("click", () => showLightbox(lbIndex + 1));
lightbox.addEventListener("click", (e) => { if (e.target === lightbox) closeLightbox(); });
document.addEventListener("keydown", (e) => {
  if (lightbox.hidden) return;
  if (e.key === "Escape") closeLightbox();
  if (e.key === "ArrowRight") showLightbox(lbIndex + 1);
  if (e.key === "ArrowLeft") showLightbox(lbIndex - 1);
});
}

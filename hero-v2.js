// Hero-слайдер: автопрокрутка, пауза при наведении, точки, клавиатура,
// подпись активного слайда и подсчёт «20» при загрузке.
(function () {
  const hero = document.getElementById("hero-slideshow");
  if (!hero) return;

  const slides = [...hero.querySelectorAll(".v2-slide")];
  const dots = [...hero.querySelectorAll(".v2-dot")];
  const caption = document.getElementById("v2-caption");
  const capTitle = document.getElementById("v2-cap-title");
  const capSub = document.getElementById("v2-cap-sub");
  const yearEl = hero.querySelector(".v2-year-num");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let current = 0;
  let timer = null;
  let paused = false;

  if (!slides.length || !dots.length) return;

  function setCaption() {
    const slide = slides[current];
    if (!caption) return;
    if (capTitle) capTitle.textContent = slide.dataset.captionTitle || "";
    if (capSub) capSub.textContent = slide.dataset.captionSub || "";
    if (reduce) return;
    caption.classList.remove("is-swap");
    void caption.offsetWidth;
    caption.classList.add("is-swap");
  }

  function show(index) {
    slides[current].classList.remove("is-active");
    dots[current].classList.remove("is-active");
    dots[current].setAttribute("aria-selected", "false");
    current = (index + slides.length) % slides.length;
    slides[current].classList.add("is-active");
    dots[current].classList.add("is-active");
    dots[current].setAttribute("aria-selected", "true");
    setCaption();
  }

  function restart() {
    clearInterval(timer);
    if (reduce) return;
    timer = setInterval(() => { if (!paused) show(current + 1); }, 4500);
  }

  function countUp(el) {
    const target = Number(el.dataset.count || el.textContent) || 0;
    if (reduce || !target) return;
    const duration = 1100;
    let start = null;
    el.textContent = "0";
    const step = (now) => {
      if (start === null) start = now;
      const p = Math.min(1, (now - start) / duration);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  dots.forEach((dot, i) => {
    dot.addEventListener("click", () => { show(i); restart(); });
    dot.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") dots[(i + 1) % dots.length].focus();
      if (e.key === "ArrowLeft") dots[(i - 1 + dots.length) % dots.length].focus();
    });
  });

  hero.addEventListener("keydown", (e) => {
    if (e.target.closest(".v2-dot")) return;
    if (e.key === "ArrowRight") { show(current + 1); restart(); }
    if (e.key === "ArrowLeft") { show(current - 1); restart(); }
  });

  hero.addEventListener("mouseenter", () => { paused = true; });
  hero.addEventListener("mouseleave", () => { paused = false; });
  hero.addEventListener("focusin", () => { paused = true; });
  hero.addEventListener("focusout", () => { paused = false; });

  if (yearEl) setTimeout(() => countUp(yearEl), 220);
  restart();
})();

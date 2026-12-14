// Модалка «Оставить отзыв»: открытие, закрытие, валидация и демо-отправка.
(function () {
  const modal = document.getElementById("review-modal");
  if (!modal) return;

  const form = document.getElementById("review-form");
  const msg = form.querySelector(".form-msg");
  let lastFocus = null;

  function openReview() {
    lastFocus = document.activeElement;
    modal.hidden = false;
    form.querySelector("input[name=name]").focus();
  }
  function closeReview() {
    modal.hidden = true;
    if (lastFocus) lastFocus.focus();
  }

  document.querySelectorAll("[data-open-review]").forEach((b) => b.addEventListener("click", openReview));
  modal.querySelector("[data-close-review]").addEventListener("click", closeReview);
  modal.addEventListener("click", (e) => { if (e.target === modal) closeReview(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !modal.hidden) closeReview(); });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const fields = ["name", "text", "consent"].map((n) => form.elements.namedItem(n));
    let ok = true;
    fields.forEach((f) => {
      const valid = f.type === "checkbox" ? f.checked : f.value.trim() !== "";
      f.classList.toggle("is-invalid", !valid);
      if (!valid && ok) f.focus();
      ok = ok && valid;
    });
    if (!ok) {
      msg.className = "form-msg err";
      msg.textContent = "Напишите имя, текст отзыва и отметьте согласие.";
      return;
    }
    msg.className = "form-msg ok";
    msg.textContent = "Спасибо! Отзыв отправлен на модерацию. (Демо: отзыв никуда не отправлен.)";
    form.reset();
  });
})();

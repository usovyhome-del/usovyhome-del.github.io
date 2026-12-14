const burger = document.querySelector(".burger");
const mobileNav = document.getElementById("mobile-nav");
burger.addEventListener("click", () => {
  const open = burger.getAttribute("aria-expanded") === "true";
  burger.setAttribute("aria-expanded", String(!open));
  mobileNav.hidden = open;
});
mobileNav.querySelectorAll("a").forEach((a) =>
  a.addEventListener("click", () => {
    burger.setAttribute("aria-expanded", "false");
    mobileNav.hidden = true;
  })
);

const section = document.getElementById("booking");
const form = document.getElementById("booking-form");
const msg = form.querySelector(".form-msg");

// Кнопки «Записаться» прокручивают к форме заявки на странице
function goToBooking() {
  section.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  setTimeout(() => form.querySelector("input[name=name]").focus({ preventScroll: true }), 450);
}
document.querySelectorAll("[data-open-booking]").forEach((b) => b.addEventListener("click", goToBooking));

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const fields = [form.name, form.phone, form.consent];
  let ok = true;
  fields.forEach((f) => {
    const valid = f.type === "checkbox" ? f.checked : f.value.trim() !== "" && (f.type !== "tel" || f.value.replace(/\D/g, "").length >= 10);
    f.classList.toggle("is-invalid", !valid);
    if (!valid && ok) f.focus();
    ok = ok && valid;
  });
  if (!ok) {
    msg.className = "form-msg err";
    msg.textContent = "Проверьте имя, телефон и согласие.";
    return;
  }
  msg.className = "form-msg ok";
  msg.textContent = "Спасибо! Администратор свяжется с вами. (Демо: заявка никуда не отправлена.)";
  form.reset();
});

document.querySelectorAll(".header-actions .search").forEach((form) => {
  const toggle = form.querySelector(".search-toggle");
  const field = form.querySelector(".search-field");
  toggle.addEventListener("click", () => {
    const open = !form.classList.contains("is-open");
    form.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    if (open) field.focus();
  });
});
document.querySelectorAll(".footer-search").forEach((f) => f.addEventListener("submit", (e) => e.preventDefault()));

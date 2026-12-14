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

// Ссылки на профили врачей в блоке «Наша команда» на страницах услуг
(async function linkServiceTeamCards() {
  const page = location.pathname.split("/").pop() || "index.html";

  if (page === "index.html" || page === "team.html") return;

  const teamGrid = document.querySelector("#team-grid");
  if (!teamGrid) return;

  try {
    const indexUrl = new URL("index.html", location.href);
    const response = await fetch(indexUrl);

    if (!response.ok) return;

    const indexHtml = await response.text();
    const indexDocument = new DOMParser().parseFromString(indexHtml, "text/html");
    const profileByPhoto = new Map();

    indexDocument.querySelectorAll("#team-grid .doctor").forEach((card) => {
      const image = card.querySelector(".doctor-photo img");
      const profileLink = card.querySelector("a.doctor-link");

      if (!image || !profileLink) return;

      const imagePath = new URL(image.getAttribute("src"), indexUrl).pathname;
      profileByPhoto.set(imagePath, profileLink.getAttribute("href"));
    });

    teamGrid.querySelectorAll(".doctor").forEach((card) => {
      if (card.querySelector("a.doctor-link")) return;

      const image = card.querySelector(".doctor-photo img");
      if (!image) return;

      const imagePath = new URL(image.getAttribute("src"), location.href).pathname;
      const profileHref = profileByPhoto.get(imagePath);
      if (!profileHref) return;

      const name = card.querySelector("h3")?.textContent.trim() || "враче";
      const link = document.createElement("a");

      link.className = "doctor-link";
      link.href = profileHref;
      link.setAttribute("aria-label", `Подробнее о враче ${name}`);

      card.prepend(link);
    });
  } catch (error) {
    console.warn("Не удалось добавить ссылки на профили врачей:", error);
  }
})();

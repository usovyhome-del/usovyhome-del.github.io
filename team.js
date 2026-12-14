const chips = [...document.querySelectorAll(".chip")];
const doctors = [...document.querySelectorAll(".doctor")];
const emptyState = document.getElementById("team-empty");
chips.forEach((chip) =>
  chip.addEventListener("click", () => {
    const key = chip.dataset.filter;
    chips.forEach((c) => {
      const on = c === chip;
      c.classList.toggle("is-active", on);
      c.setAttribute("aria-pressed", String(on));
    });
    let visible = 0;
    doctors.forEach((d) => {
      const show = key === "all" || d.dataset.specs.split(" ").includes(key);
      d.hidden = !show;
      if (show) visible++;
    });
    emptyState.hidden = visible > 0;
  })
);


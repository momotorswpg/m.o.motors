(() => {
  const form = document.getElementById("financeForm");
  const steps = [...form.querySelectorAll(".finance-step")];
  const labels = ["About you", "Address & employment", "Vehicle & review"];
  const heading = document.getElementById("financeStepTitle");
  const back = document.getElementById("stepBack");
  const next = document.getElementById("stepNext");
  let current = 0;

  function show(index, focus = true) {
    current = index;
    steps.forEach((step, i) => { step.hidden = i !== index; });
    heading.textContent = `Step ${index + 1} of 3 · ${labels[index]}`;
    back.hidden = index === 0;
    next.hidden = index === steps.length - 1;
    document.getElementById("submitFinance").hidden = !next.hidden;
    if (focus) heading.focus();
  }
  function advance() {
    const invalid = steps[current].querySelector("input:invalid, select:invalid, textarea:invalid");
    if (invalid) invalid.reportValidity();
    else show(current + 1);
  }
  next.onclick = advance;
  back.onclick = () => show(current - 1);
  form.addEventListener("keydown", event => {
    if (event.key === "Enter" && event.target.matches("input") && !next.hidden && !event.defaultPrevented) {
      event.preventDefault();
      advance();
    }
  });
  form.addEventListener("invalid", event => {
    const index = steps.indexOf(event.target.closest(".finance-step"));
    if (index >= 0 && steps[index].hidden) show(index, false);
  }, true);
  form.addEventListener("reset", () => show(0, false));
  show(0, false);
})();

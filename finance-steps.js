(() => {
  const form = document.getElementById("financeForm");
  const steps = [...form.querySelectorAll(".finance-step")];
  const labels = ["About you", "Address & employment", "Vehicle & review"];
  const heading = document.getElementById("financeStepTitle");
  const back = document.getElementById("stepBack");
  const next = document.getElementById("stepNext");
  let current = 0;
  let editing = false;
  const params = new URLSearchParams(location.search);
  for (const key of ["vehicle_price", "down_payment", "trade_value"]) {
    const value = params.get(key);
    if (value && /^\d+(\.\d{1,2})?$/.test(value)) form.elements[key].value = value;
  }
  if (+form.elements.trade_value.value > 0) form.elements.trade_in.value = "Yes";
  const review = document.createElement("section");
  review.className = "wide";
  form.querySelector(".consent-block").previousElementSibling.before(review);
  function updateReview() {
    review.replaceChildren();
    const title = document.createElement("h3");
    title.textContent = "Review your details";
    review.append(title);
    const groups = [
      ["Edit contact details", ["first_name","last_name","phone","email"]],
      ["Edit address & employment", ["address","city","province","postal_code","employer","occupation"]]
    ];
    groups.forEach(([label, keys], index) => {
      const line = document.createElement("p");
      line.textContent = keys.map(key => form.elements[key].value).filter(Boolean).join(" · ");
      if (index === 1 && form.elements.monthly_income.value) line.textContent += " · Gross monthly income $" + form.elements.monthly_income.value;
      const edit = document.createElement("button");
      edit.type = "button";
      edit.className = "btn";
      edit.textContent = label;
      edit.onclick = () => { editing = true; show(index); };
      review.append(line, edit);
    });
  }

  function show(index, focus = true) {
    current = index;
    if (index === 2) { editing = false; updateReview(); }
    next.textContent = editing ? "Return to review" : "Continue";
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
    else show(editing ? 2 : current + 1);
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
  form.addEventListener("reset", () => { editing = false; show(0, false); });
  show(0, false);
})();

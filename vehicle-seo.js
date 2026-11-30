(() => {
  const root = document.getElementById("vehicleDetail");
  if (!root) return;
  const update = () => {
    const heading = root.querySelector(".detail-title");
    if (!heading) return false;
    const specs = {};
    root.querySelectorAll(".stable-specs > div").forEach(row => {
      const label = row.querySelector("span")?.textContent.trim();
      const value = row.querySelector("b")?.textContent.trim();
      if (label && value) specs[label] = value;
    });
    if (!root.querySelector(".stable-description")) {
      const details = root.querySelector(".stable-details h2");
      const name = heading.textContent.trim();
      const mileage = specs.Odometer ? ` with ${specs.Odometer}` : "";
      const vin = specs.VIN ? ` VIN ${specs.VIN}.` : ".";
      const description = document.createElement("p");
      description.className = "stable-description";
      description.textContent = `View this ${name}${mileage} at M.O. Motors in Winnipeg${vin} Review its specifications, photos, price and available purchase options below.`;
      details?.after(description);
    }
    return true;
  };
  if (update()) return;
  const observer = new MutationObserver(() => { if (update()) observer.disconnect(); });
  observer.observe(root, { childList:true, subtree:true });
})();

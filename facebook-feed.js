const clean = value => String(value ?? "").replace(/[\s\x00-\x1f]+/g, " ").trim();
// EBlock VIN matches for legacy listings. Explicit inventory colours always win.
const legacyColours = new Map([
  ["1FMCU03789KC08649", "Gray"],
  ["3C6RR7KTXFG683317", "Black"],
  ["2C4RDGBGXGR151474", "Gray"]
]);
const bodyTypes = new Set("CONVERTIBLE COUPE CROSSOVER HATCHBACK MINIBUS MINIVAN MPV PICKUP ROADSTER SEDAN SUV TRUCK VAN WAGON OTHER".split(" "));
const dealer = {
  dealer_name: "M.O. Motors", dealer_phone: "12049634462",
  "address.addr1": "Unit 104, 420 Des Meurons St", "address.city": "Winnipeg",
  "address.region": "MB", "address.postal_code": "R2H 2N9", "address.country": "CA",
  latitude: "49.8859582", longitude: "-97.111259"
};
const fields = [
  "vehicle_id", "title", "description", "url", "make", "model", "year", "trim", "vin",
  "mileage.value", "mileage.unit", "body_style", "exterior_color", "state_of_vehicle",
  "price", "availability", "transmission", "fuel_type", "drivetrain", "custom_label_0", "custom_label_1", ...Object.keys(dealer),
  ...Array.from({length: 20}, (_, i) => "image[" + i + "].url")
];

function photoUrl(value) {
  try {
    const url = new URL(value);
    if (url.protocol === "https:" && !url.username && !url.password) return url.href;
  } catch { /* Ignore invalid photo entries. */ }
}

function csvCell(value) {
  const text = clean(value);
  const safe = /^[=+@-]/.test(text) && !/^-\d+\.\d+$/.test(text) ? "'" + text : text;
  return '"' + safe.replaceAll('"', '""') + '"';
}

function facebookVehicle(vehicle) {
  const vin = clean(vehicle.VIN).toUpperCase();
  const v = { ...vehicle, ExteriorColor: clean(vehicle.ExteriorColor) || legacyColours.get(vin) };
  // Auction and inventory fuel classifications disagree for this van.
  if (vin === "2C4RDGBGXGR151474" && v.FuelType === "Gasoline") v.FuelType = "";
  if (!["available", "active", "in stock"].includes(clean(v.Status).toLowerCase())) return null;
  const photos = [...new Set((v.vehicle_images || []).map(p => photoUrl(p.image_url)).filter(Boolean))].slice(0, 20);
  const body = clean(v.BodyStyle).toUpperCase();
  const missing = [];
  for (const key of ["Make", "Model", "ExteriorColor"]) {
    if (!clean(v[key])) missing.push(key);
  }
  if (!/^[1-9]\d{0,9}$/.test(v.id)) missing.push("id");
  if (!/^[A-HJ-NPR-Z0-9]{17}$/.test(vin)) missing.push("VIN");
  if (!/^\d{4}$/.test(v.Year) || v.Year < 1886 || v.Year > new Date().getFullYear() + 1) missing.push("Year");
  if (!bodyTypes.has(body)) missing.push("BodyStyle");
  if (!Number.isFinite(Number(v.Price)) || !(v.Price > 0)) missing.push("Price");
  if (!/^\d+$/.test(clean(v.Mileage))) missing.push("Mileage");
  if (!photos.length) missing.push("Photo");
  return { v, vin, photos, body, missing };
}

function facebookFeed(vehicles, origin, limit = Infinity) {
  const rows = [fields.join(",")];
  const skipped = [];
  for (const vehicle of vehicles) {
    if (rows.length - 1 >= limit) break;
    const candidate = facebookVehicle(vehicle);
    if (!candidate) continue;
    const { v, vin, photos, body, missing } = candidate;
    if (missing.length) {
      skipped.push({ id: v.id, missing });
      continue;
    }

    const title = [v.Year, v.Make, v.Model, v.Trim].map(clean).filter(Boolean).join(" ");
    const details = [v.ExteriorColor, v.Drivetrain, v.Transmission, v.FuelType].map(clean).filter(Boolean);
    const row = {
      vehicle_id: v.id, title, vin, make: v.Make, model: v.Model, year: v.Year, trim: v.Trim,
      description: title + " with " + Number(v.Mileage).toLocaleString("en-CA") + " km. " +
        details.join(", ") + ". Available at M.O. Motors in Winnipeg. View photos and book a test drive.",
      url: origin + "/vehicle.html?id=" + v.id,
      "mileage.value": v.Mileage, "mileage.unit": "KM",
      // Meta's native mileage token expands to "KILOMETERS". Keep a formatted
      // display value in a custom label so image templates can render "KM".
      custom_label_0: Number(v.Mileage).toLocaleString("en-CA") + " KM",
      // Keep a display-only price token available for image templates. Meta's
      // native price field may add the CA$ currency prefix automatically.
      custom_label_1: "$" + Number(v.Price).toLocaleString("en-CA", { maximumFractionDigits: 0 }),
      body_style: body, exterior_color: v.ExteriorColor, state_of_vehicle: "USED",
      price: Number(v.Price).toFixed(2) + " CAD", availability: "AVAILABLE",
      transmission: clean(v.Transmission).toUpperCase().match(/^(AUTOMATIC|MANUAL)$/)?.[0],
      fuel_type: clean(v.FuelType).toUpperCase().replace("PLUG-IN HYBRID", "PLUGIN_HYBRID").replace("FLEX FUEL", "FLEX")
        .match(/^(GASOLINE|DIESEL|HYBRID|ELECTRIC|PLUGIN_HYBRID|FLEX)$/)?.[0],
      drivetrain: clean(v.Drivetrain).toUpperCase().replace("4X4", "FOUR_WD").match(/^(AWD|FWD|RWD|FOUR_WD)$/)?.[0],
      ...dealer
    };
    photos.forEach((url, i) => { row["image[" + i + "].url"] = url; });
    rows.push(fields.map(field => csvCell(row[field])).join(","));
  }
  return { csv: rows.join("\r\n") + "\r\n", skipped };
}

module.exports = { facebookFeed, facebookVehicle };

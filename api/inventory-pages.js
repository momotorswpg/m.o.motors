const { readFile } = require("node:fs/promises");
const { join } = require("node:path");

const origin = "https://www.momotors.ca";
const endpoint = "https://dpsgtliddmdvfwjahkkq.supabase.co/rest/v1/Vehicles";
const publicKey = "sb_publishable_f-MRqpvq-FGsxQ7dBNIyKQ_r8MB1VM0";
const shoppingStatuses = new Set(["available", "in stock", "active", "coming soon", "pending"]);
const status = vehicle => String(vehicle.Status ?? "Available").trim().toLowerCase();
const escape = value => String(value).replace(/[&<>"']/g, c => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
})[c]);
const title = vehicle => [vehicle.Year, vehicle.Make, vehicle.Model].filter(Boolean).join(" ");
const listing = vehicle => "/vehicle.html?id=" + encodeURIComponent(vehicle.id);
const currency = new Intl.NumberFormat("en-CA", { style: "currency", currency: "CAD", minimumFractionDigits: 0 });

async function inventory(budget) {
  const url = new URL(endpoint);
  url.search = new URLSearchParams({
    select: budget ? "id,Status,Year,Make,Model,Price,Mileage" : "id,Status,vehicle_images(image_url)",
    order: "id.asc", limit: "250"
  });
  if (budget) {
    url.searchParams.set("and", "(Price.gt.0,Price.lt.10000)");
  } else {
    url.searchParams.set("vehicle_images.order", "is_primary.desc,sort_order.asc");
    url.searchParams.set("vehicle_images.limit", "1");
  }
  const vehicles = [];
  const signal = AbortSignal.timeout(8000);
  // Follow the last ID even if the database caps responses below our requested page size.
  while (true) {
    const response = await fetch(url, { headers: { apikey: publicKey }, signal });
    if (!response.ok) throw new Error("Inventory returned " + response.status);
    const rows = await response.json();
    if (!rows.length) return vehicles;
    for (const row of rows) {
      if (shoppingStatuses.has(status(row)) || (!budget && status(row) === "sold")) vehicles.push(row);
    }
    url.searchParams.set("id", "gt." + rows.at(-1).id);
  }
}

function budgetSection(vehicles) {
  vehicles.sort((a, b) => a.Price - b.Price || a.id - b.id);
  const cards = vehicles.map(v => {
    const details = [currency.format(v.Price)];
    if (v.Mileage != null) details.push(Number(v.Mileage).toLocaleString("en-CA") + " km");
    if (["pending", "coming soon"].includes(status(v))) details.push("Coming soon");
    return '<a class="guide-link-card" href="' + listing(v) + '"><strong>' + escape(title(v)) +
      "</strong><span>" + details.join(" · ") + "</span></a>";
  });
  const body = cards.length ? '<div class="guide-links">' + cards.join("") + "</div>" :
    '<p>No vehicles are currently listed under $10,000. <a href="/inventory.html">Browse all available vehicles</a>.</p>';
  return "<section><h2>Current vehicles under $10,000</h2>" + body + "</section>";
}

function sitemap(template, vehicles) {
  const first = template.indexOf("  <!-- Current and recently sold inventory pages.");
  if (first < 0) throw new Error("Missing vehicle sitemap marker");
  const entries = vehicles.map(v => {
    const photo = v.vehicle_images?.[0]?.image_url;
    const image = photo && /^https?:\/\//i.test(photo)
      ? "<image:image><image:loc>" + escape(photo) + "</image:loc></image:image>" : "";
    return "  <url><loc>" + origin + listing(v) + "</loc>" + image + "</url>";
  });
  return template.slice(0, first) + entries.join("\n") + "\n</urlset>\n";
}

module.exports = async function inventoryPage(req, res) {
  const view = req.query.view;
  if (!["budget", "sitemap"].includes(view)) return res.status(404).end();
  const budget = view === "budget";
  const name = budget ? "used-cars-under-10000-winnipeg.html" : "sitemap.xml";
  const template = await readFile(join(process.cwd(), name), "utf8");
  res.setHeader("Content-Type", budget ? "text/html; charset=utf-8" : "application/xml; charset=utf-8");
  try {
    const vehicles = await inventory(budget);
    const body = budget ? template.replace("<!-- current-budget-listings -->", () => budgetSection(vehicles))
      : sitemap(template, vehicles);
    res.setHeader("Cache-Control", "public, max-age=0, must-revalidate");
    res.setHeader("Vercel-CDN-Cache-Control", "s-maxage=60");
    return res.status(200).send(body);
  } catch (error) {
    console.error("Inventory page unavailable:", error.message);
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("Retry-After", "60");
    return res.status(503).send(template);
  }
};

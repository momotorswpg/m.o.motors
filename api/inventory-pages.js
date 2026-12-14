const { readFile } = require("node:fs/promises");
const { join } = require("node:path");
const { thumbnail } = require("../vehicle-images");
const { facebookFeed } = require("../facebook-feed");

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
const featuredRank = v => Number(v.featured_order) > 0 ? Number(v.featured_order) : Infinity;
const compareFeatured = (a, b) => featuredRank(a) - featuredRank(b) ||
  String(b.created_at || "").localeCompare(String(a.created_at || "")) || b.id - a.id;

async function inventory(view) {
  const budget = view === "budget" || view === "suvBudget";
  const url = new URL(endpoint);
  url.search = new URLSearchParams({
    select: view === "sitemap" ? "id,Status,vehicle_images(image_url)" : "id,Status,Year,Make,Model,Price,Mileage,BodyStyle",
    order: "id.asc", limit: "250"
  });
  if (view === "facebook" || view === "facebookFeatured") {
    url.searchParams.set("select", "id,Status,VIN,Year,Make,Model,Trim,Price,Mileage,BodyStyle,ExteriorColor,Transmission,FuelType,Drivetrain,featured_order,created_at,vehicle_images(image_url)");
    if (view === "facebookFeatured") url.searchParams.set("Featured", "eq.true");
    url.searchParams.set("vehicle_images.order", "is_primary.desc.nullslast,sort_order.asc");
    url.searchParams.set("vehicle_images.limit", "20");
    url.searchParams.set("or", "(Status.ilike.available,Status.ilike.in stock,Status.ilike.active)");
  } else if (view === "home") {
    url.searchParams.set("Featured", "eq.true");
    url.searchParams.set("select", "id,Year,Make,Model,Price,Mileage,Status,featured_order,created_at,vehicle_images(image_url)");
    url.searchParams.set("vehicle_images.order", "is_primary.desc,sort_order.asc");
    url.searchParams.set("vehicle_images.limit", "1");
  } else if (budget) {
    url.searchParams.set("and", "(Price.gt.0,Price.lt.10000)");
    if (view === "suvBudget") url.searchParams.set("BodyStyle", "ilike.SUV");
  } else if (view === "sitemap") {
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
    if (!Array.isArray(rows)) throw new Error("Invalid inventory response");
    if (!rows.length) return vehicles;
    for (const row of rows) {
      if (shoppingStatuses.has(status(row)) || (view === "sitemap" && status(row) === "sold")) vehicles.push(row);
    }
    url.searchParams.set("id", "gt." + rows.at(-1).id);
  }
}

function budgetSection(vehicles, suvOnly) {
  const category = suvOnly ? "SUVs" : "vehicles";
  vehicles.sort((a, b) => a.Price - b.Price || a.id - b.id);
  const cards = vehicles.map(v => {
    const details = [currency.format(v.Price)];
    if (v.BodyStyle) details.push(escape(v.BodyStyle));
    if (v.Mileage != null) details.push(Number(v.Mileage).toLocaleString("en-CA") + " km");
    if (["pending", "coming soon"].includes(status(v))) details.push("Coming soon");
    return '<div class="guide-link-card"><strong><a href="' + listing(v) + '">' + escape(title(v)) +
      '</a></strong><span>' + details.join(" · ") + '</span><p><a href="/booking?vehicle=' +
      encodeURIComponent(v.id) + '" aria-label="Book a test drive for ' + escape(title(v)) + '">Book a test drive</a></p></div>';
  });
  const body = cards.length ? '<div class="guide-links">' + cards.join("") + "</div>" :
    '<p>No ' + category + ' are currently listed under $10,000. <a href="/inventory.html">Browse all available vehicles</a>.</p>';
  return "<section><h2>Current " + category + " under $10,000</h2>" + body + "</section>";
}

function inventoryHtml(template, vehicles) {
  const cards = vehicles.slice().reverse().map(v => {
    const price = Number(v.Price) > 0 ? currency.format(v.Price) : "Contact for price";
    const mileage = v.Mileage == null ? "" : Number(v.Mileage).toLocaleString("en-CA") + " km";
    const label = ["pending", "coming soon"].includes(status(v)) ? "Coming soon" : "Available";
    return '<article class="vehicle-card" data-initial-listing><div class="vehicle-info"><p class="vehicle-year">' + label +
      '</p><h3><a class="vehicle-title-link" href="' + listing(v) + '">' + escape(title(v)) +
      '</a></h3><div class="vehicle-meta">' + mileage + '</div><div class="price-finance"><strong>' + price + '</strong></div></div></article>';
  });
  return template.replace('id="inventoryCount">Loading inventory…', 'id="inventoryCount">' + vehicles.length + (vehicles.length === 1 ? " vehicle" : " vehicles"))
    .replace('<div class="inventory-loading">Loading available inventory…</div>', () => cards.join("") || '<p>No vehicles are currently available.</p>');
}

function homepageHtml(template, vehicles) {
  const cards = vehicles.sort(compareFeatured).slice(0, 6).map(v => {
    const name = escape(title(v));
    const href = listing(v);
    const photo = v.vehicle_images?.[0]?.image_url;
    const label = ["pending", "coming soon"].includes(status(v)) ? "Coming soon" : "Featured vehicle";
    const price = Number(v.Price) > 0 ? currency.format(v.Price) : "Contact for price";
    const image = /^https?:\/\//i.test(photo || "") ? '<a class="vehicle-image-link" href="' + href +
      '"><img src="' + escape(thumbnail(photo)) + '" data-original-src="' + escape(photo) + '" alt="' + name +
      '" loading="lazy" width="720" height="480"></a>' : '<span>Photo coming soon</span>';
    const mileage = v.Mileage == null ? "" : Number(v.Mileage).toLocaleString("en-CA") + " km";
    return '<article class="vehicle-card featured-card" data-initial-listing><div class="vehicle-image">' + image +
      '</div><div class="vehicle-info"><p class="vehicle-year">' + label + '</p><h3><a class="vehicle-title-link" href="' +
      href + '">' + name + '</a></h3><div class="vehicle-meta">' + mileage + '</div><div class="price-row"><strong>' +
      price + '</strong><a href="/booking?vehicle=' + encodeURIComponent(v.id) + '">Book Test Drive</a></div></div></article>';
  });
  return template.replace('<div class="inventory-loading">Loading our featured vehicles…</div>', () =>
    cards.join("") || '<p>No featured vehicles yet. <a href="/inventory.html">Browse inventory</a>.</p>');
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

async function vehiclePage(id, res) {
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  const missing = () => res.status(404).send('<title>Vehicle unavailable | M.O. Motors</title><h1>Vehicle unavailable</h1><a href="/inventory.html">Browse inventory</a>');
  if (typeof id !== "string" || !/^[1-9]\d{0,9}$/.test(id) || Number(id) > 2147483647) return missing();
  try {
    const url = new URL(endpoint);
    url.search = new URLSearchParams({
      id: "eq." + id, select: "id,Year,Make,Model,Trim,Price,Mileage,Status,vehicle_images(image_url)",
      "vehicle_images.order": "is_primary.desc,sort_order.asc", "vehicle_images.limit": "1"
    });
    const response = await fetch(url, { headers: { apikey: publicKey }, signal: AbortSignal.timeout(8000) });
    if (!response.ok) throw new Error("Inventory returned " + response.status);
    const [v] = await response.json();
    if (!v || (!shoppingStatuses.has(status(v)) && status(v) !== "sold")) return missing();
    const canonical = origin + listing(v);
    const name = [title(v), v.Trim].filter(Boolean).join(" ");
    const sold = status(v) === "sold";
    const upcoming = ["pending", "coming soon"].includes(status(v));
    const label = sold ? "Sold" : upcoming ? "Coming soon" : "Available";
    const price = Number(v.Price) > 0 ? currency.format(v.Price) : "";
    const details = [label, price, v.Mileage != null ? Number(v.Mileage).toLocaleString("en-CA") + " km" : ""].filter(Boolean).join(" · ");
    const heading = name + (sold ? " (Sold)" : upcoming ? " (Coming Soon)" : " for Sale") + " in Winnipeg | M.O. Motors";
    const photo = v.vehicle_images?.[0]?.image_url;
    const image = /^https?:\/\//i.test(photo || "") ? photo : "";
    const description = name + " at M.O. Motors in Winnipeg. " + details + ".";
    const schema = {
      "@context": "https://schema.org", "@type": "Vehicle", "@id": canonical + "#vehicle", name, url: canonical,
      image: image || undefined, brand: { "@type": "Brand", name: v.Make }, model: v.Model,
      offers: price ? { "@type": "Offer", url: canonical, priceCurrency: "CAD", price: Number(v.Price),
        availability: "https://schema.org/" + (sold ? "OutOfStock" : upcoming ? "PreOrder" : "InStock") } : undefined
    };
    const meta = '<title>' + escape(heading) + '</title><meta name="description" content="' + escape(description) +
      '"><link rel="canonical" href="' + canonical + '"><meta property="og:title" content="' + escape(heading) +
      '"><meta property="og:description" content="' + escape(description) + '"><meta property="og:url" content="' + canonical +
      '">' + (image ? '<meta property="og:image" content="' + escape(image) + '">' : '') +
      '<script type="application/ld+json" id="vehicleProductSchema">' + JSON.stringify(schema).replace(/</g, "\\u003c") + '</script>';
    const metaVehicle = !sold && !upcoming ? '<meta name="mo-meta-vehicle" content="' + id + '">' : "";
    const body = '<section data-listing-summary><h1>' + escape(name) + '</h1><p>' + escape(details) + '</p>' +
      (image ? '<img src="' + escape(image) + '" alt="' + escape(name) + '" style="max-width:100%;height:auto">' : '') + '</section>';
    const template = await readFile(join(process.cwd(), "vehicle.html"), "utf8");
    const html = template.replace(/<title>[^<]*<\/title><meta name="description"[^>]*>/, () => meta + metaVehicle)
      .replace('<div class="inventory-loading">Loading vehicle…</div>', () => body);
    res.setHeader("Vercel-CDN-Cache-Control", "s-maxage=60");
    return res.status(200).send(html);
  } catch (error) {
    console.error("Vehicle page unavailable:", error.message);
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("Retry-After", "60");
    return res.status(503).send('<title>Vehicle temporarily unavailable</title><p>Please try this listing again shortly.</p><a href="/inventory.html">Browse inventory</a>');
  }
}

module.exports = async function inventoryPage(req, res) {
  const view = req.query.view;
  if (view === "facebook" || view === "facebookFeatured") {
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("X-Robots-Tag", "noindex");
    try {
      const vehicles = await inventory(view);
      const featured = view === "facebookFeatured";
      const { csv, skipped } = facebookFeed(featured ? vehicles.sort(compareFeatured) : vehicles, origin, featured ? 6 : Infinity);
      if (skipped.length) console.warn("Facebook feed exclusions", skipped);
      res.setHeader("Content-Type", "text/csv; charset=utf-8");
      res.setHeader("Content-Disposition", 'attachment; filename="' + (featured ? "facebook-featured.csv" : "facebook-inventory.csv") + '"');
      return res.status(200).send(csv);
    } catch (error) {
      console.error("Facebook inventory unavailable:", error.message);
      return res.status(503).send("Inventory temporarily unavailable");
    }
  }
  if (view === "vehicle") return vehiclePage(req.query.id, res);
  const templates = {home:"index.html", budget:"used-cars-under-10000-winnipeg.html", suvBudget:"used-suvs-winnipeg.html", inventory:"inventory.html", sitemap:"sitemap.xml"};
  if (!Object.hasOwn(templates, view)) return res.status(404).end();
  const budget = view === "budget" || view === "suvBudget";
  const name = templates[view];
  const template = await readFile(join(process.cwd(), name), "utf8");
  res.setHeader("Content-Type", view === "sitemap" ? "application/xml; charset=utf-8" : "text/html; charset=utf-8");
  const filters = ["q","make","model","body","drive","fuel","price","stock","yearMin","yearMax","mileage","sort"];
  if (view === "inventory" && filters.some(key => key in req.query)) return res.status(200).send(template);
  try {
    const vehicles = await inventory(view);
    const body = budget ? template.replace("<!-- current-budget-listings -->", () => budgetSection(vehicles, view === "suvBudget"))
      : view === "home" ? homepageHtml(template, vehicles)
      : view === "inventory" ? inventoryHtml(template, vehicles) : sitemap(template, vehicles);
    res.setHeader("Cache-Control", "public, max-age=0, must-revalidate");
    res.setHeader("Vercel-CDN-Cache-Control", "s-maxage=60");
    return res.status(200).send(body);
  } catch (error) {
    console.error("Inventory page unavailable:", error.message);
    res.setHeader("Cache-Control", "no-store");
    if (view === "home") return res.status(200).send(template);
    res.setHeader("Retry-After", "60");
    return res.status(503).send(template);
  }
};

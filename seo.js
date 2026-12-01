(() => {
  const site = "https://www.momotors.ca";
  const path = location.pathname.split("/").pop() || "index.html";
  const pages = {
    "index.html": ["M.O. Motors | Winnipeg Used Car Dealership", "Shop affordable used cars, SUVs, trucks and vans in Winnipeg at M.O. Motors. Browse current prices and photos, value your trade or book a test drive."],
    "inventory.html": ["Used Cars for Sale in Winnipeg | M.O. Motors", "Shop used cars, SUVs, trucks and vans for sale in Winnipeg at M.O. Motors. Compare current prices, photos, mileage and payment estimates online."],
    "vehicle.html": ["Used Vehicle for Sale in Winnipeg | M.O. Motors", "View pricing, photos, specifications and purchase options for this pre-owned vehicle at M.O. Motors in Winnipeg."],
    "pre-approval.html": ["Used Car Financing Pre-Approval Winnipeg | M.O. Motors", "Apply online for used vehicle financing pre-approval in Winnipeg. M.O. Motors offers a simple application for a range of credit situations."],
    "payment-estimator.html": ["Used Car Payment Calculator Winnipeg | M.O. Motors", "Estimate payments for a used vehicle in Winnipeg. Adjust the vehicle price, down payment, trade-in, term, rate, fees and warranty."],
    "warranty.html": ["Used Vehicle Warranty Options Winnipeg | M.O. Motors", "Explore optional protection plans for used cars, SUVs, trucks, vans and electric vehicles available through M.O. Motors in Winnipeg."],
    "trade-in.html": ["Sell or Trade Your Car in Winnipeg | M.O. Motors", "Request an offer to sell, trade or consign your vehicle with M.O. Motors in Winnipeg. Submit your vehicle details online."],
    "book-test-drive.html": ["Book a Used Vehicle Test Drive Winnipeg | M.O. Motors", "Book a test drive for a used car, SUV, truck or van at M.O. Motors in Winnipeg."],
    "vehicle-sourcing.html": ["Used Vehicle Sourcing Service Winnipeg | M.O. Motors", "Tell M.O. Motors what used vehicle you want and let our Winnipeg dealership search its dealer and auction network for suitable options."],
    "service-repairs.html": ["Vehicle Service and Repair Referrals Winnipeg | M.O. Motors", "Request an estimate for common vehicle maintenance and repairs through M.O. Motors and its Winnipeg service partner."],
    "referral.html": ["Customer Referral Rewards | M.O. Motors Winnipeg", "Refer a friend or family member shopping for a used vehicle in Winnipeg and register the referral with M.O. Motors."],
    "financing.html": ["Used Car Financing Winnipeg | M.O. Motors", "Explore used vehicle financing options and apply for pre-approval with M.O. Motors in Winnipeg."],
    "used-car-buying-guide-winnipeg.html": ["Used Car Buying Guide for Winnipeg | M.O. Motors", "A practical Winnipeg used-car buying guide covering vehicle history, inspections, winter readiness, financing, warranties and test drives."],
    "used-suvs-under-15000-winnipeg.html": ["Used SUVs Under $15,000 in Winnipeg | Buying Guide", "Shopping for a used SUV under $15,000 in Winnipeg? Compare mileage, condition, winter features, ownership costs and financing before choosing."],
    "used-cars-under-10000-winnipeg.html": ["Used Cars Under $10,000 in Winnipeg | M.O. Motors", "Browse used cars under $10,000 at M.O. Motors in Winnipeg. Compare prices, mileage and photos, then book a test drive at our Des Meurons Street dealership."],
    "affordable-used-cars-winnipeg.html": ["Affordable Used Cars in Winnipeg | M.O. Motors", "Shop affordable used cars, SUVs, vans and trucks in Winnipeg. Compare current vehicles under $10,000 and from $10,000 to $15,000 at M.O. Motors."],
    "winter-beaters-winnipeg.html": ["Winter Beaters for Sale in Winnipeg | M.O. Motors", "Shop affordable winter beaters and cheap used cars in Winnipeg. Compare current vehicles, cold-weather basics and practical winter buying tips."],
    "used-suvs-winnipeg.html": ["Used SUVs for Sale in Winnipeg | M.O. Motors", "Shop used SUVs for sale in Winnipeg. Compare current SUV prices, photos, mileage, drivetrain and practical buying considerations."],
    "used-trucks-winnipeg.html": ["Used Trucks for Sale in Winnipeg | M.O. Motors", "Shop used pickup trucks for sale in Winnipeg. Compare current truck prices, photos, mileage, drivetrain and practical buying considerations."],
    "used-minivans-winnipeg.html": ["Used Minivans for Sale in Winnipeg | M.O. Motors", "Shop used minivans and family vans for sale in Winnipeg. Compare current prices, photos, seating, mileage and practical features."],
    "contact.html": ["Contact M.O. Motors | Winnipeg Used Car Dealership", "Contact M.O. Motors at Unit 104, 420 Des Meurons St in Winnipeg. Call 204-963-4462, get directions, browse used vehicles or book a test drive."]
  };
  const page = pages[path];
  if (!page) return;

  const ensureMeta = (selector, attributes) => {
    let node = document.head.querySelector(selector);
    if (!node) {
      node = document.createElement("meta");
      document.head.appendChild(node);
    }
    Object.entries(attributes).forEach(([name, value]) => node.setAttribute(name, value));
    return node;
  };
  const ensureLink = (rel, href) => {
    let node = document.head.querySelector(`link[rel="${rel}"]`);
    if (!node) {
      node = document.createElement("link");
      node.rel = rel;
      document.head.appendChild(node);
    }
    node.href = href;
  };
  const canonicalPath = path === "index.html" ? "/" : `/${path}`;
  const canonical = `${site}${canonicalPath}${path === "vehicle.html" && new URLSearchParams(location.search).get("id") ? `?id=${encodeURIComponent(new URLSearchParams(location.search).get("id"))}` : ""}`;
  if (path === "vehicle.html" && document.querySelector("[data-listing-summary]")) {
    page[0] = document.title;
    page[1] = document.querySelector('meta[name="description"]').content;
  }
  document.title = page[0];
  ensureMeta('meta[name="description"]', { name:"description", content:page[1] });
  ensureMeta('meta[name="robots"]', { name:"robots", content:"index,follow,max-image-preview:large" });
  ensureMeta('meta[property="og:type"]', { property:"og:type", content:path === "vehicle.html" ? "product" : "website" });
  ensureMeta('meta[property="og:site_name"]', { property:"og:site_name", content:"M.O.Motors" });
  ensureMeta('meta[property="og:title"]', { property:"og:title", content:page[0] });
  ensureMeta('meta[property="og:description"]', { property:"og:description", content:page[1] });
  ensureMeta('meta[property="og:url"]', { property:"og:url", content:canonical });
  const socialImage = `${site}/mo-motors-social-share.png?v=1`;
  ensureMeta('meta[property="og:image"]', { property:"og:image", content:socialImage });
  ensureMeta('meta[property="og:image:type"]', { property:"og:image:type", content:"image/png" });
  ensureMeta('meta[property="og:image:width"]', { property:"og:image:width", content:"1200" });
  ensureMeta('meta[property="og:image:height"]', { property:"og:image:height", content:"630" });
  ensureMeta('meta[name="twitter:card"]', { name:"twitter:card", content:"summary_large_image" });
  ensureMeta('meta[name="twitter:title"]', { name:"twitter:title", content:page[0] });
  ensureMeta('meta[name="twitter:description"]', { name:"twitter:description", content:page[1] });
  ensureMeta('meta[name="twitter:image"]', { name:"twitter:image", content:socialImage });
  ensureLink("canonical", canonical);

  const localBusiness = {
    "@context":"https://schema.org",
    "@type":"AutoDealer",
    "@id":`${site}/#dealership`,
    name:"M.O. Motors",
    url:`${site}/`,
    logo:`${site}/mo-motors-logo.png`,
    image:`${site}/mo-motors-logo.png`,
    telephone:"+1-204-963-4462",
    email:"momotorswpg@gmail.com",
    priceRange:"$$",
    hasMap:"https://share.google/PErWD86BbGRDqupQl",
    address:{"@type":"PostalAddress",streetAddress:"Unit 104, 420 Des Meurons St",addressLocality:"Winnipeg",addressRegion:"MB",postalCode:"R2H 2N9",addressCountry:"CA"},
    areaServed:{"@type":"City",name:"Winnipeg"},
    contactPoint:{"@type":"ContactPoint",telephone:"+1-204-963-4462",contactType:"sales",areaServed:"CA",availableLanguage:"English"},
    openingHoursSpecification:[{"@type":"OpeningHoursSpecification",dayOfWeek:["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"],opens:"12:00",closes:"18:00"}],
    sameAs:[
      "https://www.google.com/maps/place/M.O.+Motors/data=!4m2!3m1!1s0x0:0xd2d181aaae856edf",
      "https://www.autotrader.ca/dealers/63572103",
      "https://www.facebook.com/profile.php?id=61595889765047",
      "https://www.instagram.com/Momotorswpg"
    ]
  };
  let schema = document.getElementById("localBusinessSchema");
  if (!schema) {
    schema = document.createElement("script");
    schema.id = "localBusinessSchema";
    schema.type = "application/ld+json";
    document.head.appendChild(schema);
  }
  schema.textContent = JSON.stringify(localBusiness);

  let websiteSchema = document.getElementById("websiteSchema");
  if (!websiteSchema) {
    websiteSchema = document.createElement("script");
    websiteSchema.id = "websiteSchema";
    websiteSchema.type = "application/ld+json";
    document.head.appendChild(websiteSchema);
  }
  websiteSchema.textContent = JSON.stringify({
    "@context":"https://schema.org",
    "@type":"WebSite",
    "@id":`${site}/#website`,
    url:`${site}/`,
    name:"M.O.Motors",
    alternateName:["M.O. Motors","M.O Motors Winnipeg","M.O. Motors Winnipeg"],
    publisher:{"@id":`${site}/#dealership`},
    inLanguage:"en-CA"
  });

  const pageTypes = {
    "inventory.html": ["CollectionPage", "Used Cars for Sale in Winnipeg"],
    "pre-approval.html": ["WebPage", "Used Car Financing Pre-Approval"],
    "payment-estimator.html": ["WebApplication", "Used Car Payment Calculator"],
    "warranty.html": ["Service", "Used Vehicle Warranty Options"],
    "trade-in.html": ["Service", "Sell, Trade or Consign a Vehicle"],
    "book-test-drive.html": ["Service", "Book a Used Vehicle Test Drive"],
    "vehicle-sourcing.html": ["Service", "Used Vehicle Sourcing Service"],
    "service-repairs.html": ["Service", "Vehicle Service and Repair Referrals"],
    "referral.html": ["Service", "Customer Referral Rewards"],
    "used-car-buying-guide-winnipeg.html": ["Article", "Used Car Buying Guide for Winnipeg"],
    "used-suvs-under-15000-winnipeg.html": ["Article", "Used SUVs Under $15,000 in Winnipeg"],
    "used-cars-under-10000-winnipeg.html": ["CollectionPage", "Used Cars Under $10,000 in Winnipeg"],
    "affordable-used-cars-winnipeg.html": ["CollectionPage", "Affordable Used Cars in Winnipeg"],
    "winter-beaters-winnipeg.html": ["CollectionPage", "Winter Beaters for Sale in Winnipeg"],
    "used-suvs-winnipeg.html": ["CollectionPage", "Used SUVs for Sale in Winnipeg"],
    "used-trucks-winnipeg.html": ["CollectionPage", "Used Trucks for Sale in Winnipeg"],
    "used-minivans-winnipeg.html": ["CollectionPage", "Used Minivans for Sale in Winnipeg"],
    "contact.html": ["ContactPage", "Contact M.O. Motors in Winnipeg"]
  };
  const pageType = pageTypes[path];
  if (pageType) {
    const pageSchema = {
      "@context":"https://schema.org",
      "@type":pageType[0],
      "@id":`${canonical}#page`,
      url:canonical,
      name:pageType[1],
      description:page[1],
      isPartOf:{"@id":`${site}/#website`},
      provider:{"@id":`${site}/#dealership`},
      areaServed:{"@type":"City",name:"Winnipeg"}
    };
    if (pageType[0] === "WebApplication") {
      pageSchema.applicationCategory = "FinanceApplication";
      pageSchema.operatingSystem = "Any";
      pageSchema.offers = {"@type":"Offer",price:"0",priceCurrency:"CAD"};
    }
    if (pageType[0] === "Article") {
      pageSchema.headline = pageType[1];
      pageSchema.mainEntityOfPage = canonical;
      pageSchema.author = {"@id":`${site}/#dealership`};
      pageSchema.publisher = {"@id":`${site}/#dealership`};
    }
    const pageSchemaNode = document.createElement("script");
    pageSchemaNode.id = "pageSchema";
    pageSchemaNode.type = "application/ld+json";
    pageSchemaNode.textContent = JSON.stringify(pageSchema);
    document.head.appendChild(pageSchemaNode);

    const breadcrumb = document.createElement("script");
    breadcrumb.id = "breadcrumbSchema";
    breadcrumb.type = "application/ld+json";
    breadcrumb.textContent = JSON.stringify({
      "@context":"https://schema.org",
      "@type":"BreadcrumbList",
      itemListElement:[
        {"@type":"ListItem",position:1,name:"Home",item:`${site}/`},
        {"@type":"ListItem",position:2,name:pageType[1],item:canonical}
      ]
    });
    document.head.appendChild(breadcrumb);
  }

  const faqByPage = {
    "inventory.html":[
      ["Can I book a test drive without selecting a vehicle?","Yes. You can reserve an available time first and discuss suitable vehicles when the M.O. Motors team follows up."],
      ["Are prices and availability updated online?","The inventory displays the latest information available from the M.O. Motors dealership database. Vehicles can sell or change status, so contact the dealership to confirm availability before travelling."],
      ["Can I trade in or sell my current vehicle?","Yes. Use the online trade-in form to request a trade, sale or consignment review."],
      ["What if I cannot find the make or model I want?","Submit a vehicle sourcing request with your preferred makes, models, budget, mileage and features."]
    ],
    "used-car-buying-guide-winnipeg.html":[
      ["Should I get a pre-purchase inspection?","It is a sensible step whenever you want an independent assessment of a used vehicle's current mechanical condition."],
      ["Can I test drive without choosing a vehicle online?","Yes. You can reserve a time first and discuss suitable vehicles when the M.O. Motors team contacts you."],
      ["Can I estimate financing before applying?","Yes. The payment estimator can show illustrative payments, but final rates and terms depend on lender approval and the completed deal."]
    ],
    "used-suvs-under-15000-winnipeg.html":[
      ["Is AWD required for Winnipeg winters?","AWD can help with acceleration, but tires remain critical for braking and steering. Choose based on your driving needs and total ownership cost."],
      ["Is an older SUV with high kilometres worth considering?","It can be, depending on condition, maintenance and price. Review the vehicle history and consider an independent inspection."],
      ["Can M.O. Motors look for a specific SUV?","Yes. Submit your preferred makes, models, budget, mileage and must-have features through the vehicle sourcing form."]
    ],
    "used-cars-under-10000-winnipeg.html":[
      ["Are there currently vehicles under $10,000?","Use the live under-$10,000 inventory filter for current availability and pricing. Inventory can change when vehicles arrive or sell."],
      ["Can I book a test drive before choosing a vehicle?","Yes. You can reserve a time without selecting a specific vehicle, then discuss suitable choices with the M.O. Motors team."],
      ["Can I trade in my current vehicle?","Yes. Submit your vehicle information through the sell-or-trade form so the M.O. Motors team can review it."],
      ["Does every vehicle qualify for financing or warranty coverage?","No. Financing and protection-plan availability depend on the specific vehicle and provider or lender approval. Confirm the available options for the vehicle you are considering."]
    ],
    "affordable-used-cars-winnipeg.html":[
      ["Can I trade in a vehicle toward an affordable car?","Yes. Submit your vehicle details through the trade-in form so the M.O. Motors team can review it."],
      ["Can I reserve a test drive without choosing a vehicle?","Yes. Book a time first and discuss suitable vehicles when the M.O. Motors team follows up."],
      ["What if the vehicle I want is not currently listed?","Submit a vehicle sourcing request with your preferred budget, makes, models and features."]
    ],
    "winter-beaters-winnipeg.html":[
      ["Do you have winter beaters available now?","Inventory changes frequently. Use the live affordable-vehicle filter to see current prices and photos, then contact M.O. Motors to confirm availability."],
      ["Can a cheap used car still be reliable in winter?","It can be, depending on its present condition, maintenance and tires. Age or price alone cannot confirm reliability, so inspect and test-drive the specific vehicle."],
      ["Are winter tires more important than AWD?","Winter tires improve braking, steering and traction. AWD can help acceleration, but every drivetrain still relies on its tires for grip."],
      ["What if there are no suitable beaters listed?","Submit a vehicle-sourcing request with your budget and requirements. The team can contact you when a suitable option is found."]
    ],
    "used-suvs-winnipeg.html":[
      ["What used SUVs are available now?","Use the live SUV inventory filter for current prices, photos and availability."],
      ["Can I book a test drive without selecting an SUV?","Yes. Reserve a time first and discuss suitable SUVs when the M.O. Motors team follows up."],
      ["Can M.O. Motors find a specific SUV?","Yes. Submit a vehicle-sourcing request with your preferred makes, models, budget and features."]
    ],
    "used-trucks-winnipeg.html":[
      ["What used trucks are available now?","Use the live truck inventory filter for current prices, photos and availability."],
      ["Can you confirm towing capacity?","Towing capacity depends on the exact engine, drivetrain, axle ratio, cab, box and equipment. Confirm the specifications for the individual truck before towing."],
      ["Can M.O. Motors source a specific pickup?","Yes. Submit your preferred budget, cab, box, drivetrain and towing needs through the vehicle-sourcing form."]
    ],
    "used-minivans-winnipeg.html":[
      ["What used minivans are available now?","Use the live minivan inventory filter for current prices, photos and availability."],
      ["Can I test all the seating configurations?","Yes. A useful test drive should include checking the doors, seats, cargo area and features you plan to use."],
      ["Can M.O. Motors find a specific family van?","Yes. Submit your seating, budget, mileage and feature requirements through the vehicle-sourcing form."]
    ]
  };
  const pageFaqs=faqByPage[path];
  if(pageFaqs){
    const faq=document.createElement("script");
    faq.id="faqSchema";
    faq.type="application/ld+json";
    faq.textContent=JSON.stringify({
      "@context":"https://schema.org",
      "@type":"FAQPage",
      mainEntity:pageFaqs.map(([name,text])=>({"@type":"Question",name,acceptedAnswer:{"@type":"Answer",text}}))
    });
    document.head.appendChild(faq);
  }

  window.updateVehicleSeo = (vehicle, photos = []) => {
    const name = [vehicle.Year, vehicle.Make, vehicle.Model, vehicle.Trim].filter(Boolean).join(" ");
    const status=String(vehicle.Status || "").trim().toLowerCase();
    const suffix = status === "sold" ? " (Sold)" : ["coming soon","pending"].includes(status) ? " (Coming Soon)" : " for Sale";
    const title = `${name}${suffix} in Winnipeg | M.O. Motors`;
    const mileage = vehicle.Mileage ? ` with ${Number(vehicle.Mileage).toLocaleString("en-CA")} km` : "";
    const description = `View this ${name}${mileage} at M.O. Motors in Winnipeg. See photos, specifications, price and financing options.`;
    document.title = title;
    ensureMeta('meta[name="description"]', { name:"description", content:description });
    ensureMeta('meta[property="og:title"]', { property:"og:title", content:title });
    ensureMeta('meta[property="og:description"]', { property:"og:description", content:description });
    if (photos[0]?.image_url) ensureMeta('meta[property="og:image"]', { property:"og:image", content:photos[0].image_url });
    const product = document.createElement("script");
    product.id = "vehicleProductSchema";
    product.type = "application/ld+json";
    const availability=status === "sold" ? "https://schema.org/OutOfStock" : ["coming soon","pending"].includes(status) ? "https://schema.org/PreOrder" : "https://schema.org/InStock";
    const engineName=[vehicle.EngineSize,vehicle.EngineCylinders ? `${vehicle.EngineCylinders} cylinder` : ""].filter(Boolean).join(" ");
    product.textContent = JSON.stringify({
      "@context":"https://schema.org",
      "@type":"Vehicle",
      "@id":`${canonical}#vehicle`,
      name,
      description,
      url:canonical,
      image:photos.map(photo => photo.image_url).filter(Boolean),
      sku:vehicle.id ? String(vehicle.id) : undefined,
      itemCondition:"https://schema.org/UsedCondition",
      vehicleIdentificationNumber:vehicle.VIN || undefined,
      mileageFromOdometer:vehicle.Mileage ? {"@type":"QuantitativeValue",value:Number(vehicle.Mileage),unitCode:"KMT"} : undefined,
      vehicleModelDate:vehicle.Year ? String(vehicle.Year) : undefined,
      brand:vehicle.Make ? {"@type":"Brand",name:vehicle.Make} : undefined,
      manufacturer:vehicle.Make ? {"@type":"Organization",name:vehicle.Make} : undefined,
      model:vehicle.Model || undefined,
      vehicleConfiguration:vehicle.Trim || undefined,
      bodyType:vehicle.BodyStyle || undefined,
      vehicleTransmission:vehicle.Transmission || undefined,
      driveWheelConfiguration:vehicle.Drivetrain || undefined,
      fuelType:vehicle.FuelType || undefined,
      color:vehicle.ExteriorColor || undefined,
      vehicleInteriorColor:vehicle.InteriorColor || undefined,
      vehicleEngine:engineName ? {"@type":"EngineSpecification",name:engineName} : undefined,
      offers:Number(vehicle.Price)>0 ? {"@type":"Offer",price:Number(vehicle.Price),priceCurrency:"CAD",availability,url:canonical,itemCondition:"https://schema.org/UsedCondition",seller:{"@id":`${site}/#dealership`}} : undefined
    });
    document.getElementById("vehicleProductSchema")?.remove();
    document.head.appendChild(product);
  };
})();

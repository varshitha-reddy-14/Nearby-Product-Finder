/* Nearleaf — Nearby Product Finder
   Pure vanilla JavaScript (no build tools, no frameworks).
   NOTE: Inventory, prices, and store records below are sample demonstration data.
   Real-time availability and pricing require integration with live shop or inventory APIs.
*/

(function () {
  "use strict";

  const STORAGE_SAVED_KEY = "nearleaf_saved_offers_v1";
  const STORAGE_RECENT_KEY = "nearleaf_recent_searches_v1";

  /* ---------------------------------------------------------
     SVG ICONS (inline, zero external icon library needed)
     --------------------------------------------------------- */
  const ICONS = {
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>',
    alert: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>',
    slash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><line x1="5.6" y1="5.6" x2="18.4" y2="18.4"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>',
    route: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="6" cy="19" r="3"/><circle cx="18" cy="5" r="3"/><path d="M12 19h4.5a3.5 3.5 0 0 0 0-7h-9a3.5 3.5 0 0 1 0-7H12"/></svg>',
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
    bookmark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>',
    bookmarkFilled: '<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>',
    external: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>'
  };

  /* ---------------------------------------------------------
     NEIGHBORHOOD LOCATIONS (map grid 0..760 x 0..460)
     --------------------------------------------------------- */
  const LOCATIONS = [
    { id: "downtown", name: "Downtown", subtitle: "Civic Center & Alder St", x: 365, y: 245, lat: 45.5202, lng: -122.6742 },
    { id: "midtown", name: "Midtown", subtitle: "Linden Row & Market Ave", x: 225, y: 155, lat: 45.5288, lng: -122.6884 },
    { id: "riverside", name: "Riverside", subtitle: "Canal Walk & Pier 4", x: 545, y: 315, lat: 45.5125, lng: -122.6558 },
    { id: "oakwood", name: "Oakwood", subtitle: "Oak Park & 14th Ave", x: 185, y: 335, lat: 45.5098, lng: -122.6941 },
    { id: "eastside", name: "Eastside", subtitle: "Cedar District & Elm St", x: 590, y: 145, lat: 45.5311, lng: -122.6495 }
  ];

  /* ---------------------------------------------------------
     PRODUCT CATALOG (5 studio photos + 3 clean SVG illustrations)
     --------------------------------------------------------- */
  const PRODUCTS = [
    {
      id: "wireless-headphones",
      name: "Wireless Over-Ear Headphones",
      shortName: "Headphones",
      category: "Audio",
      description: "Matte charcoal active noise-canceling headphones with 38-hour battery life and USB-C fast charge.",
      image: "./assets/images/product-headphones.jpg",
      keywords: ["headphones", "audio", "wireless", "bluetooth", "ear", "music", "noise canceling"]
    },
    {
      id: "pour-over-kettle",
      name: "Gooseneck Kettle & Ceramic Dripper",
      shortName: "Coffee Kettle",
      category: "Kitchen",
      description: "Matte black temperature-control electric kettle paired with a two-cup ceramic pour-over dripper.",
      image: "./assets/images/product-coffee-maker.jpg",
      keywords: ["coffee", "kettle", "pour over", "dripper", "kitchen", "brew", "tea"]
    },
    {
      id: "running-shoes",
      name: "Sage Knit Running Shoes",
      shortName: "Running Shoes",
      category: "Footwear",
      description: "Lightweight breathable mesh trainers with cushioned neutral midsole for daily road miles.",
      image: "./assets/images/product-running-shoes.jpg",
      keywords: ["shoes", "running", "sneakers", "footwear", "athletic", "trainers", "sage"]
    },
    {
      id: "architect-desk-lamp",
      name: "Forest Brass LED Desk Lamp",
      shortName: "Desk Lamp",
      category: "Lighting",
      description: "Articulated matte green and brushed brass task lamp with three warm-to-daylight dimming modes.",
      image: "./assets/images/product-desk-lamp.jpg",
      keywords: ["lamp", "desk", "light", "lighting", "led", "brass", "office"]
    },
    {
      id: "commuter-backpack",
      name: "Weatherproof Canvas Backpack",
      shortName: "Backpack",
      category: "Carry",
      description: "Waxed olive canvas 22L daypack with padded 16-inch laptop sleeve and quick-access front pocket.",
      image: "./assets/images/product-backpack.jpg",
      keywords: ["backpack", "bag", "canvas", "laptop bag", "commuter", "travel", "carry"]
    },
    {
      id: "ceramic-planters",
      name: "Matte Stoneware Planter Trio",
      shortName: "Planter Set",
      category: "Home",
      description: "Three drainage-ready speckled stoneware pots sized for herbs, succulents, and trailing vines.",
      image: "",
      svgType: "planters",
      keywords: ["planter", "pot", "ceramic", "plant", "garden", "home", "stoneware"]
    },
    {
      id: "cast-iron-skillet",
      name: "Pre-Seasoned Cast Iron Skillet",
      shortName: "Cast Iron Skillet",
      category: "Cookware",
      description: "Heavyweight 10-inch skillet built for stovetop searing, oven roasting, and everyday baking.",
      image: "",
      svgType: "skillet",
      keywords: ["skillet", "pan", "cast iron", "cookware", "kitchen", "cooking", "fry"]
    },
    {
      id: "steel-bottle",
      name: "Insulated Steel Water Bottle",
      shortName: "Water Bottle",
      category: "Fitness",
      description: "Double-wall vacuum stainless steel 24oz flask with leakproof loop cap in moss finish.",
      image: "",
      svgType: "bottle",
      keywords: ["bottle", "water", "flask", "insulated", "fitness", "gym", "steel"]
    }
  ];

  /* ---------------------------------------------------------
     NEIGHBORHOOD SHOPS (Sample dataset)
     --------------------------------------------------------- */
  const SHOPS = [
    {
      id: "alder-goods",
      name: "Alder Street Supply",
      district: "Downtown",
      address: "214 NW Alder St, Downtown",
      phone: "(503) 555-0142",
      hours: "Mon–Sat 9:30 AM – 7:00 PM · Sun 11:00 AM – 5:00 PM",
      rating: 4.8,
      reviews: 184,
      pickup: "Ready for pickup in 45 min",
      x: 340,
      y: 222,
      lat: 45.5218,
      lng: -122.6761,
      streets: ["NW Alder St", "4th Ave"]
    },
    {
      id: "linden-tech",
      name: "Linden Audio & Home",
      district: "Midtown",
      address: "618 W Linden Ave, Midtown",
      phone: "(503) 555-0198",
      hours: "Daily 10:00 AM – 8:00 PM",
      rating: 4.7,
      reviews: 241,
      pickup: "Curbside & counter pickup",
      x: 246,
      y: 164,
      lat: 45.5279,
      lng: -122.6862,
      streets: ["W Linden Ave", "9th St"]
    },
    {
      id: "canal-foundry",
      name: "Canal Hardware & Foundry",
      district: "Riverside",
      address: "88 Riverwalk Blvd, Riverside",
      phone: "(503) 555-0117",
      hours: "Mon–Fri 8:00 AM – 6:30 PM · Sat–Sun 9:00 AM – 5:30 PM",
      rating: 4.9,
      reviews: 132,
      pickup: "Free 24-hour shelf hold",
      x: 518,
      y: 298,
      lat: 45.5142,
      lng: -122.6594,
      streets: ["Riverwalk Blvd", "Canal Bridge"]
    },
    {
      id: "oak-runner",
      name: "Oak Park Mercantile",
      district: "Oakwood",
      address: "1402 S Oak St, Oakwood",
      phone: "(503) 555-0164",
      hours: "Tue–Sun 10:00 AM – 6:00 PM",
      rating: 4.6,
      reviews: 96,
      pickup: "In-store fitting & pickup",
      x: 210,
      y: 318,
      lat: 45.5112,
      lng: -122.6908,
      streets: ["S Oak St", "14th Ave"]
    },
    {
      id: "cedar-corner",
      name: "Cedar District Co-op",
      district: "Eastside",
      address: "429 E Cedar St, Eastside",
      phone: "(503) 555-0175",
      hours: "Daily 8:30 AM – 7:30 PM",
      rating: 4.8,
      reviews: 312,
      pickup: "Same-day pickup before 6 PM",
      x: 562,
      y: 162,
      lat: 45.5299,
      lng: -122.6518,
      streets: ["E Cedar St", "Elm Ave"]
    },
    {
      id: "meadow-living",
      name: "Meadow Kitchen & Goods",
      district: "Downtown",
      address: "105 SW Market Row, Downtown",
      phone: "(503) 555-0129",
      hours: "Mon–Sat 10:00 AM – 6:30 PM · Sun 11:00 AM – 4:30 PM",
      rating: 4.5,
      reviews: 78,
      pickup: "Counter pickup in 30 min",
      x: 412,
      y: 266,
      lat: 45.5186,
      lng: -122.6695,
      streets: ["SW Market Row", "Park St"]
    },
    {
      id: "north-trail",
      name: "North Trail Outfitters",
      district: "Midtown",
      address: "330 NW Station Way, Midtown",
      phone: "(503) 555-0155",
      hours: "Daily 9:00 AM – 8:00 PM",
      rating: 4.7,
      reviews: 205,
      pickup: "Pickup locker available",
      x: 310,
      y: 126,
      lat: 45.5321,
      lng: -122.6798,
      streets: ["NW Station Way", "6th Ave"]
    },
    {
      id: "bridge-green",
      name: "Bridge & Garden Shop",
      district: "Riverside",
      address: "272 SE Willow Rd, Riverside",
      phone: "(503) 555-0188",
      hours: "Wed–Mon 9:00 AM – 6:00 PM",
      rating: 4.9,
      reviews: 149,
      pickup: "Curbside loading bay",
      x: 478,
      y: 206,
      lat: 45.5241,
      lng: -122.6632,
      streets: ["SE Willow Rd", "East Bridge"]
    }
  ];

  /* ---------------------------------------------------------
     INVENTORY OFFERS (Sample pricing & stock per shop/product)
     --------------------------------------------------------- */
  const OFFERS = [
    // Wireless Over-Ear Headphones
    { id: "o1", productId: "wireless-headphones", shopId: "linden-tech", price: 149.00, status: "in_stock", qty: 9, updated: "Sample feed" },
    { id: "o2", productId: "wireless-headphones", shopId: "alder-goods", price: 159.00, status: "in_stock", qty: 5, updated: "Sample feed" },
    { id: "o3", productId: "wireless-headphones", shopId: "north-trail", price: 144.00, status: "low_stock", qty: 2, updated: "Sample feed" },
    { id: "o4", productId: "wireless-headphones", shopId: "cedar-corner", price: 164.00, status: "out_of_stock", qty: 0, updated: "Sample feed" },

    // Gooseneck Kettle & Ceramic Dripper
    { id: "o5", productId: "pour-over-kettle", shopId: "meadow-living", price: 88.00, status: "in_stock", qty: 11, updated: "Sample feed" },
    { id: "o6", productId: "pour-over-kettle", shopId: "alder-goods", price: 92.00, status: "in_stock", qty: 6, updated: "Sample feed" },
    { id: "o7", productId: "pour-over-kettle", shopId: "cedar-corner", price: 84.50, status: "in_stock", qty: 4, updated: "Sample feed" },
    { id: "o8", productId: "pour-over-kettle", shopId: "canal-foundry", price: 95.00, status: "low_stock", qty: 2, updated: "Sample feed" },

    // Sage Knit Running Shoes
    { id: "o9", productId: "running-shoes", shopId: "oak-runner", price: 118.00, status: "in_stock", qty: 14, updated: "Sample feed" },
    { id: "o10", productId: "running-shoes", shopId: "north-trail", price: 112.00, status: "in_stock", qty: 7, updated: "Sample feed" },
    { id: "o11", productId: "running-shoes", shopId: "alder-goods", price: 124.00, status: "low_stock", qty: 2, updated: "Sample feed" },

    // Forest Brass LED Desk Lamp
    { id: "o12", productId: "architect-desk-lamp", shopId: "bridge-green", price: 76.00, status: "in_stock", qty: 8, updated: "Sample feed" },
    { id: "o13", productId: "architect-desk-lamp", shopId: "linden-tech", price: 82.00, status: "in_stock", qty: 5, updated: "Sample feed" },
    { id: "o14", productId: "architect-desk-lamp", shopId: "meadow-living", price: 79.00, status: "low_stock", qty: 1, updated: "Sample feed" },
    { id: "o15", productId: "architect-desk-lamp", shopId: "canal-foundry", price: 85.00, status: "out_of_stock", qty: 0, updated: "Sample feed" },

    // Weatherproof Canvas Backpack
    { id: "o16", productId: "commuter-backpack", shopId: "north-trail", price: 94.00, status: "in_stock", qty: 10, updated: "Sample feed" },
    { id: "o17", productId: "commuter-backpack", shopId: "alder-goods", price: 99.00, status: "in_stock", qty: 6, updated: "Sample feed" },
    { id: "o18", productId: "commuter-backpack", shopId: "oak-runner", price: 91.50, status: "low_stock", qty: 2, updated: "Sample feed" },
    { id: "o19", productId: "commuter-backpack", shopId: "cedar-corner", price: 104.00, status: "in_stock", qty: 4, updated: "Sample feed" },

    // Matte Stoneware Planter Trio
    { id: "o20", productId: "ceramic-planters", shopId: "bridge-green", price: 42.00, status: "in_stock", qty: 16, updated: "Sample feed" },
    { id: "o21", productId: "ceramic-planters", shopId: "meadow-living", price: 46.00, status: "in_stock", qty: 7, updated: "Sample feed" },
    { id: "o22", productId: "ceramic-planters", shopId: "cedar-corner", price: 39.50, status: "low_stock", qty: 2, updated: "Sample feed" },

    // Pre-Seasoned Cast Iron Skillet
    { id: "o23", productId: "cast-iron-skillet", shopId: "canal-foundry", price: 36.00, status: "in_stock", qty: 12, updated: "Sample feed" },
    { id: "o24", productId: "cast-iron-skillet", shopId: "meadow-living", price: 41.00, status: "in_stock", qty: 4, updated: "Sample feed" },
    { id: "o25", productId: "cast-iron-skillet", shopId: "cedar-corner", price: 38.00, status: "in_stock", qty: 9, updated: "Sample feed" },

    // Insulated Steel Water Bottle
    { id: "o26", productId: "steel-bottle", shopId: "oak-runner", price: 29.00, status: "in_stock", qty: 19, updated: "Sample feed" },
    { id: "o27", productId: "steel-bottle", shopId: "north-trail", price: 27.50, status: "in_stock", qty: 15, updated: "Sample feed" },
    { id: "o28", productId: "steel-bottle", shopId: "alder-goods", price: 31.00, status: "in_stock", qty: 6, updated: "Sample feed" }
  ];

  /* ---------------------------------------------------------
     SVG ILLUSTRATIONS FOR SECONDARY PRODUCTS (zero broken images)
     --------------------------------------------------------- */
  function getProductVisualHTML(product, className) {
    if (product.image) {
      return '<img src="' + escapeAttr(product.image) + '" alt="' + escapeAttr(product.name) + '" loading="lazy" class="' + (className || "") + '" />';
    }
    const svgs = {
      planters:
        '<div class="product-media-svg" style="background:linear-gradient(145deg,#edf2ec 0%,#e2eae1 100%)">' +
        '<svg viewBox="0 0 220 155" aria-label="' + escapeAttr(product.name) + '" role="img">' +
        '<ellipse cx="110" cy="130" rx="82" ry="10" fill="rgba(23,33,28,0.08)"/>' +
        '<path d="M40 82h42l-5 44H45z" fill="#d9dfd5" stroke="#9aa797" stroke-width="1.5"/>' +
        '<ellipse cx="61" cy="82" rx="21" ry="5.5" fill="#c7d0c2" stroke="#9aa797" stroke-width="1.5"/>' +
        '<path d="M61 80c0-18-16-24-16-36 10 0 18 10 16 36zm0 0c2-20 16-26 18-40-10 2-18 12-18 40z" fill="#3a6b52"/>' +
        '<path d="M88 66h48l-7 60H95z" fill="#f3f5f1" stroke="#9aa797" stroke-width="1.5"/>' +
        '<ellipse cx="112" cy="66" rx="24" ry="6" fill="#d8dfd4" stroke="#9aa797" stroke-width="1.5"/>' +
        '<path d="M112 64c0-24-20-32-20-48 12 2 22 14 20 48zm0 0c2-28 20-34 22-50-12 2-22 16-22 50z" fill="#215a42"/>' +
        '<path d="M144 90h38l-5 36h-28z" fill="#c7d2c4" stroke="#8a9887" stroke-width="1.5"/>' +
        '<ellipse cx="163" cy="90" rx="19" ry="5" fill="#b4c1b0" stroke="#8a9887" stroke-width="1.5"/>' +
        '<path d="M163 88c0-14-12-20-12-28 8 0 14 8 12 28zm0 0c2-16 14-20 16-28-8 0-16 10-16 28z" fill="#4f8368"/>' +
        '</svg></div>',
      skillet:
        '<div class="product-media-svg" style="background:linear-gradient(145deg,#eff1ee 0%,#e2e6e1 100%)">' +
        '<svg viewBox="0 0 220 155" aria-label="' + escapeAttr(product.name) + '" role="img">' +
        '<ellipse cx="105" cy="116" rx="78" ry="12" fill="rgba(23,33,28,0.1)"/>' +
        '<rect x="134" y="76" width="66" height="12" rx="6" transform="rotate(-12 134 76)" fill="#2d3631"/>' +
        '<circle cx="190" cy="69" r="3" fill="#eff1ee"/>' +
        '<ellipse cx="96" cy="90" rx="62" ry="26" fill="#232b26"/>' +
        '<ellipse cx="96" cy="83" rx="62" ry="25" fill="#323d36" stroke="#1e2521" stroke-width="2"/>' +
        '<ellipse cx="96" cy="83" rx="51" ry="19" fill="#232b26"/>' +
        '<path d="M56 76c14-10 66-10 80 0" stroke="rgba(255,255,255,0.16)" stroke-width="2" fill="none" stroke-linecap="round"/>' +
        '<path d="M34 83h-8a4 4 0 0 0 0 8h9" fill="none" stroke="#2d3631" stroke-width="5" stroke-linecap="round"/>' +
        '</svg></div>',
      bottle:
        '<div class="product-media-svg" style="background:linear-gradient(145deg,#ebf1ec 0%,#dde7df 100%)">' +
        '<svg viewBox="0 0 220 155" aria-label="' + escapeAttr(product.name) + '" role="img">' +
        '<ellipse cx="110" cy="134" rx="40" ry="7" fill="rgba(23,33,28,0.11)"/>' +
        '<rect x="86" y="42" width="48" height="90" rx="14" fill="#2c634b"/>' +
        '<rect x="92" y="48" width="10" height="76" rx="5" fill="rgba(255,255,255,0.18)"/>' +
        '<rect x="94" y="34" width="32" height="10" rx="3" fill="#cfd6ce"/>' +
        '<rect x="93" y="21" width="34" height="15" rx="5" fill="#1e2823"/>' +
        '<path d="M98 22c0-9 24-9 24 0" fill="none" stroke="#1e2823" stroke-width="4" stroke-linecap="round"/>' +
        '<line x1="86" y1="118" x2="134" y2="118" stroke="rgba(255,255,255,0.2)" stroke-width="2"/>' +
        '</svg></div>'
    };
    return svgs[product.svgType] || svgs.planters;
  }

  /* ---------------------------------------------------------
     HELPERS
     --------------------------------------------------------- */
  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function escapeAttr(str) {
    return escapeHtml(str);
  }

  function formatPrice(num) {
    return "$" + Number(num).toFixed(2);
  }

  function getProductById(id) {
    return PRODUCTS.find((p) => p.id === id) || null;
  }

  function getShopById(id) {
    return SHOPS.find((s) => s.id === id) || null;
  }

  function getCategories() {
    return Array.from(new Set(PRODUCTS.map((p) => p.category)));
  }

  function getStatusMeta(status, qty) {
    if (status === "in_stock") {
      return { label: qty ? "In stock (" + qty + ")" : "In stock", short: "In stock", cls: "status-in", icon: ICONS.check };
    }
    if (status === "low_stock") {
      return { label: qty ? "Low stock (" + qty + " left)" : "Low stock", short: "Low stock", cls: "status-low", icon: ICONS.alert };
    }
    return { label: "Out of stock", short: "Out of stock", cls: "status-out", icon: ICONS.slash };
  }

  function resolveOrigin(locInput, latParam, lngParam) {
    const cleaned = (locInput || "").trim().toLowerCase();
    if (cleaned) {
      const exact = LOCATIONS.find(
        (l) => l.name.toLowerCase() === cleaned || l.id === cleaned || l.subtitle.toLowerCase().includes(cleaned)
      );
      if (exact) return { ...exact, label: exact.name };

      const partial = LOCATIONS.find((l) => l.name.toLowerCase().includes(cleaned) || cleaned.includes(l.name.toLowerCase()));
      if (partial) return { ...partial, label: partial.name };

      // Deterministic hash placement inside map viewport for custom neighborhood names
      if (cleaned.startsWith("current location")) {
        return { id: "gps", name: locInput, subtitle: "Detected coordinates", x: 355, y: 235, lat: Number(latParam) || 45.521, lng: Number(lngParam) || -122.675, label: "Your location" };
      }
      let hash = 0;
      for (let i = 0; i < cleaned.length; i++) hash = (hash * 31 + cleaned.charCodeAt(i)) % 1000;
      return {
        id: "custom",
        name: locInput.trim(),
        subtitle: "Approximate center",
        x: 190 + (hash % 360),
        y: 135 + ((hash * 7) % 210),
        lat: 45.5202,
        lng: -122.6742,
        label: locInput.trim()
      };
    }
    return { ...LOCATIONS[0], label: LOCATIONS[0].name };
  }

  function calcDistanceMiles(origin, shop) {
    // Map canvas scaled so ~220px ≈ 1.0 mile
    const dx = shop.x - origin.x;
    const dy = shop.y - origin.y;
    const dist = Math.hypot(dx, dy) / 145;
    return Math.max(0.2, Math.round(dist * 10) / 10);
  }

  function getSavedIds() {
    try {
      const raw = localStorage.getItem(STORAGE_SAVED_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function toggleSavedId(offerId) {
    const ids = getSavedIds();
    const idx = ids.indexOf(offerId);
    let added = false;
    if (idx >= 0) {
      ids.splice(idx, 1);
    } else {
      ids.push(offerId);
      added = true;
    }
    try {
      localStorage.setItem(STORAGE_SAVED_KEY, JSON.stringify(ids));
    } catch {
      // Ignore storage quota errors
    }
    return added;
  }

  function getRecentSearches() {
    try {
      const raw = localStorage.getItem(STORAGE_RECENT_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function pushRecentSearch(query, loc) {
    if (!query && !loc) return;
    const list = getRecentSearches();
    const entry = { q: (query || "").trim(), loc: (loc || "Downtown").trim(), ts: Date.now() };
    const deduped = list.filter((item) => !(item.q.toLowerCase() === entry.q.toLowerCase() && item.loc.toLowerCase() === entry.loc.toLowerCase()));
    deduped.unshift(entry);
    try {
      localStorage.setItem(STORAGE_RECENT_KEY, JSON.stringify(deduped.slice(0, 6)));
    } catch {
      // Ignore storage errors
    }
  }

  let toastTimer = null;
  function showToast(message) {
    let el = document.getElementById("nl-toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "nl-toast";
      el.className = "toast";
      el.setAttribute("role", "status");
      el.setAttribute("aria-live", "polite");
      document.body.appendChild(el);
    }
    el.textContent = message;
    el.classList.add("is-visible");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.classList.remove("is-visible");
    }, 2800);
  }

  /* ---------------------------------------------------------
     MOBILE NAVIGATION & SHARED CHROME
     --------------------------------------------------------- */
  function initNavigation() {
    const toggleBtn = document.querySelector("[data-menu-toggle]");
    const drawer = document.querySelector("[data-mobile-drawer]");
    if (toggleBtn && drawer) {
      toggleBtn.addEventListener("click", () => {
        const open = drawer.classList.toggle("is-open");
        toggleBtn.setAttribute("aria-expanded", String(open));
      });
    }
  }

  /* ---------------------------------------------------------
     AUTOCOMPLETE & GEOLOCATION
     --------------------------------------------------------- */
  function initAutocomplete(inputEl, listEl, items, onSelect) {
    if (!inputEl || !listEl) return;

    function render(filterText) {
      const q = (filterText || "").trim().toLowerCase();
      const matched = items.filter((it) => {
        if (!q) return true;
        return it.label.toLowerCase().includes(q) || (it.searchText && it.searchText.toLowerCase().includes(q));
      }).slice(0, 6);

      if (!matched.length) {
        listEl.classList.remove("is-open");
        listEl.innerHTML = "";
        return;
      }

      listEl.innerHTML = matched
        .map(
          (it) =>
            '<li><button type="button" class="autocomplete-item" data-val="' +
            escapeAttr(it.value) +
            '"><span>' +
            escapeHtml(it.label) +
            '</span><span class="meta">' +
            escapeHtml(it.meta || "") +
            "</span></button></li>"
        )
        .join("");
      listEl.classList.add("is-open");
    }

    inputEl.addEventListener("focus", () => render(inputEl.value));
    inputEl.addEventListener("input", () => render(inputEl.value));

    listEl.addEventListener("mousedown", (e) => {
      const btn = e.target.closest(".autocomplete-item");
      if (!btn) return;
      e.preventDefault();
      inputEl.value = btn.getAttribute("data-val") || "";
      listEl.classList.remove("is-open");
      if (typeof onSelect === "function") onSelect(inputEl.value);
    });

    inputEl.addEventListener("blur", () => {
      setTimeout(() => listEl.classList.remove("is-open"), 140);
    });
  }

  function setupLocationButton(btnEl, inputEl, statusEl, hiddenLat, hiddenLng) {
    if (!btnEl || !inputEl) return;
    btnEl.addEventListener("click", () => {
      if (!navigator.geolocation) {
        inputEl.value = "Downtown";
        if (statusEl) {
          statusEl.className = "gps-status is-error";
          statusEl.textContent = "Geolocation is unavailable in this browser. Defaulted to Downtown.";
        }
        return;
      }
      if (statusEl) {
        statusEl.className = "gps-status";
        statusEl.textContent = "Checking your current location…";
      }
      btnEl.disabled = true;

      navigator.geolocation.getCurrentPosition(
        (pos) => {
          btnEl.disabled = false;
          const lat = pos.coords.latitude.toFixed(4);
          const lng = pos.coords.longitude.toFixed(4);
          inputEl.value = "Current location (" + lat + ", " + lng + ")";
          if (hiddenLat) hiddenLat.value = lat;
          if (hiddenLng) hiddenLng.value = lng;
          if (statusEl) {
            statusEl.className = "gps-status is-success";
            statusEl.textContent = "Location detected. Sample shops are mapped around your neighborhood view.";
          }
          showToast("Current location detected");
        },
        () => {
          btnEl.disabled = false;
          if (!inputEl.value.trim()) inputEl.value = "Downtown";
          if (statusEl) {
            statusEl.className = "gps-status is-error";
            statusEl.textContent = "Location access was blocked. Showing sample neighborhood: Downtown.";
          }
          showToast("Using Downtown as default area");
        },
        { enableHighAccuracy: false, timeout: 6500 }
      );
    });
  }

  function attachSearchHelpers(formEl) {
    if (!formEl) return;
    const prodInput = formEl.querySelector("[data-product-input]");
    const prodList = formEl.querySelector("[data-product-suggest]");
    const locInput = formEl.querySelector("[data-location-input]");
    const locList = formEl.querySelector("[data-location-suggest]");
    const gpsBtn = formEl.querySelector("[data-locate-btn]");
    const statusEl = formEl.querySelector("[data-gps-status]");
    const latInput = formEl.querySelector('input[name="lat"]');
    const lngInput = formEl.querySelector('input[name="lng"]');

    const productItems = PRODUCTS.map((p) => ({
      value: p.name,
      label: p.name,
      meta: p.category,
      searchText: p.keywords.join(" ") + " " + p.category
    }));
    const locationItems = LOCATIONS.map((l) => ({
      value: l.name,
      label: l.name,
      meta: l.subtitle,
      searchText: l.subtitle
    }));

    initAutocomplete(prodInput, prodList, productItems);
    initAutocomplete(locInput, locList, locationItems);
    setupLocationButton(gpsBtn, locInput, statusEl, latInput, lngInput);

    formEl.addEventListener("submit", () => {
      pushRecentSearch(prodInput ? prodInput.value : "", locInput ? locInput.value : "Downtown");
    });
  }

  /* ---------------------------------------------------------
     PAGE: INDEX.HTML
     --------------------------------------------------------- */
  function initHomePage() {
    attachSearchHelpers(document.getElementById("hero-search-form"));

    const featuredGrid = document.getElementById("featured-products-grid");
    if (!featuredGrid) return;

    const featured = PRODUCTS.slice(0, 6);
    featuredGrid.innerHTML = featured
      .map((product) => {
        const offers = OFFERS.filter((o) => o.productId === product.id);
        const prices = offers.map((o) => o.price);
        const minPrice = Math.min(...prices);
        const maxPrice = Math.max(...prices);
        const inStockCount = offers.filter((o) => o.status !== "out_of_stock").length;
        const href = "./results.html?q=" + encodeURIComponent(product.name) + "&loc=Downtown";

        return (
          '<a class="product-card leaf-fade" href="' +
          href +
          '">' +
          '<div class="product-media">' +
          getProductVisualHTML(product) +
          "</div>" +
          '<div class="product-body">' +
          '<div class="meta-line"><span>' +
          escapeHtml(product.category) +
          '</span><span class="meta-sep" aria-hidden="true">·</span><span>' +
          inStockCount +
          " " +
          (inStockCount === 1 ? "shop" : "shops") +
          " with stock</span></div>" +
          '<h3 class="product-name">' +
          escapeHtml(product.name) +
          "</h3>" +
          '<p class="product-desc">' +
          escapeHtml(product.description) +
          "</p>" +
          '<div class="product-foot">' +
          '<span class="price-range">' +
          formatPrice(minPrice) +
          (minPrice !== maxPrice ? " – " + formatPrice(maxPrice) : "") +
          "</span>" +
          '<span class="shop-count">Compare nearby</span>' +
          "</div></div></a>"
        );
      })
      .join("");
  }

  /* ---------------------------------------------------------
     PAGE: SEARCH.HTML
     --------------------------------------------------------- */
  function initSearchPage() {
    const form = document.getElementById("advanced-search-form");
    attachSearchHelpers(form);

    // Category segmented picker
    const catButtonsWrap = document.getElementById("search-category-buttons");
    const catHidden = document.getElementById("adv-category-input");
    if (catButtonsWrap && catHidden) {
      const categories = ["All", ...getCategories()];
      catButtonsWrap.innerHTML = categories
        .map(
          (cat, i) =>
            '<button type="button" class="seg-btn' +
            (i === 0 ? " is-active" : "") +
            '" data-cat="' +
            escapeAttr(cat === "All" ? "" : cat) +
            '">' +
            escapeHtml(cat) +
            "</button>"
        )
        .join("");
      catButtonsWrap.addEventListener("click", (e) => {
        const btn = e.target.closest(".seg-btn");
        if (!btn) return;
        catButtonsWrap.querySelectorAll(".seg-btn").forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        catHidden.value = btn.getAttribute("data-cat") || "";
      });
    }

    // Range slider labels
    const priceRange = document.getElementById("adv-max-price");
    const priceVal = document.getElementById("adv-max-price-val");
    if (priceRange && priceVal) {
      const sync = () => {
        priceVal.textContent = Number(priceRange.value) >= 200 ? "Any price" : "Up to $" + priceRange.value;
      };
      priceRange.addEventListener("input", sync);
      sync();
    }

    const distRange = document.getElementById("adv-max-dist");
    const distVal = document.getElementById("adv-max-dist-val");
    if (distRange && distVal) {
      const sync = () => {
        distVal.textContent = "Within " + Number(distRange.value).toFixed(1) + " mi";
      };
      distRange.addEventListener("input", sync);
      sync();
    }

    // Category browse grid
    const catGrid = document.getElementById("browse-categories-grid");
    if (catGrid) {
      catGrid.innerHTML = getCategories()
        .map((cat) => {
          const prods = PRODUCTS.filter((p) => p.category === cat);
          const shops = new Set();
          prods.forEach((p) => OFFERS.filter((o) => o.productId === p.id).forEach((o) => shops.add(o.shopId)));
          return (
            '<a class="category-tile leaf-fade" href="./results.html?category=' +
            encodeURIComponent(cat) +
            '&loc=Downtown">' +
            '<span class="category-tile-title">' +
            escapeHtml(cat) +
            "</span>" +
            '<span class="category-tile-meta">' +
            prods.length +
            " " +
            (prods.length === 1 ? "item" : "items") +
            " · " +
            shops.size +
            " nearby shops</span></a>"
          );
        })
        .join("");
    }

    // Neighborhood directory
    const locList = document.getElementById("neighborhood-directory-list");
    if (locList) {
      locList.innerHTML = LOCATIONS.map((loc) => {
        const count = SHOPS.filter((s) => s.district === loc.name).length;
        return (
          '<li><a class="list-item-link leaf-fade-soft" href="./results.html?loc=' +
          encodeURIComponent(loc.name) +
          '"><span><strong>' +
          escapeHtml(loc.name) +
          "</strong> — " +
          escapeHtml(loc.subtitle) +
          '</span><span class="meta-line">' +
          count +
          " " +
          (count === 1 ? "shop" : "shops") +
          "</span></a></li>"
        );
      }).join("");
    }

    // Recent searches
    const recentWrap = document.getElementById("recent-searches-list");
    if (recentWrap) {
      const recent = getRecentSearches();
      if (!recent.length) {
        recentWrap.innerHTML = '<li class="meta-line" style="padding:8px 0">No recent searches yet. Try searching for headphones or desk lamp.</li>';
      } else {
        recentWrap.innerHTML = recent
          .map((item) => {
            const label = item.q ? item.q : "All nearby products";
            const url = "./results.html?q=" + encodeURIComponent(item.q) + "&loc=" + encodeURIComponent(item.loc || "Downtown");
            return (
              '<li><a class="list-item-link leaf-fade-soft" href="' +
              url +
              '"><span><strong>' +
              escapeHtml(label) +
              '</strong></span><span class="meta-line">' +
              escapeHtml(item.loc || "Downtown") +
              "</span></a></li>"
            );
          })
          .join("");
      }
    }

    // Saved shortlist
    renderSavedShortlist();
  }

  function renderSavedShortlist() {
    const wrap = document.getElementById("saved-shortlist-list");
    if (!wrap) return;
    const saved = getSavedIds();
    const matched = saved.map((id) => OFFERS.find((o) => o.id === id)).filter(Boolean);
    if (!matched.length) {
      wrap.innerHTML = '<li class="meta-line" style="padding:8px 0">No saved items yet. Save a shop offer from the Results page to compare later.</li>';
      return;
    }
    wrap.innerHTML = matched
      .map((offer) => {
        const prod = getProductById(offer.productId);
        const shop = getShopById(offer.shopId);
        if (!prod || !shop) return "";
        return (
          '<li><a class="list-item-link leaf-fade-soft" href="./results.html?q=' +
          encodeURIComponent(prod.name) +
          "&loc=" +
          encodeURIComponent(shop.district) +
          '"><span><strong>' +
          escapeHtml(prod.shortName) +
          "</strong> at " +
          escapeHtml(shop.name) +
          '</span><span class="tabular" style="font-weight:700">' +
          formatPrice(offer.price) +
          "</span></a></li>"
        );
      })
      .join("");
  }

  /* ---------------------------------------------------------
     PAGE: RESULTS.HTML (Filters, Comparison, Interactive Map, Modal)
     --------------------------------------------------------- */
  function initResultsPage() {
    const listEl = document.getElementById("results-list");
    if (!listEl) return;

    const params = new URLSearchParams(window.location.search);
    const state = {
      q: params.get("q") || "",
      loc: params.get("loc") || "Downtown",
      lat: params.get("lat") || "",
      lng: params.get("lng") || "",
      category: params.get("category") || "",
      stock: params.get("stock") || "all",
      maxPrice: Number(params.get("maxPrice")) || 200,
      maxDist: Number(params.get("maxDist")) || 5,
      sort: params.get("sort") || "best",
      selectedOfferId: null,
      routeOfferId: null,
      routeMode: "walk",
      zoom: 1,
      panX: 0,
      panY: 0
    };

    // Hydrate refine bar inputs
    const refineForm = document.getElementById("refine-search-form");
    const qInput = document.getElementById("refine-q");
    const locInput = document.getElementById("refine-loc");
    const catSelect = document.getElementById("filter-category");
    const stockSelect = document.getElementById("filter-stock");
    const priceSelect = document.getElementById("filter-price");
    const distSelect = document.getElementById("filter-dist");
    const sortSelect = document.getElementById("filter-sort");
    const resetBtn = document.getElementById("reset-filters-btn");

    if (qInput) qInput.value = state.q;
    if (locInput) locInput.value = state.loc;
    if (catSelect) {
      catSelect.innerHTML =
        '<option value="">All categories</option>' +
        getCategories()
          .map((c) => '<option value="' + escapeAttr(c) + '">' + escapeHtml(c) + "</option>")
          .join("");
      catSelect.value = state.category;
    }
    if (stockSelect) stockSelect.value = state.stock;
    if (priceSelect) {
      priceSelect.value = [50, 100, 150, 200].includes(state.maxPrice) ? String(state.maxPrice) : "200";
    }
    if (distSelect) {
      distSelect.value = [1, 2, 3, 5].includes(state.maxDist) ? String(state.maxDist) : "5";
    }
    if (sortSelect) sortSelect.value = state.sort;

    attachSearchHelpers(refineForm);

    if (refineForm) {
      refineForm.addEventListener("submit", (e) => {
        e.preventDefault();
        state.q = qInput ? qInput.value.trim() : "";
        state.loc = locInput ? locInput.value.trim() || "Downtown" : "Downtown";
        state.routeOfferId = null;
        pushRecentSearch(state.q, state.loc);
        syncUrl();
        renderAll();
      });
    }

    function syncUrl() {
      const next = new URLSearchParams();
      if (state.q) next.set("q", state.q);
      if (state.loc) next.set("loc", state.loc);
      if (state.category) next.set("category", state.category);
      if (state.stock && state.stock !== "all") next.set("stock", state.stock);
      if (state.maxPrice < 200) next.set("maxPrice", String(state.maxPrice));
      if (state.maxDist < 5) next.set("maxDist", String(state.maxDist));
      if (state.sort !== "best") next.set("sort", state.sort);
      const url = "./results.html" + (next.toString() ? "?" + next.toString() : "");
      window.history.replaceState({}, "", url);
    }

    function getFilteredOffers() {
      const origin = resolveOrigin(state.loc, state.lat, state.lng);
      const q = state.q.trim().toLowerCase();

      const enriched = OFFERS.map((offer) => {
        const product = getProductById(offer.productId);
        const shop = getShopById(offer.shopId);
        if (!product || !shop) return null;
        const distance = calcDistanceMiles(origin, shop);
        return { offer, product, shop, distance, origin };
      }).filter(Boolean);

      const filtered = enriched.filter(({ offer, product, shop, distance }) => {
        if (q) {
          const hay = [
            product.name,
            product.shortName,
            product.category,
            product.description,
            product.keywords.join(" "),
            shop.name,
            shop.district
          ]
            .join(" ")
            .toLowerCase();
          if (!hay.includes(q)) return false;
        }
        if (state.category && product.category !== state.category) return false;
        if (state.stock === "available" && offer.status === "out_of_stock") return false;
        if (state.stock === "in_stock" && offer.status !== "in_stock") return false;
        if (state.maxPrice < 200 && offer.price > state.maxPrice) return false;
        if (state.maxDist < 5 && distance > state.maxDist) return false;
        return true;
      });

      filtered.sort((a, b) => {
        if (state.sort === "price_asc") return a.offer.price - b.offer.price || a.distance - b.distance;
        if (state.sort === "price_desc") return b.offer.price - a.offer.price || a.distance - b.distance;
        if (state.sort === "dist_asc") return a.distance - b.distance || a.offer.price - b.offer.price;
        if (state.sort === "rating_desc") return b.shop.rating - a.shop.rating || a.distance - b.distance;
        // Best match: in-stock first, then balanced distance & price
        const stockRank = { in_stock: 0, low_stock: 1, out_of_stock: 2 };
        const diff = stockRank[a.offer.status] - stockRank[b.offer.status];
        if (diff !== 0) return diff;
        return a.distance * 18 + a.offer.price * 0.15 - (b.distance * 18 + b.offer.price * 0.15);
      });

      // Lowest price per product among filtered rows (only if >=2 offers for that product)
      const lowestMap = {};
      filtered.forEach(({ offer }) => {
        if (offer.status === "out_of_stock") return;
        if (lowestMap[offer.productId] == null || offer.price < lowestMap[offer.productId]) {
          lowestMap[offer.productId] = offer.price;
        }
      });

      return { origin, rows: filtered, lowestMap };
    }

    // Map controls
    const mapViewport = document.getElementById("map-viewport");
    const zoomInBtn = document.getElementById("map-zoom-in");
    const zoomOutBtn = document.getElementById("map-zoom-out");
    const resetMapBtn = document.getElementById("map-reset");

    if (zoomInBtn) {
      zoomInBtn.addEventListener("click", () => {
        state.zoom = Math.min(2, Math.round((state.zoom + 0.25) * 100) / 100);
        renderMap();
      });
    }
    if (zoomOutBtn) {
      zoomOutBtn.addEventListener("click", () => {
        state.zoom = Math.max(0.85, Math.round((state.zoom - 0.25) * 100) / 100);
        renderMap();
      });
    }
    if (resetMapBtn) {
      resetMapBtn.addEventListener("click", () => {
        state.zoom = 1;
        state.panX = 0;
        state.panY = 0;
        renderMap();
      });
    }

    // Drag to pan map
    if (mapViewport) {
      let dragging = false;
      let startX = 0;
      let startY = 0;
      let originPanX = 0;
      let originPanY = 0;

      mapViewport.addEventListener("pointerdown", (e) => {
        if (e.target.closest(".map-pin-group")) return;
        dragging = true;
        startX = e.clientX;
        startY = e.clientY;
        originPanX = state.panX;
        originPanY = state.panY;
        mapViewport.setPointerCapture(e.pointerId);
      });
      mapViewport.addEventListener("pointermove", (e) => {
        if (!dragging) return;
        state.panX = Math.max(-220, Math.min(220, originPanX + (e.clientX - startX)));
        state.panY = Math.max(-160, Math.min(160, originPanY + (e.clientY - startY)));
        const g = document.getElementById("map-transform-layer");
        if (g) {
          g.setAttribute("transform", "translate(" + state.panX + "," + state.panY + ") translate(380,230) scale(" + state.zoom + ") translate(-380,-230)");
        }
      });
      mapViewport.addEventListener("pointerup", () => {
        dragging = false;
      });
      mapViewport.addEventListener("pointercancel", () => {
        dragging = false;
      });
    }

    // Filter listeners
    if (catSelect) catSelect.addEventListener("change", () => { state.category = catSelect.value; syncUrl(); renderAll(); });
    if (stockSelect) stockSelect.addEventListener("change", () => { state.stock = stockSelect.value; syncUrl(); renderAll(); });
    if (priceSelect) priceSelect.addEventListener("change", () => { state.maxPrice = Number(priceSelect.value); syncUrl(); renderAll(); });
    if (distSelect) distSelect.addEventListener("change", () => { state.maxDist = Number(distSelect.value); syncUrl(); renderAll(); });
    if (sortSelect) sortSelect.addEventListener("change", () => { state.sort = sortSelect.value; syncUrl(); renderAll(); });

    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        state.q = "";
        state.category = "";
        state.stock = "all";
        state.maxPrice = 200;
        state.maxDist = 5;
        state.sort = "best";
        state.routeOfferId = null;
        if (qInput) qInput.value = "";
        if (catSelect) catSelect.value = "";
        if (stockSelect) stockSelect.value = "all";
        if (priceSelect) priceSelect.value = "200";
        if (distSelect) distSelect.value = "5";
        if (sortSelect) sortSelect.value = "best";
        syncUrl();
        renderAll();
        showToast("Filters reset");
      });
    }

    let currentData = getFilteredOffers();

    function renderAll() {
      currentData = getFilteredOffers();
      const { origin, rows, lowestMap } = currentData;

      if (!rows.some((r) => r.offer.id === state.selectedOfferId)) {
        state.selectedOfferId = rows.length ? rows[0].offer.id : null;
      }
      if (!rows.some((r) => r.offer.id === state.routeOfferId)) {
        state.routeOfferId = null;
      }

      // Summary line
      const summaryEl = document.getElementById("results-summary-text");
      if (summaryEl) {
        if (!rows.length) {
          summaryEl.innerHTML = "No matching shops near <strong>" + escapeHtml(origin.label) + "</strong>.";
        } else {
          const minP = Math.min(...rows.map((r) => r.offer.price));
          const minD = Math.min(...rows.map((r) => r.distance));
          const topic = state.q ? ' for <strong>"' + escapeHtml(state.q) + '"</strong>' : state.category ? " in <strong>" + escapeHtml(state.category) + "</strong>" : "";
          summaryEl.innerHTML =
            "<strong>" +
            rows.length +
            "</strong> nearby " +
            (rows.length === 1 ? "offer" : "offers") +
            topic +
            " near <strong>" +
            escapeHtml(origin.label) +
            "</strong> · Lowest price <strong class=\"tabular\">" +
            formatPrice(minP) +
            '</strong> · Nearest <strong class="tabular">' +
            minD.toFixed(1) +
            " mi</strong>";
        }
      }

      const savedIds = getSavedIds();

      // List cards
      if (!rows.length) {
        listEl.innerHTML =
          '<div class="empty-state">' +
          "<h3>No matching items found nearby</h3>" +
          "<p>Try clearing a price or distance filter, searching a broader keyword like \"headphones\" or \"lamp\", or expanding your neighborhood radius.</p>" +
          '<button type="button" class="btn btn-primary" id="empty-reset-btn">Reset all filters</button>' +
          "</div>";
        const emptyReset = document.getElementById("empty-reset-btn");
        if (emptyReset && resetBtn) emptyReset.addEventListener("click", () => resetBtn.click());
      } else {
        listEl.innerHTML = rows
          .map(({ offer, product, shop, distance }) => {
            const status = getStatusMeta(offer.status, offer.qty);
            const isLowest = offer.status !== "out_of_stock" && lowestMap[offer.productId] === offer.price && rows.filter((x) => x.offer.productId === offer.productId && x.offer.status !== "out_of_stock").length > 1;
            const isSelected = state.selectedOfferId === offer.id;
            const isSaved = savedIds.includes(offer.id);

            return (
              '<article class="shop-result-card leaf-fade' +
              (isSelected ? " is-selected" : "") +
              '" data-offer-id="' +
              escapeAttr(offer.id) +
              '">' +
              '<div class="result-thumb">' +
              getProductVisualHTML(product) +
              "</div>" +
              '<div class="result-content">' +
              '<div class="result-top">' +
              "<div>" +
              '<div class="meta-line"><span>' +
              escapeHtml(product.category) +
              '</span><span class="meta-sep" aria-hidden="true">·</span><span class="tabular">' +
              distance.toFixed(1) +
              ' mi away</span><span class="meta-sep" aria-hidden="true">·</span><span>' +
              escapeHtml(shop.rating.toFixed(1)) +
              " rating</span></div>" +
              '<h3 class="result-shop-name">' +
              escapeHtml(shop.name) +
              "</h3>" +
              '<p class="result-product-title">' +
              escapeHtml(product.name) +
              "</p>" +
              "</div>" +
              '<div class="result-price-col">' +
              '<span class="result-price">' +
              formatPrice(offer.price) +
              "</span>" +
              (isLowest ? '<span class="lowest-note">Lowest price</span>' : "") +
              "</div></div>" +
              '<div class="result-details">' +
              '<span class="status-text ' +
              status.cls +
              '">' +
              status.icon +
              " " +
              escapeHtml(status.label) +
              "</span>" +
              "<span>" +
              escapeHtml(shop.address) +
              " · " +
              escapeHtml(shop.phone) +
              "</span>" +
              "</div>" +
              '<div class="result-actions">' +
              '<button type="button" class="btn btn-primary btn-sm" data-action="directions" data-offer-id="' +
              escapeAttr(offer.id) +
              '">' +
              ICONS.route +
              " Get directions</button>" +
              '<button type="button" class="btn btn-secondary btn-sm" data-action="details" data-offer-id="' +
              escapeAttr(offer.id) +
              '">Shop details</button>' +
              '<button type="button" class="btn btn-ghost btn-sm save-btn' +
              (isSaved ? " is-saved" : "") +
              '" data-action="save" data-offer-id="' +
              escapeAttr(offer.id) +
              '">' +
              (isSaved ? ICONS.bookmarkFilled + " Saved" : ICONS.bookmark + " Save") +
              "</button>" +
              "</div></div></article>"
            );
          })
          .join("");
      }

      renderComparisonTable(rows, lowestMap);
      renderMap();
      renderDirectionsPanel();
    }

    function renderComparisonTable(rows, lowestMap) {
      const tbody = document.getElementById("compare-table-body");
      const section = document.getElementById("comparison-section");
      if (!tbody || !section) return;
      if (!rows.length) {
        section.hidden = true;
        return;
      }
      section.hidden = false;

      const sorted = [...rows].sort((a, b) => a.offer.price - b.offer.price || a.distance - b.distance);
      tbody.innerHTML = sorted
        .map(({ offer, product, shop, distance }) => {
          const status = getStatusMeta(offer.status, offer.qty);
          const base = lowestMap[offer.productId];
          const diff = base != null && offer.status !== "out_of_stock" ? offer.price - base : null;
          const diffLabel =
            offer.status === "out_of_stock"
              ? "—"
              : diff === 0
              ? '<span style="color:var(--status-in);font-weight:600">Lowest</span>'
              : "+" + formatPrice(diff);

          return (
            '<tr class="leaf-fade-row">' +
            "<td><strong>" +
            escapeHtml(shop.name) +
            '</strong><div class="meta-line">' +
            escapeHtml(shop.district) +
            "</div></td>" +
            "<td>" +
            escapeHtml(product.shortName) +
            "</td>" +
            '<td><span class="status-text ' +
            status.cls +
            '">' +
            status.icon +
            " " +
            escapeHtml(status.short) +
            "</span></td>" +
            '<td class="num">' +
            distance.toFixed(1) +
            " mi</td>" +
            '<td class="num"><strong>' +
            formatPrice(offer.price) +
            "</strong></td>" +
            '<td class="num">' +
            diffLabel +
            "</td>" +
            '<td class="num"><button type="button" class="btn btn-secondary btn-sm" data-table-details="' +
            escapeAttr(offer.id) +
            '">View shop</button></td>' +
            "</tr>"
          );
        })
        .join("");

      tbody.querySelectorAll("[data-table-details]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.getAttribute("data-table-details");
          state.selectedOfferId = id;
          highlightSelectedCard();
          renderMap();
          openShopModal(id);
        });
      });
    }

    function renderMap() {
      const svg = document.getElementById("shop-map-svg");
      const selBar = document.getElementById("map-selected-bar");
      if (!svg) return;

      const { origin, rows, lowestMap } = currentData;
      const routeRow = state.routeOfferId ? rows.find((r) => r.offer.id === state.routeOfferId) : null;

      // Base vector neighborhood street map
      let routeSvg = "";
      if (routeRow) {
        const midX = origin.x + (routeRow.shop.x - origin.x) * 0.55;
        const midY = origin.y;
        const pathD =
          "M " + origin.x + " " + origin.y +
          " L " + midX + " " + midY +
          " L " + midX + " " + routeRow.shop.y +
          " L " + routeRow.shop.x + " " + routeRow.shop.y;
        const dash = state.routeMode === "walk" ? 'stroke-dasharray="6 5"' : "";
        routeSvg =
          '<path d="' + pathD + '" fill="none" stroke="rgba(255,255,255,0.9)" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<path d="' + pathD + '" fill="none" stroke="#215a42" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" ' + dash + '/>';
      }

      // Deduplicate pins per shop (showing lowest-priced offer at each shop)
      const byShop = new Map();
      rows.forEach((row) => {
        const existing = byShop.get(row.shop.id);
        if (!existing || row.offer.id === state.selectedOfferId || row.offer.price < existing.offer.price) {
          if (!existing || existing.offer.id !== state.selectedOfferId) {
            byShop.set(row.shop.id, row);
          }
        }
      });

      const pinsSvg = Array.from(byShop.values())
        .map((row) => {
          const isSelected = row.offer.id === state.selectedOfferId;
          const isLowest = row.offer.status !== "out_of_stock" && lowestMap[row.offer.productId] === row.offer.price;
          const fill = isSelected ? "#17211c" : isLowest ? "#215a42" : "#ffffff";
          const stroke = isSelected ? "#17211c" : "#215a42";
          const textFill = isSelected || isLowest ? "#ffffff" : "#17211c";
          const label = "$" + Math.round(row.offer.price);
          const w = label.length >= 4 ? 46 : 40;
          const rx = -w / 2;

          return (
            '<g class="map-pin-group" transform="translate(' + row.shop.x + "," + row.shop.y + ')" data-pin-offer="' + escapeAttr(row.offer.id) + '" role="button" tabindex="0" aria-label="' + escapeAttr(row.shop.name + " " + formatPrice(row.offer.price)) + '">' +
            '<ellipse cx="0" cy="4" rx="14" ry="4" fill="rgba(23,33,28,0.18)"/>' +
            '<path d="M -5 -4 L 0 4 L 5 -4 Z" fill="' + stroke + '"/>' +
            '<rect x="' + rx + '" y="-26" width="' + w + '" height="22" rx="11" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.8"/>' +
            '<text x="0" y="-11.5" text-anchor="middle" fill="' + textFill + '" class="map-pin-label">' + label + "</text>" +
            "</g>"
          );
        })
        .join("");

      const transform =
        "translate(" + state.panX + "," + state.panY + ") translate(380,230) scale(" + state.zoom + ") translate(-380,-230)";

      svg.innerHTML =
        '<g id="map-transform-layer" transform="' + transform + '">' +
        // Base land
        '<rect x="-200" y="-150" width="1160" height="760" fill="#e9efe7"/>' +
        // Parks (subtle botanical blocks)
        '<rect x="76" y="64" width="112" height="84" rx="14" fill="#d3e3d3"/>' +
        '<rect x="520" y="66" width="128" height="76" rx="14" fill="#d3e3d3"/>' +
        '<rect x="132" y="302" width="104" height="92" rx="16" fill="#d3e3d3"/>' +
        '<rect x="380" y="330" width="84" height="66" rx="12" fill="#d3e3d3"/>' +
        // River / canal curve
        '<path d="M 480 -80 C 460 60, 480 180, 445 270 C 420 335, 480 410, 560 540" fill="none" stroke="#c3dbe2" stroke-width="28" stroke-linecap="round"/>' +
        '<path d="M 480 -80 C 460 60, 480 180, 445 270 C 420 335, 480 410, 560 540" fill="none" stroke="#d5e7ec" stroke-width="18" stroke-linecap="round"/>' +
        // Secondary street grid
        '<g stroke="#f6f8f5" stroke-width="4" opacity="0.9">' +
        '<line x1="-100" y1="115" x2="860" y2="115"/>' +
        '<line x1="-100" y1="175" x2="860" y2="175"/>' +
        '<line x1="-100" y1="235" x2="860" y2="235"/>' +
        '<line x1="-100" y1="295" x2="860" y2="295"/>' +
        '<line x1="-100" y1="355" x2="860" y2="355"/>' +
        '<line x1="160" y1="-80" x2="160" y2="540"/>' +
        '<line x1="250" y1="-80" x2="250" y2="540"/>' +
        '<line x1="340" y1="-80" x2="340" y2="540"/>' +
        '<line x1="430" y1="-80" x2="430" y2="540"/>' +
        '<line x1="540" y1="-80" x2="540" y2="540"/>' +
        '<line x1="630" y1="-80" x2="630" y2="540"/>' +
        "</g>" +
        // Main avenues
        '<g stroke="#ffffff" stroke-width="8">' +
        '<line x1="-100" y1="205" x2="860" y2="205"/>' +
        '<line x1="295" y1="-80" x2="295" y2="540"/>' +
        '<path d="M 80 390 L 660 80" fill="none" stroke-width="6"/>' +
        "</g>" +
        // Subtle road labels
        '<g fill="#7c8b81" font-family="DM Sans, sans-serif" font-size="10" font-weight="600" letter-spacing="0.06em">' +
        '<text x="200" y="108">MIDTOWN</text>' +
        '<text x="345" y="198">DOWNTOWN</text>' +
        '<text x="556" y="114">EASTSIDE</text>' +
        '<text x="150" y="392">OAKWOOD</text>' +
        '<text x="530" y="352">RIVERSIDE</text>' +
        "</g>" +
        // Route path
        routeSvg +
        // User origin pin
        '<g transform="translate(' + origin.x + "," + origin.y + ')">' +
        '<circle cx="0" cy="0" r="14" fill="rgba(33,90,66,0.16)"/>' +
        '<circle cx="0" cy="0" r="6.5" fill="#2b6cb0" stroke="#ffffff" stroke-width="2.5"/>' +
        "</g>" +
        // Shop price pins
        pinsSvg +
        "</g>";

      svg.querySelectorAll("[data-pin-offer]").forEach((pin) => {
        const selectPin = () => {
          const offerId = pin.getAttribute("data-pin-offer");
          state.selectedOfferId = offerId;
          highlightSelectedCard(true);
          renderMap();
        };
        pin.addEventListener("click", selectPin);
        pin.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            selectPin();
          }
        });
      });

      // Selected preview footer inside map card
      if (selBar) {
        const selRow = rows.find((r) => r.offer.id === state.selectedOfferId);
        if (!selRow) {
          selBar.innerHTML = '<span class="map-selected-sub">Adjust filters to display shop pins on the map.</span>';
        } else {
          const st = getStatusMeta(selRow.offer.status, selRow.offer.qty);
          selBar.innerHTML =
            '<div class="map-selected-top">' +
            "<div>" +
            '<div class="map-selected-title">' +
            escapeHtml(selRow.shop.name) +
            "</div>" +
            '<div class="map-selected-sub">' +
            escapeHtml(selRow.shop.address) +
            " · " +
            selRow.distance.toFixed(1) +
            " mi · " +
            escapeHtml(st.short) +
            "</div></div>" +
            '<strong class="tabular" style="font-size:1.08rem">' +
            formatPrice(selRow.offer.price) +
            "</strong></div>" +
            '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
            '<button type="button" class="btn btn-primary btn-sm" id="map-route-btn">' +
            ICONS.route +
            " Draw route</button>" +
            '<button type="button" class="btn btn-secondary btn-sm" id="map-details-btn">View shop</button>' +
            "</div>";

          const mr = document.getElementById("map-route-btn");
          const md = document.getElementById("map-details-btn");
          if (mr) {
            mr.addEventListener("click", () => {
              state.routeOfferId = selRow.offer.id;
              renderMap();
              renderDirectionsPanel();
              showToast("Route shown to " + selRow.shop.name);
            });
          }
          if (md) md.addEventListener("click", () => openShopModal(selRow.offer.id));
        }
      }
    }

    function renderDirectionsPanel() {
      const card = document.getElementById("directions-card");
      if (!card) return;
      const { origin, rows } = currentData;
      const row = state.routeOfferId ? rows.find((r) => r.offer.id === state.routeOfferId) : null;
      if (!row) {
        card.hidden = true;
        return;
      }
      card.hidden = false;
      const isWalk = state.routeMode === "walk";
      const minutes = Math.max(2, Math.round(isWalk ? row.distance * 19 : row.distance * 4.2));
      const externalUrl =
        "https://www.openstreetmap.org/directions?engine=" +
        (isWalk ? "fossgis_osrm_foot" : "fossgis_osrm_car") +
        "&route=" +
        encodeURIComponent(origin.lat + "," + origin.lng + ";" + row.shop.lat + "," + row.shop.lng);

      card.innerHTML =
        '<div class="directions-head">' +
        '<div><strong style="font-family:Bricolage Grotesque,sans-serif;font-size:1.02rem">Directions to ' +
        escapeHtml(row.shop.name) +
        '</strong><div class="meta-line tabular">' +
        row.distance.toFixed(1) +
        " mi · Approx. " +
        minutes +
        " min " +
        (isWalk ? "walk" : "drive") +
        "</div></div>" +
        '<button type="button" class="btn btn-ghost btn-sm" id="close-route-btn">Clear</button>' +
        "</div>" +
        '<div class="segmented-group">' +
        '<button type="button" class="seg-btn' +
        (isWalk ? " is-active" : "") +
        '" data-mode="walk">Walk</button>' +
        '<button type="button" class="seg-btn' +
        (!isWalk ? " is-active" : "") +
        '" data-mode="drive">Drive</button>' +
        "</div>" +
        '<ol class="directions-steps">' +
        "<li>Start near <strong>" +
        escapeHtml(origin.label) +
        "</strong> heading toward " +
        escapeHtml(row.shop.streets[1] || "Main Ave") +
        ".</li>" +
        "<li>Continue toward <strong>" +
        escapeHtml(row.shop.district) +
        "</strong> for about " +
        Math.max(0.1, row.distance * 0.65).toFixed(1) +
        " mi.</li>" +
        "<li>Turn onto <strong>" +
        escapeHtml(row.shop.streets[0] || row.shop.address) +
        "</strong>; destination is at " +
        escapeHtml(row.shop.address) +
        ".</li>" +
        "</ol>" +
        '<div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap">' +
        '<a class="btn btn-secondary btn-sm" href="' +
        escapeAttr(externalUrl) +
        '" target="_blank" rel="noopener noreferrer">' +
        ICONS.external +
        " Open in OpenStreetMap</a>" +
        "</div>";

      card.querySelectorAll("[data-mode]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.routeMode = btn.getAttribute("data-mode") || "walk";
          renderMap();
          renderDirectionsPanel();
        });
      });
      const closeBtn = document.getElementById("close-route-btn");
      if (closeBtn) {
        closeBtn.addEventListener("click", () => {
          state.routeOfferId = null;
          renderMap();
          renderDirectionsPanel();
        });
      }
    }

    function highlightSelectedCard(scrollIntoView) {
      listEl.querySelectorAll(".shop-result-card").forEach((card) => {
        const active = card.getAttribute("data-offer-id") === state.selectedOfferId;
        card.classList.toggle("is-selected", active);
        if (active && scrollIntoView) {
          card.scrollIntoView({ behavior: "smooth", block: "nearest" });
        }
      });
    }

    // Event delegation for result cards
    listEl.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-action]");
      const card = e.target.closest(".shop-result-card");
      if (!card) return;
      const offerId = card.getAttribute("data-offer-id");

      if (btn) {
        const action = btn.getAttribute("data-action");
        state.selectedOfferId = offerId;
        if (action === "directions") {
          state.routeOfferId = offerId;
          highlightSelectedCard(false);
          renderMap();
          renderDirectionsPanel();
          const dc = document.getElementById("directions-card");
          if (dc && window.innerWidth < 1080) dc.scrollIntoView({ behavior: "smooth", block: "start" });
          showToast("Route drawn on the map");
          return;
        }
        if (action === "details") {
          highlightSelectedCard(false);
          renderMap();
          openShopModal(offerId);
          return;
        }
        if (action === "save") {
          const added = toggleSavedId(offerId);
          btn.classList.toggle("is-saved", added);
          btn.innerHTML = added ? ICONS.bookmarkFilled + " Saved" : ICONS.bookmark + " Save";
          showToast(added ? "Saved to your shortlist" : "Removed from shortlist");
          return;
        }
      }

      state.selectedOfferId = offerId;
      highlightSelectedCard(false);
      renderMap();
    });

    // Modal logic
    const backdrop = document.getElementById("shop-modal-backdrop");
    const modalContent = document.getElementById("shop-modal-content");
    const closeModalBtn = document.getElementById("shop-modal-close");

    function closeShopModal() {
      if (backdrop) {
        backdrop.classList.remove("is-open");
        document.body.style.overflow = "";
      }
    }

    function openShopModal(offerId) {
      if (!backdrop || !modalContent) return;
      const row = currentData.rows.find((r) => r.offer.id === offerId);
      if (!row) return;
      const { offer, product, shop, distance, origin } = row;
      const st = getStatusMeta(offer.status, offer.qty);
      const isSaved = getSavedIds().includes(offer.id);
      const osmUrl =
        "https://www.openstreetmap.org/directions?route=" +
        encodeURIComponent(origin.lat + "," + origin.lng + ";" + shop.lat + "," + shop.lng);

      modalContent.innerHTML =
        '<div class="modal-head">' +
        "<div>" +
        '<div class="meta-line"><span>' +
        escapeHtml(shop.district) +
        '</span><span class="meta-sep">·</span><span class="tabular">' +
        distance.toFixed(1) +
        " mi away</span><span class=\"meta-sep\">·</span><span>" +
        shop.rating.toFixed(1) +
        " (" +
        shop.reviews +
        " reviews)</span></div>" +
        '<h2 style="font-size:1.5rem;margin-top:4px">' +
        escapeHtml(shop.name) +
        "</h2></div>" +
        '<button type="button" class="modal-close" id="modal-close-inner" aria-label="Close shop details">✕</button>' +
        "</div>" +
        '<div class="modal-body">' +
        '<div class="modal-product-row">' +
        '<div class="modal-product-img">' +
        getProductVisualHTML(product) +
        "</div>" +
        "<div>" +
        '<div class="meta-line">' +
        escapeHtml(product.category) +
        "</div>" +
        '<h3 style="font-size:1.15rem;margin-top:2px">' +
        escapeHtml(product.name) +
        "</h3>" +
        '<div style="display:flex;align-items:baseline;gap:12px;margin-top:8px">' +
        '<strong class="tabular" style="font-size:1.4rem;font-family:Bricolage Grotesque,sans-serif">' +
        formatPrice(offer.price) +
        "</strong>" +
        '<span class="status-text ' +
        st.cls +
        '">' +
        st.icon +
        " " +
        escapeHtml(st.label) +
        "</span></div>" +
        '<p style="font-size:0.86rem;color:var(--ink-muted);margin-top:6px">Sample demo price and inventory. Confirm directly with the shop before traveling.</p>' +
        "</div></div>" +
        '<div class="detail-grid">' +
        '<div><div class="detail-label">Address</div><div class="detail-val">' +
        escapeHtml(shop.address) +
        "</div></div>" +
        '<div><div class="detail-label">Phone</div><div class="detail-val"><a href="tel:' +
        escapeAttr(shop.phone.replace(/[^+\d]/g, "")) +
        '">' +
        escapeHtml(shop.phone) +
        "</a></div></div>" +
        '<div><div class="detail-label">Opening hours</div><div class="detail-val">' +
        escapeHtml(shop.hours) +
        "</div></div>" +
        '<div><div class="detail-label">Pickup option</div><div class="detail-val">' +
        escapeHtml(shop.pickup) +
        "</div></div>" +
        "</div></div>" +
        '<div class="modal-foot">' +
        '<button type="button" class="btn btn-primary" id="modal-route-btn">' +
        ICONS.route +
        " Show route on map</button>" +
        '<button type="button" class="btn btn-secondary" id="modal-copy-btn">Copy address</button>' +
        '<a class="btn btn-secondary" href="' +
        escapeAttr(osmUrl) +
        '" target="_blank" rel="noopener noreferrer">' +
        ICONS.external +
        " External map</a>" +
        '<button type="button" class="btn btn-ghost' +
        (isSaved ? " is-saved" : "") +
        '" id="modal-save-btn">' +
        (isSaved ? ICONS.bookmarkFilled + " Saved" : ICONS.bookmark + " Save offer") +
        "</button></div>";

      backdrop.classList.add("is-open");
      document.body.style.overflow = "hidden";

      const innerClose = document.getElementById("modal-close-inner");
      if (innerClose) innerClose.addEventListener("click", closeShopModal);

      const mr = document.getElementById("modal-route-btn");
      if (mr) {
        mr.addEventListener("click", () => {
          state.routeOfferId = offerId;
          closeShopModal();
          renderMap();
          renderDirectionsPanel();
          const mapShell = document.querySelector(".map-shell");
          if (mapShell && window.innerWidth < 1080) mapShell.scrollIntoView({ behavior: "smooth" });
          showToast("Route drawn to " + shop.name);
        });
      }

      const cp = document.getElementById("modal-copy-btn");
      if (cp) {
        cp.addEventListener("click", () => {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(shop.address).then(
              () => showToast("Address copied to clipboard"),
              () => showToast(shop.address)
            );
          } else {
            showToast(shop.address);
          }
        });
      }

      const sv = document.getElementById("modal-save-btn");
      if (sv) {
        sv.addEventListener("click", () => {
          const added = toggleSavedId(offerId);
          sv.classList.toggle("is-saved", added);
          sv.innerHTML = added ? ICONS.bookmarkFilled + " Saved" : ICONS.bookmark + " Save offer";
          renderAll();
          showToast(added ? "Saved to your shortlist" : "Removed from shortlist");
        });
      }
    }

    if (closeModalBtn) closeModalBtn.addEventListener("click", closeShopModal);
    if (backdrop) {
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) closeShopModal();
      });
    }
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && backdrop && backdrop.classList.contains("is-open")) {
        closeShopModal();
      }
    });

    // Initial render
    renderAll();
  }

  /* ---------------------------------------------------------
     PAGE: ABOUT.HTML
     --------------------------------------------------------- */
  function initAboutPage() {
    const form = document.getElementById("suggest-shop-form");
    const feedback = document.getElementById("suggest-shop-feedback");
    if (!form || !feedback) return;

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const shopName = (form.querySelector("#shop-name").value || "").trim();
      const district = (form.querySelector("#shop-district").value || "").trim();
      const details = (form.querySelector("#shop-details").value || "").trim();

      if (!shopName || !district) {
        feedback.hidden = false;
        feedback.className = "gps-status is-error";
        feedback.textContent = "Please enter both a shop name and neighborhood before submitting.";
        return;
      }

      feedback.hidden = false;
      feedback.className = "form-success";
      feedback.textContent =
        'Thanks! Your suggestion for "' +
        shopName +
        '" in ' +
        district +
        (details ? " (" + details + ")" : "") +
        " was validated locally. Because this is a static demo site, no data was sent to a server.";
      form.reset();
      showToast("Shop suggestion validated locally");
    });
  }

  /* ---------------------------------------------------------
     BOOTSTRAP
     --------------------------------------------------------- */
  document.addEventListener("DOMContentLoaded", () => {
    initNavigation();
    const page = document.body.getAttribute("data-page");
    if (page === "home") initHomePage();
    if (page === "search") initSearchPage();
    if (page === "results") initResultsPage();
    if (page === "about") initAboutPage();
  });
})();

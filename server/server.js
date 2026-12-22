import express from "express";
import cors from "cors";

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: "10mb" }));

// In-memory campaign slides
const slides = [
  {
    id: 1,
    title: "WISTORIA",
    collection: "RUNWAY WINTER / HAUTE COUTURE",
    caption: "Cascading Silk Fringe Look — Haute Couture 2026",
    image: "/images/homepage_slide_1.webp",
    mobileImage: "/images/homepage_slide_1.webp",
    objectPosition: "center center",
    linkText: "EXPLORE THE CAMPAIGN",
    linkUrl: "#campaign"
  },
  {
    id: 2,
    title: "WISTORIA",
    collection: "SCULPTURAL DRAPERY",
    caption: "Sculptural Draped Eveningwear in Antique White",
    image: "/images/homepage_slide_2.webp",
    mobileImage: "/images/homepage_slide_2.webp",
    objectPosition: "center center",
    linkText: "VIEW COLLECTION",
    linkUrl: "#drapery"
  },
  {
    id: 3,
    title: "WISTORIA",
    collection: "ARTISANAL EDITIONS",
    caption: "Floral Embroidered Caftan with Artisanal Fringe",
    image: "/images/homepage_slide_3.webp",
    mobileImage: "/images/homepage_slide_3.webp",
    objectPosition: "center center",
    linkText: "DISCOVER EDITIONS",
    linkUrl: "#editions"
  }
];

// Product catalog
const products = [
  {
    id: "prod-liquid-gold-1",
    name: "Sculptural Liquid Gold Gown",
    color: "Antique Champagne",
    category: "Ready-to-Wear",
    subcategory: "Gowns",
    price: 200,
    currency: "USD",
    currencySymbol: "$",
    badge: "Couture Edition",
    image: "/images/campaign_02.jpg",
    description: "Grecian draped column gown crafted from molten metallic satin with fluid cowl back.",
    details: ["Metallic Silk Blend", "Bias-cut silhouette", "Floor-sweeping train", "Hand-finished edges"],
    sizes: ["FR 34", "FR 36", "FR 38", "FR 40"],
    inStock: true
  },
  {
    id: "prod-wistoria-7",
    name: "Architectural Cape Fringe Gown",
    color: "Canary Yellow",
    category: "Ready-to-Wear",
    subcategory: "Gowns",
    price: 200,
    currency: "USD",
    currencySymbol: "$",
    badge: "Couture Edition",
    image: "/images/wistoria_7.jpg",
    description: "Floor-sweeping gown in soft canary silk featuring an architectural draped wing capelet and dense cascading fringe skirt.",
    details: ["100% Fluid Silk Satin", "Dense hand-knotted fringe skirt", "Architectural draped wing capelet", "Concealed back zip"],
    sizes: ["FR 34", "FR 36", "FR 38", "FR 40"],
    inStock: true
  },
  {
    id: "prod-01",
    name: "Cascading Fringe Batwing Dress",
    color: "Ivory White",
    category: "Ready-to-Wear",
    subcategory: "Dresses",
    price: 150,
    currency: "USD",
    badge: "Runway Exclusive",
    image: "/images/product_fringe_dress.jpg",
    description: "Batwing hooded mini dress rendered in fluid silk jersey with artisanal cascading floor-length fringe trim.",
    details: ["100% Silk Jersey", "Hand-knotted fringe hem & sleeves", "Concealed back zip", "Dry clean only", "Made in France"],
    sizes: ["FR 34", "FR 36", "FR 38", "FR 40"],
    inStock: true
  },
  {
    id: "prod-02",
    name: "Cylindrical Metallic Minaudière",
    color: "Mirror Silver",
    category: "Bags",
    subcategory: "Evening Clutches",
    price: 175,
    currency: "USD",
    badge: "Iconic Piece",
    image: "/images/product_cylinder_clutch.jpg",
    description: "Sculptural high-polish stainless steel cylinder clutch with push-lock jewel clasp and removable fine chain strap.",
    details: ["High-gloss polished metal", "Nappa lambskin lining", "Engraved WISTORIA logo", "Dimensions: 22cm x 9cm"],
    sizes: ["One Size"],
    inStock: true
  },
  {
    id: "prod-03",
    name: "Draped Silk Fringe Tunic Dress",
    color: "Rich Espresso",
    category: "Ready-to-Wear",
    subcategory: "Dresses",
    price: 165,
    currency: "USD",
    badge: "Runway Look 01",
    image: "/images/campaign_01.jpg",
    description: "Deep V-neck draped mini tunic dress in rich espresso brown silk with cascading sleeve fringe.",
    details: ["100% Hammered Silk", "Asymmetric draped silhouette", "Dramatic fringe sleeve detailing", "Made in Italy"],
    sizes: ["FR 36", "FR 38", "FR 40"],
    inStock: true
  },
  {
    id: "prod-04",
    name: "Sculptural Liquid Gold Gown",
    color: "Antique Champagne",
    category: "Ready-to-Wear",
    subcategory: "Gowns",
    price: 185,
    currency: "USD",
    badge: "Couture Edition",
    image: "/images/campaign_02.jpg",
    description: "Grecian draped column gown crafted from molten metallic satin with fluid cowl back.",
    details: ["Metallic Silk Blend", "Bias-cut silhouette", "Floor-sweeping train", "Hand-finished edges"],
    sizes: ["FR 34", "FR 36", "FR 38"],
    inStock: true
  },
  {
    id: "prod-05",
    name: "Architectural Wool Fringe Overcoat",
    color: "Obsidian Black",
    category: "Ready-to-Wear",
    subcategory: "Coats",
    price: 180,
    currency: "USD",
    badge: "New Season",
    image: "/images/campaign_03.jpg",
    description: "Sharp sculpted shoulder overcoat in virgin wool with cascading low-tier fringe accents.",
    details: ["100% Virgin Wool", "Structured padded shoulder", "Silk lining", "Made in Italy"],
    sizes: ["FR 36", "FR 38", "FR 40"],
    inStock: true
  },
  {
    id: "prod-wistoria-1",
    name: "Ombré Silk Chiffon Draped Gown",
    color: "Terracotta Sunset",
    category: "Ready-to-Wear",
    subcategory: "Gowns",
    price: 200,
    currency: "USD",
    currencySymbol: "$",
    badge: "Runway Exclusive",
    image: "/images/wistoria_1.jpg",
    description: "Floor-length ombré silk chiffon gown with dramatic open back and fluid cascading shoulder drapes.",
    details: ["100% Ombré Silk Chiffon", "Sweeping shoulder train", "Lightweight silk crepe lining", "Made in France"],
    sizes: ["FR 34", "FR 36", "FR 38", "FR 40"],
    inStock: true
  },
  {
    id: "prod-wistoria-6",
    name: "Asymmetric Silk Cape Mini Dress",
    color: "Chartreuse Green",
    category: "Ready-to-Wear",
    subcategory: "Dresses",
    price: 200,
    currency: "USD",
    currencySymbol: "$",
    badge: "New Arrival",
    image: "/images/wistoria_6.jpg",
    description: "Sculptural one-shoulder mini dress cut from fluid chartreuse silk satin with an asymmetric cape sleeve.",
    details: ["100% Heavy Silk Satin", "High-neck band collar", "Cascading cape drape", "Concealed rear zip"],
    sizes: ["FR 34", "FR 36", "FR 38", "FR 40"],
    inStock: true
  },
  {
    id: "prod-wistoria-5",
    name: "Tiered Cascade Silk Ruffle Dress",
    color: "Pearl White",
    category: "Ready-to-Wear",
    subcategory: "Dresses",
    price: 200,
    currency: "USD",
    currencySymbol: "$",
    badge: "Atelier Edition",
    image: "/images/wistoria_5.jpg",
    description: "Voluminous high-neck mini dress crafted from tiers of fluid pearl white silk with dramatic cascading ruffles.",
    details: ["100% Silk Organza & Satin", "Tiered cascade ruffles", "Inner tailored slip", "Dry clean only"],
    sizes: ["FR 34", "FR 36", "FR 38", "FR 40"],
    inStock: true
  },
  {
    id: "prod-wistoria-4",
    name: "Fluid Asymmetric Satin Halter Gown",
    color: "Cerulean Blue",
    category: "Ready-to-Wear",
    subcategory: "Gowns",
    price: 200,
    currency: "USD",
    currencySymbol: "$",
    badge: "Haute Couture",
    image: "/images/wistoria_4.jpg",
    description: "Grecian high-neck halter gown in cerulean blue liquid satin featuring an asymmetric handkerchief cascading hem.",
    details: ["100% Fluid Liquid Silk Satin", "High gathered halter neck", "Asymmetric handkerchief hem", "Made in France"],
    sizes: ["FR 34", "FR 36", "FR 38", "FR 40"],
    inStock: true
  },
  {
    id: "prod-wistoria-3",
    name: "High-Neck Asymmetric Silk Halter Gown",
    color: "Champagne Gold",
    category: "Ready-to-Wear",
    subcategory: "Gowns",
    price: 200,
    currency: "USD",
    currencySymbol: "$",
    badge: "Runway Exclusive",
    image: "/images/wistoria_3.jpg",
    description: "Gleaming champagne satin halter gown cut with an asymmetric waterfall hemline and gathered high collar.",
    details: ["100% Molten Silk Satin", "Gathered high collar", "Asymmetric waterfall hem", "Low-cut back"],
    sizes: ["FR 34", "FR 36", "FR 38", "FR 40"],
    inStock: true
  },
  {
    id: "prod-wistoria-2",
    name: "Grecian Shimmer Ruched Draped Dress",
    color: "Molten Champagne",
    category: "Ready-to-Wear",
    subcategory: "Dresses",
    price: 200,
    currency: "USD",
    currencySymbol: "$",
    badge: "Atelier Edition",
    image: "/images/wistoria_2.jpg",
    description: "Sculptural deep-V crossover dress in shimmering champagne lurex mesh with intricate hand-ruched draping.",
    details: ["Fine Shimmer Lurex Mesh", "Hand-ruched Grecian wrap", "Cascading scarf drape", "Silk jersey lining"],
    sizes: ["FR 34", "FR 36", "FR 38", "FR 40"],
    inStock: true
  },
  {
    id: "prod-wistoria-8",
    name: "Off-the-Shoulder Silk Fringe Caftan Gown",
    color: "Dusty Rose",
    category: "Ready-to-Wear",
    subcategory: "Gowns",
    price: 200,
    currency: "USD",
    currencySymbol: "$",
    badge: "Haute Couture",
    image: "/images/wistoria_8.jpg",
    description: "Off-the-shoulder draped caftan gown in dusty rose fluid silk with sweeping batwing sleeves and cascading hand-tied fringe.",
    details: ["100% Fluid Silk Satin", "Cascading hand-tied fringe trim", "Off-the-shoulder ribbon ties", "Floor-sweeping hem"],
    sizes: ["FR 34", "FR 36", "FR 38", "FR 40"],
    inStock: true
  }
];

// In-memory cart
let cart = [
  {
    id: "cart-item-1",
    productId: "prod-01",
    name: "Cascading Fringe Batwing Dress",
    color: "Ivory White",
    size: "FR 36",
    price: 150,
    quantity: 1,
    image: "/images/product_fringe_dress.jpg"
  }
];

// Announcement bar configuration
const announcement = {
  message: "Free shipping for orders over $300",
  freeShippingThreshold: 300,
  currency: "USD",
  currencySymbol: "$",
  enabled: true
};

// Navigation menu tree
const navigationMenu = {
  mainCategories: [
    {
      title: "COLLECTIONS",
      items: [
        { name: "Winter Haute Couture 2026", url: "#winter-2026", isHighlight: true },
        { name: "The Fringe Edit", url: "#fringe-edit" },
        { name: "Runway Lookbook", url: "#lookbook" },
        { name: "Archive & Editions", url: "#archive" }
      ]
    },
    {
      title: "READY-TO-WEAR",
      items: [
        { name: "All Ready-to-Wear", url: "#all-rtw" },
        { name: "Dresses & Gowns", url: "#dresses" },
        { name: "Coats & Outerwear", url: "#coats" },
        { name: "Tailoring & Jackets", url: "#tailoring" },
        { name: "Tops & Tunics", url: "#tops" }
      ]
    },
    {
      title: "ACCESSORIES & BAGS",
      items: [
        { name: "Minaudières & Clutches", url: "#clutches" },
        { name: "Structured Leather Bags", url: "#leather" },
        { name: "Footwear & Boots", url: "#footwear" },
        { name: "Fine Jewellery & Objects", url: "#jewellery" }
      ]
    },
    {
      title: "MAISON WISTORIA",
      items: [
        { name: "The Philosophy", url: "#philosophy" },
        { name: "Craftsmanship & Atelier", url: "#atelier" },
        { name: "Stores & Salons", url: "#stores" },
        { name: "Client Services", url: "#services" }
      ]
    }
  ],
  footerLinks: [
    { name: "Client Advisor", url: "#advisor" },
    { name: "Book an Appointment", url: "#appointment" },
    { name: "Shipping & Returns", url: "#shipping" },
    { name: "Legal & Privacy", url: "#privacy" }
  ]
};

// Helper: Cart summary calculator
const calculateCartSummary = () => {
  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const qualifiesForFreeShipping = subtotal >= announcement.freeShippingThreshold;
  const remainingForFreeShipping = qualifiesForFreeShipping
    ? 0
    : announcement.freeShippingThreshold - subtotal;

  return {
    items: cart,
    itemCount,
    subtotal,
    currencySymbol: announcement.currencySymbol,
    freeShippingThreshold: announcement.freeShippingThreshold,
    qualifiesForFreeShipping,
    remainingForFreeShipping
  };
};

// Routes
app.get("/api/announcement", (req, res) => {
  res.json(announcement);
});

app.get("/api/slides", (req, res) => {
  res.json(slides);
});

app.get("/api/navigation", (req, res) => {
  res.json(navigationMenu);
});

app.get("/api/products", (req, res) => {
  res.json(products);
});

app.get("/api/search", (req, res) => {
  const query = (req.query.q || "").toLowerCase().trim();
  if (!query) {
    return res.json({ query: "", results: products.slice(0, 3), popular: ["Fringe Dress", "Minaudière", "Runway", "Silk Gown"] });
  }
  const filtered = products.filter(
    (p) =>
      p.name.toLowerCase().includes(query) ||
      p.color.toLowerCase().includes(query) ||
      p.category.toLowerCase().includes(query) ||
      p.description.toLowerCase().includes(query)
  );
  res.json({
    query,
    count: filtered.length,
    results: filtered,
    popular: ["Fringe Dress", "Minaudière", "Runway", "Silk Gown"]
  });
});

app.get("/api/cart", (req, res) => {
  res.json(calculateCartSummary());
});

app.post("/api/cart", (req, res) => {
  const { productId, size } = req.body;
  const product = products.find((p) => p.id === productId);
  if (!product) {
    return res.status(404).json({ error: "Product not found" });
  }

  const existingIndex = cart.findIndex(
    (item) => item.productId === productId && item.size === (size || "FR 36")
  );

  if (existingIndex > -1) {
    cart[existingIndex].quantity += 1;
  } else {
    cart.push({
      id: "cart-item-" + Date.now(),
      productId: product.id,
      name: product.name,
      color: product.color,
      size: size || (product.sizes ? product.sizes[0] : "One Size"),
      price: product.price,
      quantity: 1,
      image: product.image
    });
  }

  res.json(calculateCartSummary());
});

app.put("/api/cart/:id", (req, res) => {
  const { id } = req.params;
  const { quantity } = req.body;
  const index = cart.findIndex((item) => item.id === id);

  if (index === -1) {
    return res.status(404).json({ error: "Item not in cart" });
  }

  if (quantity <= 0) {
    cart.splice(index, 1);
  } else {
    cart[index].quantity = quantity;
  }

  res.json(calculateCartSummary());
});

app.delete("/api/cart/:id", (req, res) => {
  const { id } = req.params;
  cart = cart.filter((item) => item.id !== id);
  res.json(calculateCartSummary());
});

// Clear cart endpoint
app.post("/api/cart/clear", (req, res) => {
  cart = [];
  res.json(calculateCartSummary());
});

// Paystack Gateway: Initialize transaction
app.post("/api/checkout/initialize", (req, res) => {
  const { email, fullName, subtotal, shippingFee, total, items } = req.body;
  const reference = `pstk_${Date.now()}_${Math.floor(Math.random() * 900000 + 100000)}`;
  const paystackPublicKey = process.env.PAYSTACK_PUBLIC_KEY || "pk_test_sample_wistoria_sandbox";

  res.json({
    status: true,
    message: "Paystack initialization successful",
    reference,
    publicKey: paystackPublicKey,
    amount: Math.round(Number(total || subtotal) * 100),
    currency: "USD",
    email: email || "client@maisonwistoria.com"
  });
});

// Paystack Gateway: Verify transaction (All test transactions succeed)
app.post("/api/checkout/verify", (req, res) => {
  const { reference, email, fullName, shippingAddress, subtotal, shippingFee, total, items } = req.body;
  const orderId = `WST-${Math.floor(100000 + Math.random() * 900000)}`;
  const now = new Date();

  // Clear cart upon successful checkout
  cart = [];

  const completedOrder = {
    orderId,
    reference: reference || `pstk_${Date.now()}`,
    gateway: "Paystack",
    status: "Processing",
    paid: true,
    date: now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    paidAt: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    subtotal: Number(subtotal) || 0,
    shippingFee: Number(shippingFee) || 0,
    total: Number(total) || 0,
    items: items || [],
    customer: {
      fullName: fullName || "Valued Client",
      email: email || "client@maisonwistoria.com",
      address: shippingAddress || "Maison Delivery"
    }
  };

  orders.unshift(completedOrder);

  // Decrement inventory stock for purchased items
  if (Array.isArray(items)) {
    for (const bought of items) {
      const prod = products.find((p) => p.id === bought.productId || p.id === bought.id);
      if (prod && typeof prod.stock === "number") {
        prod.stock = Math.max(0, prod.stock - (Number(bought.quantity) || 1));
        prod.inStock = prod.stock > 0;
      }
    }
  }

  res.json({
    status: true,
    message: "Transaction verified successfully via Paystack",
    order: completedOrder
  });
});

// ============================================================
// AUTH & ADMIN ROUTES (Users, Orders, Inventory, Image Upload)
// ============================================================

const users = [
  {
    id: "admin-1",
    username: "admin",
    email: "jwinger771@gmail.com",
    password: process.env.ADMIN_PASSWORD || "Keyb0@rd",
    first_name: "Maison",
    last_name: "Admin",
    role: "admin"
  }
];

const orders = [
  {
    orderId: "WST-482910",
    reference: "pstk_seed_482910",
    gateway: "Paystack",
    status: "Processing",
    paid: true,
    date: "Dec 2, 2026",
    paidAt: "14:20",
    subtotal: 400,
    shippingFee: 0,
    total: 400,
    items: [
      {
        productId: "prod-liquid-gold-1",
        name: "Sculptural Liquid Gold Gown",
        size: "S",
        quantity: 2,
        price: 200
      }
    ],
    customer: {
      fullName: "Amara Vance",
      email: "amara.vance@example.com",
      address: "18 Rue Saint-Honoré, Paris"
    }
  },
  {
    orderId: "WST-391044",
    reference: "pstk_seed_391044",
    gateway: "Paystack",
    status: "Shipped",
    paid: true,
    date: "Dec 1, 2026",
    paidAt: "10:05",
    subtotal: 200,
    shippingFee: 25,
    total: 225,
    items: [
      {
        productId: "prod-wistoria-7",
        name: "Architectural Cape Fringe Gown",
        size: "M",
        quantity: 1,
        price: 200
      }
    ],
    customer: {
      fullName: "Elena Laurent",
      email: "elena@example.com",
      address: "421 Madison Ave, New York"
    }
  }
];

// Ensure every product has numeric stock
products.forEach((p) => {
  if (typeof p.stock !== "number") p.stock = 12;
});

app.post("/api/auth/register", (req, res) => {
  const { username, email, password, first_name, last_name } = req.body || {};
  const cleanEmail = (email || "").trim().toLowerCase();
  const cleanUsername = (username || "").trim();

  if (!cleanUsername || !cleanEmail || !password) {
    return res.status(400).json({ error: "Username, email, and password are required." });
  }
  if (users.some((u) => u.email.toLowerCase() === cleanEmail || u.username.toLowerCase() === cleanUsername.toLowerCase())) {
    return res.status(409).json({ error: "An account with this email or username already exists." });
  }

  const newUser = {
    id: `user-${Date.now()}`,
    username: cleanUsername,
    email: cleanEmail,
    password,
    first_name: (first_name || cleanUsername).trim(),
    last_name: (last_name || "").trim(),
    role: "customer"
  };
  users.push(newUser);
  const { password: _, ...safeUser } = newUser;
  res.json({ user: safeUser });
});

app.post("/api/auth/login", (req, res) => {
  const { identifier, email, password } = req.body || {};
  const lookup = (identifier || email || "").trim().toLowerCase();
  const found = users.find(
    (u) => (u.email.toLowerCase() === lookup || u.username.toLowerCase() === lookup) && u.password === password
  );
  if (!found) {
    return res.status(401).json({ error: "Invalid credentials." });
  }
  const { password: _, ...safeUser } = found;
  res.json({ user: safeUser });
});

// Admin: Orders
app.get("/api/admin/orders", (req, res) => {
  res.json(orders);
});

app.patch("/api/admin/orders/:orderId", (req, res) => {
  const { orderId } = req.params;
  const { status } = req.body || {};
  const order = orders.find((o) => o.orderId === orderId);
  if (!order) return res.status(404).json({ error: "Order not found" });
  if (status) order.status = status;
  res.json(order);
});

// Admin: Upload product image (base64 dataUrl -> client/public/images/uploads/)
app.post("/api/admin/upload", (req, res) => {
  const { filename, dataUrl } = req.body || {};
  if (!dataUrl || typeof dataUrl !== "string") {
    return res.status(400).json({ error: "Image dataUrl is required" });
  }
  const match = dataUrl.match(/^data:image\/([a-zA-Z0-9+]+);base64,(.+)$/);
  if (!match) {
    return res.status(400).json({ error: "Invalid image format" });
  }

  const ext = match[1].replace("jpeg", "jpg").replace("+xml", "");
  const baseName = path.basename(filename || "product", path.extname(filename || "")).replace(/[^a-zA-Z0-9_-]/g, "_") || "product";
  const safeName = `${baseName}_${Date.now()}.${ext}`;
  const uploadsDir = path.resolve(__dirname, "../client/public/images/uploads");

  fs.mkdirSync(uploadsDir, { recursive: true });
  fs.writeFileSync(path.join(uploadsDir, safeName), Buffer.from(match[2], "base64"));

  res.json({ url: `/images/uploads/${safeName}` });
});

// Admin: Create product
app.post("/api/admin/products", (req, res) => {
  const { name, price, color, category, image, stock, description } = req.body || {};
  if (!name || !name.trim()) {
    return res.status(400).json({ error: "Product name is required" });
  }
  const numericStock = Math.max(0, Number(stock ?? 10));
  const numericPrice = Math.max(0, Number(price ?? 200));
  const newProduct = {
    id: `prod-${Date.now()}`,
    name: name.trim(),
    color: (color || "Atelier Edition").trim(),
    category: (category || "Ready-to-Wear").trim(),
    subcategory: (category || "Dresses").trim(),
    price: numericPrice,
    priceFormatted: `$${numericPrice.toLocaleString()}`,
    currency: "USD",
    currencySymbol: "$",
    badge: "New Arrival",
    image: image || "/images/campaign_02.jpg",
    gallery: [image || "/images/campaign_02.jpg"],
    description: (description || "Handcrafted Wistoria couture piece.").trim(),
    shortDescription: (description || "Handcrafted Wistoria couture piece.").trim(),
    fullDescription: (description || "Handcrafted Wistoria couture piece.").trim(),
    details: ["Atelier Hand-Finished", "Dry clean only"],
    sizes: ["XXS", "XS", "S", "M", "L", "XL", "XXL"],
    stock: numericStock,
    inStock: numericStock > 0
  };
  products.unshift(newProduct);
  res.status(201).json(newProduct);
});

// Admin: Edit product (name, price, color, category, image, stock/inventory, description)
app.put("/api/admin/products/:id", (req, res) => {
  const { id } = req.params;
  const idx = products.findIndex((p) => p.id === id);
  if (idx === -1) return res.status(404).json({ error: "Product not found" });

  const existing = products[idx];
  const { name, price, color, category, image, stock, description, inStock } = req.body || {};

  const nextPrice = price !== undefined ? Math.max(0, Number(price)) : existing.price;
  const nextStock = stock !== undefined ? Math.max(0, Number(stock)) : existing.stock;
  const nextInStock = inStock !== undefined ? Boolean(inStock) : nextStock > 0;

  products[idx] = {
    ...existing,
    ...(name !== undefined ? { name: name.trim() } : {}),
    ...(color !== undefined ? { color: color.trim() } : {}),
    ...(category !== undefined ? { category: category.trim() } : {}),
    ...(image !== undefined ? { image, gallery: [image, ...(existing.gallery || []).slice(1)] } : {}),
    ...(description !== undefined ? { description, shortDescription: description, fullDescription: description } : {}),
    price: nextPrice,
    priceFormatted: `$${nextPrice.toLocaleString()}`,
    stock: nextStock,
    inStock: nextInStock
  };

  res.json(products[idx]);
});

// Admin: Delete product
app.delete("/api/admin/products/:id", (req, res) => {
  const { id } = req.params;
  const idx = products.findIndex((p) => p.id === id);
  if (idx === -1) return res.status(404).json({ error: "Product not found" });
  const [removed] = products.splice(idx, 1);
  res.json({ deleted: true, id: removed.id });
});

app.listen(PORT, () => {
  console.log(`[WISTORIA API] Server listening on http://localhost:${PORT}`);
});

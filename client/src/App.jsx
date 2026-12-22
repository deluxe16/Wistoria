import React, { useState, useEffect, lazy, Suspense } from 'react';
import AnnouncementBar from './components/AnnouncementBar';
import Header from './components/Header';
import HeroSlideshow from './components/HeroSlideshow';
import NavigationDrawer from './components/NavigationDrawer';
import ShoppingBagDrawer from './components/ShoppingBagDrawer';
import { SHOP_PRODUCTS } from './data/shopProducts';

const SearchModal = lazy(() => import('./components/SearchModal'));
const CheckoutModal = lazy(() => import('./components/CheckoutModal'));
const AuthModal = lazy(() => import('./components/AuthModal'));
const ShopPage = lazy(() => import('./pages/ShopPage'));
const ProductPage = lazy(() => import('./pages/ProductPage'));
const AdminPage = lazy(() => import('./pages/AdminPage'));

const DEFAULT_ANNOUNCEMENT = {
  message: "Free shipping for orders over $300",
  freeShippingThreshold: 300,
  currency: "USD",
  currencySymbol: "$"
};

const DEFAULT_SLIDES = [
  { 
    id: 1, 
    image: "/images/homepage_slide_1.webp", 
    caption: "Wistoria Haute Couture — Cascading Silk Fringe Look",
    objectPosition: "center center"
  },
  { 
    id: 2, 
    image: "/images/homepage_slide_2.webp", 
    caption: "Sculptural Draped Eveningwear in Antique White",
    objectPosition: "center center"
  },
  { 
    id: 3, 
    image: "/images/homepage_slide_3.webp", 
    caption: "Floral Embroidered Caftan with Artisanal Fringe",
    objectPosition: "center center"
  }
];

const DEFAULT_MENU = {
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
        { name: "Tailoring & Jackets", url: "#tailoring" }
      ]
    },
    {
      title: "ACCESSORIES & BAGS",
      items: [
        { name: "Minaudières & Clutches", url: "#clutches" },
        { name: "Structured Leather Bags", url: "#leather" },
        { name: "Footwear & Boots", url: "#footwear" }
      ]
    },
    {
      title: "MAISON WISTORIA",
      items: [
        { name: "The Philosophy", url: "#philosophy" },
        { name: "Craftsmanship & Atelier", url: "#atelier" },
        { name: "Stores & Salons", url: "#stores" }
      ]
    }
  ]
};

const DEFAULT_CART = {
  items: [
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
  ],
  itemCount: 1,
  subtotal: 150,
  freeShippingThreshold: 300,
  qualifiesForFreeShipping: false,
  remainingForFreeShipping: 150
};

export default function App() {
  const [announcement, setAnnouncement] = useState(DEFAULT_ANNOUNCEMENT);
  const [slides, setSlides]             = useState(DEFAULT_SLIDES);
  const [menuData, setMenuData]         = useState(DEFAULT_MENU);
  const [cartData, setCartData]         = useState(DEFAULT_CART);
  const [products, setProducts]         = useState(SHOP_PRODUCTS);

  const [isMenuOpen,     setIsMenuOpen]     = useState(false);
  const [isSearchOpen,   setIsSearchOpen]   = useState(false);
  const [isBagOpen,      setIsBagOpen]      = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isAuthOpen,     setIsAuthOpen]     = useState(false);
  const [customer,       setCustomer]       = useState(() => {
    try {
      const saved = localStorage.getItem('wistoria_customer');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  // Hash-based routing to support #shop, #product/:id, and home
  const [currentHash, setCurrentHash] = useState(() => window.location.hash || '');

  useEffect(() => {
    const handleHashChange = () => {
      setCurrentHash(window.location.hash || '');
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const isAdminView = currentHash === '#admin' || currentHash.startsWith('#admin/');
  const isProductView = !isAdminView && currentHash.startsWith('#product');
  const routeProductId = isProductView 
    ? currentHash.replace(/^#product\/?/, '') || 'prod-liquid-gold-1'
    : null;

  const isShopView = !isAdminView && !isProductView && (currentHash === '#shop' || currentHash.startsWith('#shop'));

  useEffect(() => {
    if (isProductView || isAdminView) {
      document.body.classList.add('product-view-active');
      document.body.classList.remove('shop-view-active');
      window.scrollTo(0, 0);
    } else if (isShopView) {
      document.body.classList.add('shop-view-active');
      document.body.classList.remove('product-view-active');
      window.scrollTo(0, 0);
    } else {
      document.body.classList.remove('shop-view-active', 'product-view-active');
    }
  }, [isShopView, isProductView, isAdminView, routeProductId]);

  /* ── Fetch backend data ─────────────────────────────────── */
  useEffect(() => {
    fetch('/api/announcement')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d && setAnnouncement(d))
      .catch(() => {});

    fetch('/api/slides')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => Array.isArray(d) && d.length > 0 && setSlides(d))
      .catch(() => {});

    fetch('/api/navigation')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d && setMenuData(d))
      .catch(() => {});

    fetch('/api/cart')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d && setCartData(d))
      .catch(() => {});

    fetch('/api/products')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (Array.isArray(d) && d.length > 0) {
          setProducts((prev) =>
            d.map((srv) => {
              const localMatch = prev.find((p) => p.id === srv.id);
              return localMatch ? { ...localMatch, ...srv } : srv;
            })
          );
        }
      })
      .catch(() => {});
  }, []);

  /* ── Payment success: clear cart ────────────────────────── */
  const handlePaymentSuccess = async () => {
    const threshold = Number(announcement?.freeShippingThreshold) || 300;
    setCartData({
      items: [], itemCount: 0, subtotal: 0,
      currencySymbol: "$", freeShippingThreshold: threshold,
      qualifiesForFreeShipping: false, remainingForFreeShipping: threshold
    });
    try { await fetch('/api/cart/clear', { method: 'POST' }); } catch (_) {}
  };

  /* ── Add to cart ────────────────────────────────────────── */
  const handleAddToCart = async (productOrId) => {
    const isObj = typeof productOrId === 'object' && productOrId !== null;
    const productId = isObj ? productOrId.id : productOrId;
    const chosenSize = (isObj && productOrId.size) ? productOrId.size : 'FR 36';

    try {
      const res = await fetch('/api/cart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId, size: chosenSize })
      });
      if (res.ok) {
        const data = await res.json();
        setCartData(data);
        setIsBagOpen(true);
        return;
      }
    } catch (_) {}

    // Client fallback
    const catalog = [
      ...SHOP_PRODUCTS,
      { id: "prod-01", name: "Cascading Fringe Batwing Dress",     price: 200, image: "/images/product_fringe_dress.jpg",    color: "Ivory White"       },
      { id: "prod-02", name: "Cylindrical Metallic Minaudière",    price: 200, image: "/images/product_cylinder_clutch.jpg", color: "Mirror Silver"     },
      { id: "prod-03", name: "Draped Silk Fringe Tunic Dress",     price: 200, image: "/images/campaign_01.jpg",             color: "Rich Espresso"     },
      { id: "prod-04", name: "Sculptural Liquid Gold Gown",        price: 200, image: "/images/campaign_02.jpg",             color: "Antique Champagne" },
      { id: "prod-05", name: "Architectural Wool Fringe Overcoat", price: 200, image: "/images/campaign_03.jpg",             color: "Obsidian Black"    }
    ];
    const prod = isObj ? productOrId : (catalog.find((p) => p.id === productId) || {
      id: productId, name: "Sculptural Liquid Gold Gown", price: 200, image: "/images/campaign_02.jpg"
    });

    setCartData((prev) => {
      const items = [...(prev?.items || [])];
      const idx   = items.findIndex((i) => i.productId === prod.id && i.size === chosenSize);
      if (idx > -1) {
        items[idx] = { ...items[idx], quantity: items[idx].quantity + 1 };
      } else {
        items.push({
          id: `cart-item-${Date.now()}`, productId: prod.id,
          name: prod.name, color: prod.color || "Ivory White",
          size: chosenSize, price: prod.price || 200, quantity: 1, image: prod.image
        });
      }
      const itemCount = items.reduce((s, i) => s + i.quantity, 0);
      const subtotal  = items.reduce((s, i) => s + (prod.price || 200) * i.quantity, 0);
      const threshold = Number(prev?.freeShippingThreshold) || 300;
      const qualifies = subtotal >= threshold;
      return {
        ...prev, items, itemCount, subtotal,
        qualifiesForFreeShipping: qualifies,
        remainingForFreeShipping: qualifies ? 0 : threshold - subtotal
      };
    });
    setIsBagOpen(true);
  };

  /* ── Update quantity ────────────────────────────────────── */
  const handleUpdateQty = async (itemId, quantity) => {
    try {
      const res = await fetch(`/api/cart/${itemId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ quantity })
      });
      if (res.ok) {
        const data = await res.json();
        setCartData(data);
        return;
      }
    } catch (_) {}

    // Client fallback
    setCartData((prev) => {
      let items = [...(prev?.items || [])];
      const idx = items.findIndex((i) => i.id === itemId);
      if (idx > -1) {
        if (quantity <= 0) items.splice(idx, 1);
        else items[idx] = { ...items[idx], quantity };
      }
      const itemCount = items.reduce((s, i) => s + i.quantity, 0);
      const subtotal  = items.reduce((s, i) => s + i.price * i.quantity, 0);
      const threshold = Number(prev?.freeShippingThreshold) || 300;
      const qualifies = subtotal >= threshold;
      return {
        ...prev, items, itemCount, subtotal,
        qualifiesForFreeShipping: qualifies,
        remainingForFreeShipping: qualifies ? 0 : threshold - subtotal
      };
    });
  };

  const handleLogout = () => {
    setCustomer(null);
    try { localStorage.removeItem('wistoria_customer'); } catch {}
  };

  const handleOpenAdmin = () => {
    window.location.hash = '#admin';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className={`app-container ${isProductView || isAdminView ? 'product-mode' : isShopView ? 'shop-mode' : ''}`}>
      {/* 01: Top Announcement Bar */}
      <AnnouncementBar text={announcement?.message || "Free shipping for orders over $300"} />

      {/* Main Viewport: Admin (#admin), Product Page (#product/:id), Shop Page (#shop), or Hero Slideshow (Home) */}
      <Suspense fallback={null}>
        {isAdminView ? (
          <AdminPage
            customer={customer}
            products={products}
            onProductsChange={setProducts}
            onOpenAuth={() => setIsAuthOpen(true)}
            onLogout={handleLogout}
            onNavigateHome={() => {
              window.location.hash = '';
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onNavigateShop={() => {
              window.location.hash = '#shop';
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        ) : isProductView ? (
          <ProductPage
            key={routeProductId || 'default'}
            productId={routeProductId}
            products={products}
            onOpenMenu={() => setIsMenuOpen(true)}
            onOpenSearch={() => setIsSearchOpen(true)}
            onOpenBag={() => setIsBagOpen(true)}
            onOpenAuth={() => setIsAuthOpen(true)}
            onOpenAdmin={handleOpenAdmin}
            onLogout={handleLogout}
            customer={customer}
            cartCount={cartData?.itemCount || 0}
            onAddToCart={handleAddToCart}
            onNavigateShop={() => {
              window.location.hash = '#shop';
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onNavigateHome={() => {
              window.location.hash = '';
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        ) : isShopView ? (
          <ShopPage
            products={products}
            onOpenMenu={() => setIsMenuOpen(true)}
            onOpenSearch={() => setIsSearchOpen(true)}
            onOpenBag={() => setIsBagOpen(true)}
            onOpenAuth={() => setIsAuthOpen(true)}
            onOpenAdmin={handleOpenAdmin}
            onLogout={handleLogout}
            customer={customer}
            cartCount={cartData?.itemCount || 0}
            onAddToCart={handleAddToCart}
            onSelectProduct={(id) => {
              window.location.hash = `#product/${id}`;
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onNavigateHome={() => {
              window.location.hash = '';
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        ) : (
          <div className="hero-viewport">
            <Header
              onOpenMenu={() => setIsMenuOpen(true)}
              onOpenSearch={() => setIsSearchOpen(true)}
              onOpenBag={() => setIsBagOpen(true)}
              onOpenAuth={() => setIsAuthOpen(true)}
              onOpenAdmin={handleOpenAdmin}
              onLogout={handleLogout}
              customer={customer}
              cartCount={cartData?.itemCount || 0}
              theme="overlay"
              onLogoClick={() => {
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
            <HeroSlideshow slides={slides} />
          </div>
        )}
      </Suspense>

      {/* Slide-out Drawers & Modals */}
      <NavigationDrawer
        isOpen={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
        menuData={menuData}
      />

      <ShoppingBagDrawer
        isOpen={isBagOpen}
        onClose={() => setIsBagOpen(false)}
        cartData={cartData}
        onUpdateQty={handleUpdateQty}
        onProceedCheckout={() => {
          setIsBagOpen(false);
          setIsCheckoutOpen(true);
        }}
      />

      <Suspense fallback={null}>
        {isSearchOpen && (
          <SearchModal
            isOpen={isSearchOpen}
            onClose={() => setIsSearchOpen(false)}
            onAddToCart={handleAddToCart}
          />
        )}

        {isCheckoutOpen && (
          <CheckoutModal
            isOpen={isCheckoutOpen}
            onClose={() => setIsCheckoutOpen(false)}
            cartData={cartData}
            onPaymentSuccess={handlePaymentSuccess}
          />
        )}

        {isAuthOpen && (
          <AuthModal
            isOpen={isAuthOpen}
            onClose={() => setIsAuthOpen(false)}
            customer={customer}
            isAdminView={isAdminView}
            onOpenAdmin={handleOpenAdmin}
            onOpenCustomer={() => {
              window.location.hash = '';
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onAuthSuccess={(user) => {
              setCustomer(user);
              try { localStorage.setItem('wistoria_customer', JSON.stringify(user)); } catch {}
            }}
            onLogout={handleLogout}
          />
        )}
      </Suspense>
    </div>
  );
}

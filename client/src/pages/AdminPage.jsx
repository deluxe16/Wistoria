import React, { useState, useEffect, useMemo } from 'react';
import Swal from 'sweetalert2';

const ORDER_STATUSES = ['Completed', 'Pending', 'Canceled'];

const ADMIN_PRODUCT_CATEGORIES = [
  { key: 'all', label: 'All Products', defaultCategory: 'Dresses' },
  { key: 'dresses', label: 'Dresses & Gowns', defaultCategory: 'Dresses' },
  { key: 'bags', label: 'Bags', defaultCategory: 'Bags' },
  { key: 'slippers', label: 'Slippers', defaultCategory: 'Slippers' },
  { key: 'coats', label: 'Coats', defaultCategory: 'Coats' },
  { key: 'tops', label: 'Tops', defaultCategory: 'Tops' },
];

function matchesProductCategory(prod, key) {
  if (!key || key === 'all') return true;
  const cat = `${prod.category || ''} ${prod.subcategory || ''} ${prod.name || ''}`.toLowerCase();
  if (key === 'dresses') return cat.includes('dress') || cat.includes('gown') || cat.includes('caftan');
  if (key === 'bags') return cat.includes('bag') || cat.includes('clutch') || cat.includes('minaudi');
  if (key === 'slippers') return cat.includes('slipper') || cat.includes('shoe') || cat.includes('footwear');
  if (key === 'coats') return cat.includes('coat') || cat.includes('jacket');
  if (key === 'tops') return cat.includes('top') || cat.includes('blouse');
  return true;
}

function renderCategoryIcon(key) {
  switch (key) {
    case 'dresses':
      return (
        <svg width="42" height="42" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 4l4 3 4-3" />
          <path d="M12 4l-2 6 3 3-5 15h16l-5-15 3-3-2-6" />
          <path d="M11 13h10" />
          <path d="M13 18l-1.5 10M19 18l1.5 10" strokeOpacity="0.45" />
        </svg>
      );
    case 'bags':
      return (
        <svg width="42" height="42" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M11 11V8a5 5 0 0 1 10 0v3" />
          <path d="M6 11h20l-1.5 16h-17L6 11z" />
          <path d="M6.5 15.5l9.5 3 9.5-3" />
          <rect x="14.5" y="17" width="3" height="3" rx="0.5" />
        </svg>
      );
    case 'slippers':
      return (
        <svg width="42" height="42" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 22c0 2.2 2 3.5 6 3.5h13.5a3.5 3.5 0 0 0 0-7H18c-3 0-5.2-1.8-6.8-4.5L9.5 11C6.5 12.5 4 16.5 4 22z" />
          <path d="M10.5 18c2.2 0 4.5 1 6.5 2.5" />
          <path d="M5 23.5h20.5" strokeOpacity="0.45" />
        </svg>
      );
    case 'coats':
      return (
        <svg width="42" height="42" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M11 4l5 4 5-4 6 5-3 6-2-1v13H10V14l-2 1-3-6 6-5z" />
          <path d="M11 4l2 6 3-2 3 2 2-6" />
          <line x1="16" y1="8" x2="16" y2="27" />
          <circle cx="13.5" cy="16" r="0.8" fill="currentColor" />
          <circle cx="13.5" cy="20" r="0.8" fill="currentColor" />
        </svg>
      );
    case 'tops':
      return (
        <svg width="42" height="42" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M11 5c1.5 2 3.2 3 5 3s3.5-1 5-3l6 5-3 4-3-1.5V27H11V12.5L8 14l-3-4 6-5z" />
          <path d="M12.5 5.5c1 2.2 2.2 3.2 3.5 3.2s2.5-1 3.5-3.2" strokeOpacity="0.5" />
        </svg>
      );
    default:
      return (
        <svg width="40" height="40" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <rect x="4" y="4" width="10" height="10" rx="2" />
          <rect x="18" y="4" width="10" height="10" rx="2" />
          <rect x="18" y="18" width="10" height="10" rx="2" />
          <rect x="4" y="18" width="10" height="10" rx="2" />
        </svg>
      );
  }
}

function normalizeOrderStatus(status) {
  const s = (status || '').toLowerCase();
  if (s === 'delivered' || s === 'completed' || s === 'complete') return 'Completed';
  if (s === 'cancelled' || s === 'canceled') return 'Canceled';
  return 'Pending';
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function AdminPage({
  customer,
  products = [],
  onProductsChange,
  onOpenAuth,
  onLogout,
  onNavigateHome,
  onNavigateShop
}) {
  const [activeNav, setActiveNav] = useState('orders'); // 'dashboard' | 'orders' | 'products' | 'customers' | 'settings'
  const [selectedCategory, setSelectedCategory] = useState(null); // null = category thumbnails, string = filtered table
  const [bouncingCat, setBouncingCat] = useState(null);
  const [orderFilter, setOrderFilter] = useState('All orders'); // 'All orders' | 'Completed' | 'Pending' | 'Canceled'
  const [searchQuery, setSearchQuery] = useState('');
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 8;

  // Editable product draft map keyed by product.id
  const [drafts, setDrafts] = useState({});
  const [savingId, setSavingId] = useState(null);

  // Add Product modal state
  const [showNewForm, setShowNewForm] = useState(false);
  const [newProd, setNewProd] = useState({
    name: '',
    color: 'Atelier Edition',
    category: 'Dresses',
    price: 200,
    stock: 10,
    description: '',
    image: '/images/campaign_02.jpg'
  });
  const [creating, setCreating] = useState(false);

  const isAdmin = customer?.role === 'admin';

  useEffect(() => {
    if (!isAdmin) return;
    let active = true;
    setLoadingOrders(true);
    fetch('/api/admin/orders')
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => {
        if (active && Array.isArray(data)) setOrders(data);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingOrders(false);
      });
    return () => { active = false; };
  }, [isAdmin]);

  useEffect(() => {
    if (!showNewForm) return;
    const handleEsc = (e) => {
      if (e.key === 'Escape') setShowNewForm(false);
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [showNewForm]);

  const showToast = (title, icon = 'success') => {
    Swal.mixin({
      toast: true,
      position: 'top-end',
      showConfirmButton: false,
      timer: 2200,
      timerProgressBar: true,
      background: '#111111',
      color: '#ffffff',
      iconColor: '#2589f5',
    }).fire({ icon, title });
  };

  const getDraft = (prod) => drafts[prod.id] || {
    name: prod.name,
    price: prod.price ?? 200,
    stock: prod.stock ?? 12,
    color: prod.color || '',
    image: prod.image,
  };

  const updateDraft = (id, patch) => {
    setDrafts((prev) => ({
      ...prev,
      [id]: { ...(prev[id] || {}), ...patch }
    }));
  };

  const uploadImageFile = async (file) => {
    const dataUrl = await readFileAsDataUrl(file);
    try {
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ filename: file.name, dataUrl }),
      });
      if (res.ok) {
        const { url } = await res.json();
        return url;
      }
    } catch {
      // Fallback to data URL if server upload fails
    }
    return dataUrl;
  };

  const handleProductImageUpload = async (prod, file) => {
    if (!file) return;
    setSavingId(prod.id);
    try {
      const imageUrl = await uploadImageFile(file);
      updateDraft(prod.id, { image: imageUrl });
      const res = await fetch(`/api/admin/products/${prod.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: imageUrl }),
      });
      const updated = res.ok ? await res.json() : { ...prod, image: imageUrl, gallery: [imageUrl] };
      onProductsChange?.((prev) => prev.map((p) => (p.id === prod.id ? { ...p, ...updated } : p)));
      showToast('Product image updated');
    } finally {
      setSavingId(null);
    }
  };

  const handleSaveProduct = async (prod) => {
    const draft = getDraft(prod);
    if (!draft.name.trim()) {
      showToast('Product name cannot be empty', 'warning');
      return;
    }
    setSavingId(prod.id);
    try {
      const payload = {
        name: draft.name.trim(),
        price: Number(draft.price) || 0,
        stock: Math.max(0, Number(draft.stock) || 0),
        color: draft.color.trim(),
        image: draft.image,
      };
      const res = await fetch(`/api/admin/products/${prod.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const updated = res.ok
        ? await res.json()
        : {
            ...prod,
            ...payload,
            priceFormatted: `$${payload.price.toLocaleString()}`,
            inStock: payload.stock > 0,
          };
      onProductsChange?.((prev) => prev.map((p) => (p.id === prod.id ? { ...p, ...updated } : p)));
      showToast(`Saved "${payload.name}"`);
    } finally {
      setSavingId(null);
    }
  };

  const handleDeleteProduct = async (prod) => {
    // 1st authentication: Are you sure?
    const firstConfirm = await Swal.fire({
      title: 'Are you sure?',
      text: `Do you want to delete "${prod.name}" from the Wistoria catalog?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes',
      cancelButtonText: 'No',
      confirmButtonColor: '#111111',
    });
    if (!firstConfirm.isConfirmed) return;

    // 2nd authentication: Type the Product Name to confirm deletion
    const secondConfirm = await Swal.fire({
      title: 'Final Confirmation',
      html: `Type <strong>"${prod.name}"</strong> below to permanently delete this product.`,
      input: 'text',
      inputPlaceholder: prod.name,
      inputAttributes: {
        'aria-label': 'Type the product name to confirm deletion',
        autocapitalize: 'off',
        autocomplete: 'off',
      },
      showCancelButton: true,
      confirmButtonText: 'Delete Permanently',
      cancelButtonText: 'Cancel',
      confirmButtonColor: '#e11d48',
      preConfirm: (value) => {
        if (!value || value.trim() !== (prod.name || '').trim()) {
          Swal.showValidationMessage('Product name does not match. Please type the exact product name.');
          return false;
        }
        return true;
      },
    });
    if (!secondConfirm.isConfirmed) return;

    try {
      await fetch(`/api/admin/products/${prod.id}`, { method: 'DELETE' });
    } catch {
      // Proceed with client state removal
    }
    onProductsChange?.((prev) => prev.filter((p) => p.id !== prod.id));
    showToast(`Deleted "${prod.name}"`, 'info');
  };

  const activeCategoryObj = ADMIN_PRODUCT_CATEGORIES.find((c) => c.key === selectedCategory);

  const handleCreateProduct = async (e) => {
    e.preventDefault();
    if (!newProd.name.trim()) {
      showToast('Please enter a product name', 'warning');
      return;
    }
    const lockedCategory = activeCategoryObj?.defaultCategory || newProd.category || 'Dresses';
    const payload = { ...newProd, category: lockedCategory };
    setCreating(true);
    try {
      const res = await fetch('/api/admin/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const created = res.ok
        ? await res.json()
        : {
            id: `prod-${Date.now()}`,
            ...payload,
            price: Number(payload.price) || 200,
            priceFormatted: `$${(Number(payload.price) || 200).toLocaleString()}`,
            stock: Math.max(0, Number(payload.stock) || 0),
            inStock: Number(payload.stock) > 0,
            gallery: [payload.image],
            sizes: ['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL'],
          };
      onProductsChange?.((prev) => [created, ...prev]);
      setShowNewForm(false);
      setNewProd({
        name: '',
        color: 'Atelier Edition',
        category: lockedCategory,
        price: 200,
        stock: 10,
        description: '',
        image: '/images/campaign_02.jpg'
      });
      showToast(`Added "${created.name}"`);
    } finally {
      setCreating(false);
    }
  };

  const handleOrderStatusChange = async (orderId, nextStatus) => {
    try {
      await fetch(`/api/admin/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
    } catch {
      // Update locally
    }
    setOrders((prev) => prev.map((o) => (o.orderId === orderId ? { ...o, status: nextStatus } : o)));
    showToast(`Order ${orderId} updated to ${nextStatus}`);
  };

  const filteredOrders = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return orders.filter((o) => {
      const norm = normalizeOrderStatus(o.status);
      if (orderFilter !== 'All orders' && norm !== orderFilter) return false;
      if (!q) return true;
      const firstItemName = o.items?.[0]?.name || '';
      return (
        (o.orderId || '').toLowerCase().includes(q) ||
        firstItemName.toLowerCase().includes(q) ||
        (o.customer?.fullName || '').toLowerCase().includes(q) ||
        (o.customer?.address || '').toLowerCase().includes(q)
      );
    });
  }, [orders, orderFilter, searchQuery]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return products.filter((p) => {
      if (selectedCategory && !matchesProductCategory(p, selectedCategory)) return false;
      if (!q) return true;
      return (
        (p.name || '').toLowerCase().includes(q) ||
        (p.color || '').toLowerCase().includes(q) ||
        (p.category || '').toLowerCase().includes(q)
      );
    });
  }, [products, searchQuery, selectedCategory]);

  const activeList = activeNav === 'orders' ? filteredOrders : filteredProducts;
  const totalPages = Math.max(1, Math.ceil(activeList.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const pagedOrders = filteredOrders.slice((safePage - 1) * pageSize, safePage * pageSize);
  const pagedProducts = filteredProducts.slice((safePage - 1) * pageSize, safePage * pageSize);

  const totalRevenue = useMemo(
    () => orders.reduce((sum, o) => sum + (Number(o.total) || 0), 0),
    [orders]
  );

  const uniqueCustomers = useMemo(() => {
    const map = new Map();
    orders.forEach((o) => {
      const email = o.customer?.email;
      if (email && !map.has(email)) {
        map.set(email, {
          name: o.customer?.fullName || 'Client',
          email,
          address: o.customer?.address || '—',
          ordersCount: 1,
          totalSpent: Number(o.total) || 0,
        });
      } else if (email) {
        const prev = map.get(email);
        prev.ordersCount += 1;
        prev.totalSpent += Number(o.total) || 0;
      }
    });
    return Array.from(map.values());
  }, [orders]);

  if (!isAdmin) {
    return (
      <div className="adm-restricted-wrap">
        <div className="adm-restricted-card">
          <h1 className="adm-restricted-title">Admin Access Required</h1>
          <p className="adm-restricted-sub">
            Only the authorized Wistoria administrator (<code>jwinger771@gmail.com</code>) can view and manage orders, inventory, and products.
          </p>
          <div className="adm-restricted-actions">
            <button type="button" className="adm-btn-primary" onClick={onOpenAuth}>
              Sign In as Admin
            </button>
            <button type="button" className="adm-btn-ghost" onClick={onNavigateHome}>
              Return Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="adm-shell">
      {/* LEFT SIDEBAR (Desktop) / TOP HEADER + SEARCH + NAV (Mobile) */}
      <aside className="adm-sidebar">
        <div className="adm-brand-row">
          <div className="adm-brand" onClick={onNavigateHome} role="button" tabIndex={0} aria-label="Wistoria Home">
            <img
              src="/images/wistoria-logo-black.png"
              alt="WISTORIA"
              className="adm-brand-logo"
            />
          </div>

          <button
            type="button"
            className="adm-mobile-account-btn"
            onClick={onOpenAuth}
            aria-label="Signed-in Account"
          >
            <span className="adm-avatar">
              {(customer?.first_name?.[0] || customer?.username?.[0] || 'J').toUpperCase()}
            </span>
          </button>
        </div>

        <div className="adm-mobile-search-wrap">
          <div className="adm-search-box">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
              placeholder="Search Product"
              aria-label="Search Product or Order"
            />
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2">
              <circle cx="11" cy="11" r="7.5" />
              <line x1="17" y1="17" x2="21.5" y2="21.5" />
            </svg>
          </div>
        </div>

        <nav className="adm-nav" aria-label="Admin Navigation">
          <button
            type="button"
            className={`adm-nav-item ${activeNav === 'dashboard' ? 'active' : ''}`}
            onClick={() => { setActiveNav('dashboard'); setCurrentPage(1); }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <rect x="3" y="3" width="7" height="7" rx="1.5" />
              <rect x="14" y="3" width="7" height="7" rx="1.5" />
              <rect x="14" y="14" width="7" height="7" rx="1.5" />
              <rect x="3" y="14" width="7" height="7" rx="1.5" />
            </svg>
            <span>Dashboard</span>
          </button>

          <button
            type="button"
            className={`adm-nav-item ${activeNav === 'orders' ? 'active' : ''}`}
            onClick={() => { setActiveNav('orders'); setCurrentPage(1); }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <circle cx="9" cy="20" r="1.5" />
              <circle cx="18" cy="20" r="1.5" />
              <path d="M2 3h3l2.4 11.2a2 2 0 0 0 2 1.6h8.8a2 2 0 0 0 2-1.5L22 7H6" />
            </svg>
            <span>Orders</span>
          </button>

          <button
            type="button"
            className={`adm-nav-item ${activeNav === 'products' ? 'active' : ''}`}
            onClick={() => { setActiveNav('products'); setSelectedCategory(null); setCurrentPage(1); }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
              <line x1="3" y1="6" x2="21" y2="6" />
              <path d="M16 10a4 4 0 0 1-8 0" />
            </svg>
            <span>Products</span>
          </button>

          <button
            type="button"
            className={`adm-nav-item ${activeNav === 'customers' ? 'active' : ''}`}
            onClick={() => { setActiveNav('customers'); setCurrentPage(1); }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
            <span>Customer</span>
          </button>

          <button
            type="button"
            className={`adm-nav-item ${activeNav === 'settings' ? 'active' : ''}`}
            onClick={() => { setActiveNav('settings'); setCurrentPage(1); }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.09a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h.09a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.09a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
            </svg>
            <span>Settings</span>
          </button>
        </nav>

        <div className="adm-sidebar-footer">
          <button
            type="button"
            className="adm-logout-btn"
            onClick={() => {
              onLogout?.();
              onNavigateHome?.();
            }}
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
            <span>Log Out</span>
          </button>
        </div>
      </aside>

      {/* MAIN PANEL */}
      <div className="adm-main">
        {/* TOP SEARCH + PROFILE BAR */}
        <header className="adm-topbar">
          <div className="adm-search-box">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
              placeholder="Search Product"
              aria-label="Search Product or Order"
            />
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2">
              <circle cx="11" cy="11" r="7.5" />
              <line x1="17" y1="17" x2="21.5" y2="21.5" />
            </svg>
          </div>

          <div className="adm-topbar-right">
            <button type="button" className="adm-profile-chip" onClick={onOpenAuth}>
              <span className="adm-avatar">
                {(customer?.first_name?.[0] || customer?.username?.[0] || 'J').toUpperCase()}
              </span>
              <span className="adm-profile-name">Jwinger Admin</span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2">
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </button>
          </div>
        </header>

        {/* DASHBOARD OVERVIEW */}
        {activeNav === 'dashboard' && (
          <section className="adm-content">
            <div className="adm-page-head">
              <div>
                <h1 className="adm-page-title">Dashboard</h1>
                <span className="adm-page-sub">Maison Wistoria Overview</span>
              </div>
            </div>

            <div className="adm-stats-grid">
              <div className="adm-stat-card">
                <span className="adm-stat-label">Total Revenue</span>
                <strong className="adm-stat-value">${totalRevenue.toLocaleString()}</strong>
              </div>
              <div className="adm-stat-card">
                <span className="adm-stat-label">Total Orders</span>
                <strong className="adm-stat-value">{orders.length}</strong>
              </div>
              <div className="adm-stat-card">
                <span className="adm-stat-label">Catalog Products</span>
                <strong className="adm-stat-value">{products.length}</strong>
              </div>
              <div className="adm-stat-card">
                <span className="adm-stat-label">Low Stock Items</span>
                <strong className="adm-stat-value">
                  {products.filter((p) => (p.stock ?? 12) <= 3).length}
                </strong>
              </div>
            </div>
          </section>
        )}

        {/* ORDERS VIEW (Matching Reference Image) */}
        {activeNav === 'orders' && (
          <section className="adm-content">
            <div className="adm-page-head">
              <div className="adm-title-row">
                <h1 className="adm-page-title">Order</h1>
                <span className="adm-count-text">{filteredOrders.length} Orders found</span>
              </div>
            </div>

            <div className="adm-filter-tabs">
              {['All orders', 'Completed', 'Pending', 'Canceled'].map((tab) => (
                <button
                  key={tab}
                  type="button"
                  className={`adm-filter-tab ${orderFilter === tab ? 'active' : ''}`}
                  onClick={() => { setOrderFilter(tab); setCurrentPage(1); }}
                >
                  {tab}
                </button>
              ))}
            </div>

            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Order ID</th>
                    <th>Product Name</th>
                    <th>Address</th>
                    <th>Date</th>
                    <th>Price</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {loadingOrders ? (
                    <tr><td colSpan={7} className="adm-empty-cell">Loading orders...</td></tr>
                  ) : pagedOrders.length === 0 ? (
                    <tr><td colSpan={7} className="adm-empty-cell">No orders match this filter.</td></tr>
                  ) : (
                    pagedOrders.map((order, idx) => {
                      const firstItem = order.items?.[0] || {};
                      const matchedProd = products.find(
                        (p) => p.id === firstItem.productId || p.name === firstItem.name
                      );
                      const thumb = firstItem.image || matchedProd?.image || '/images/campaign_02.jpg';
                      const normStatus = normalizeOrderStatus(order.status);
                      const badgeCls =
                        normStatus === 'Completed'
                          ? 'complete'
                          : normStatus === 'Canceled'
                            ? 'canceled'
                            : 'pending';

                      return (
                        <tr key={order.orderId}>
                          <td className="adm-cell-muted">{(safePage - 1) * pageSize + idx + 1}</td>
                          <td className="adm-cell-strong">#{order.orderId.replace(/^WST-/, '')}</td>
                          <td>
                            <div className="adm-prod-cell">
                              <img src={thumb} alt={firstItem.name || 'Order item'} className="adm-row-thumb" />
                              <span>{firstItem.name || 'Couture Order'}</span>
                            </div>
                          </td>
                          <td className="adm-cell-muted">{order.customer?.address || 'Maison Delivery'}</td>
                          <td className="adm-cell-muted">{order.date || '—'}</td>
                          <td className="adm-cell-strong">${Number(order.total || 0).toFixed(2)}</td>
                          <td>
                            <select
                              className={`adm-status-pill ${badgeCls}`}
                              value={normStatus}
                              onChange={(e) => handleOrderStatusChange(order.orderId, e.target.value)}
                              aria-label={`Status for ${order.orderId}`}
                            >
                              {ORDER_STATUSES.map((st) => (
                                <option key={st} value={st}>{st === 'Completed' ? 'Complete' : st}</option>
                              ))}
                            </select>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            <div className="adm-pagination-bar">
              <span className="adm-showing-text">
                Showing {filteredOrders.length === 0 ? 0 : (safePage - 1) * pageSize + 1} to{' '}
                {Math.min(safePage * pageSize, filteredOrders.length)} of {filteredOrders.length} entries
              </span>
              <div className="adm-page-controls">
                <button
                  type="button"
                  className="adm-page-btn"
                  disabled={safePage <= 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                  <button
                    key={pageNum}
                    type="button"
                    className={`adm-page-num ${pageNum === safePage ? 'active' : ''}`}
                    onClick={() => setCurrentPage(pageNum)}
                  >
                    {pageNum}
                  </button>
                ))}
                <button
                  type="button"
                  className="adm-page-btn"
                  disabled={safePage >= totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                >
                  Next
                </button>
              </div>
            </div>
          </section>
        )}

        {/* PRODUCTS & INVENTORY VIEW */}
        {activeNav === 'products' && (
          <section className="adm-content">
            {!selectedCategory ? (
              <>
                <div className="adm-page-head">
                  <div className="adm-title-row">
                    <h1 className="adm-page-title">Products</h1>
                    <span className="adm-count-text">Select a category ({products.length} total items)</span>
                  </div>
                </div>

                <div className="adm-cat-grid">
                  {ADMIN_PRODUCT_CATEGORIES.map((cat) => {
                    const catItems = products.filter((p) => matchesProductCategory(p, cat.key));
                    const isBouncing = bouncingCat === cat.key;
                    return (
                      <button
                        key={cat.key}
                        type="button"
                        className="adm-cat-card"
                        aria-label={cat.label}
                        title={cat.label}
                        onClick={() => {
                          setBouncingCat(cat.key);
                          setNewProd((prev) => ({ ...prev, category: cat.defaultCategory }));
                          setTimeout(() => {
                            setBouncingCat(null);
                            setSelectedCategory(cat.key);
                            setCurrentPage(1);
                          }, 260);
                        }}
                      >
                        <div className={`adm-cat-icon-box ${isBouncing ? 'bouncing' : ''}`}>
                          {renderCategoryIcon(cat.key)}
                        </div>
                        <span className="adm-cat-count">
                          {catItems.length} {catItems.length === 1 ? 'Product' : 'Products'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </>
            ) : (
              <>
                <div className="adm-page-head">
                  <div className="adm-title-row">
                    <button
                      type="button"
                      className="adm-back-cat-btn"
                      onClick={() => { setSelectedCategory(null); setCurrentPage(1); }}
                    >
                      ← Categories
                    </button>
                    <h1 className="adm-page-title">
                      {activeCategoryObj?.label || 'Products'}
                    </h1>
                    <span className="adm-count-text">{filteredProducts.length} Products found</span>
                  </div>
                  {selectedCategory !== 'all' && (
                    <button
                      type="button"
                      className="adm-btn-primary"
                      onClick={() => {
                        setNewProd((prev) => ({
                          ...prev,
                          category: activeCategoryObj?.defaultCategory || 'Dresses',
                        }));
                        setShowNewForm(true);
                      }}
                    >
                      + Add Product
                    </button>
                  )}
                </div>

                <div className="adm-table-wrap">
                  <table className="adm-table">
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>Image</th>
                        <th>Product Name</th>
                        <th>Color</th>
                        <th>Price ($)</th>
                        <th>Inventory</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pagedProducts.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="adm-empty-cell">
                            No products in this category yet. Click "+ Add Product" to create one.
                          </td>
                        </tr>
                      ) : (
                        pagedProducts.map((prod, idx) => {
                          const draft = getDraft(prod);
                          const isSaving = savingId === prod.id;
                          const stockCount = Number(draft.stock ?? 0);

                          return (
                            <tr key={prod.id}>
                              <td className="adm-cell-muted">{(safePage - 1) * pageSize + idx + 1}</td>
                              <td>
                                <div className="adm-prod-media-cell">
                                  <img src={draft.image || prod.image} alt={draft.name} className="adm-row-thumb" />
                                  <label className="adm-upload-chip">
                                    Upload
                                    <input
                                      type="file"
                                      accept="image/*"
                                      hidden
                                      onChange={(e) => handleProductImageUpload(prod, e.target.files?.[0])}
                                    />
                                  </label>
                                </div>
                              </td>
                              <td>
                                <input
                                  type="text"
                                  className="adm-table-input"
                                  value={draft.name}
                                  onChange={(e) => updateDraft(prod.id, { name: e.target.value })}
                                />
                              </td>
                              <td>
                                <input
                                  type="text"
                                  className="adm-table-input adm-table-input-sm"
                                  value={draft.color}
                                  onChange={(e) => updateDraft(prod.id, { color: e.target.value })}
                                />
                              </td>
                              <td>
                                <input
                                  type="number"
                                  min="0"
                                  className="adm-table-input adm-table-input-xs"
                                  value={draft.price}
                                  onChange={(e) => updateDraft(prod.id, { price: e.target.value })}
                                />
                              </td>
                              <td>
                                <div className="adm-inv-cell">
                                  <input
                                    type="number"
                                    min="0"
                                    className="adm-table-input adm-table-input-xs"
                                    value={draft.stock}
                                    onChange={(e) => updateDraft(prod.id, { stock: e.target.value })}
                                  />
                                  <span className={`adm-status-pill ${stockCount > 0 ? 'complete' : 'canceled'}`}>
                                    {stockCount > 0 ? 'In Stock' : 'Out'}
                                  </span>
                                </div>
                              </td>
                              <td>
                                <div className="adm-row-actions">
                                  <button
                                    type="button"
                                    className="adm-save-btn"
                                    disabled={isSaving}
                                    onClick={() => handleSaveProduct(prod)}
                                  >
                                    {isSaving ? '...' : 'Save'}
                                  </button>
                                  <button
                                    type="button"
                                    className="adm-del-btn"
                                    disabled={isSaving}
                                    onClick={() => handleDeleteProduct(prod)}
                                  >
                                    Delete
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>

                <div className="adm-pagination-bar">
                  <span className="adm-showing-text">
                    Showing {filteredProducts.length === 0 ? 0 : (safePage - 1) * pageSize + 1} to{' '}
                    {Math.min(safePage * pageSize, filteredProducts.length)} of {filteredProducts.length} entries
                  </span>
                  <div className="adm-page-controls">
                    <button
                      type="button"
                      className="adm-page-btn"
                      disabled={safePage <= 1}
                      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    >
                      Previous
                    </button>
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                      <button
                        key={pageNum}
                        type="button"
                        className={`adm-page-num ${pageNum === safePage ? 'active' : ''}`}
                        onClick={() => setCurrentPage(pageNum)}
                      >
                        {pageNum}
                      </button>
                    ))}
                    <button
                      type="button"
                      className="adm-page-btn"
                      disabled={safePage >= totalPages}
                      onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    >
                      Next
                    </button>
                  </div>
                </div>
              </>
            )}
          </section>
        )}

        {/* CUSTOMERS VIEW */}
        {activeNav === 'customers' && (
          <section className="adm-content">
            <div className="adm-page-head">
              <div className="adm-title-row">
                <h1 className="adm-page-title">Customer</h1>
                <span className="adm-count-text">{uniqueCustomers.length} Customers</span>
              </div>
            </div>
            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Address</th>
                    <th>Orders</th>
                    <th>Total Spent</th>
                  </tr>
                </thead>
                <tbody>
                  {uniqueCustomers.map((c, idx) => (
                    <tr key={c.email}>
                      <td className="adm-cell-muted">{idx + 1}</td>
                      <td className="adm-cell-strong">{c.name}</td>
                      <td className="adm-cell-muted">{c.email}</td>
                      <td className="adm-cell-muted">{c.address}</td>
                      <td className="adm-cell-strong">{c.ordersCount}</td>
                      <td className="adm-cell-strong">${c.totalSpent.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* SETTINGS VIEW */}
        {activeNav === 'settings' && (
          <section className="adm-content">
            <div className="adm-page-head">
              <div className="adm-title-row">
                <h1 className="adm-page-title">Settings</h1>
                <span className="adm-count-text">Administrator Account</span>
              </div>
            </div>
            <div className="adm-settings-card">
              <p><strong>Admin Email:</strong> {customer.email}</p>
              <p><strong>Role:</strong> Exclusive Store Administrator</p>
              <p><strong>Storefront:</strong> Maison Wistoria (USD)</p>
              <button type="button" className="adm-btn-primary" onClick={onNavigateShop}>
                Open Storefront
              </button>
            </div>
          </section>
        )}
      </div>

      {/* ADD PRODUCT MODAL */}
      {showNewForm && (
        <div
          className="admin-modal-backdrop"
          onClick={() => setShowNewForm(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Add New Product"
        >
          <form
            className="admin-modal-card"
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleCreateProduct}
          >
            <div className="admin-modal-header">
              <h2 className="admin-section-heading" style={{ margin: 0 }}>Add New Product</h2>
              <button
                type="button"
                className="admin-modal-close"
                onClick={() => setShowNewForm(false)}
                aria-label="Close modal"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
                  <line x1="5" y1="5" x2="19" y2="19" />
                  <line x1="19" y1="5" x2="5" y2="19" />
                </svg>
              </button>
            </div>

            <div className="admin-form-grid">
              <div className="admin-field">
                <label>Product Name</label>
                <input
                  type="text"
                  value={newProd.name}
                  onChange={(e) => setNewProd((p) => ({ ...p, name: e.target.value }))}
                  placeholder="e.g. Sculptural Silk Column Gown"
                  required
                />
              </div>
              <div className="admin-field">
                <label>Color / Edition</label>
                <input
                  type="text"
                  value={newProd.color}
                  onChange={(e) => setNewProd((p) => ({ ...p, color: e.target.value }))}
                />
              </div>
              <div className="admin-field">
                <label>Category</label>
                <div className="admin-readonly-input" aria-label="Selected Category">
                  {activeCategoryObj?.label || newProd.category}
                </div>
              </div>
              <div className="admin-field">
                <label>Price ($)</label>
                <input
                  type="number"
                  min="0"
                  value={newProd.price}
                  onChange={(e) => setNewProd((p) => ({ ...p, price: e.target.value }))}
                />
              </div>
              <div className="admin-field">
                <label>Inventory Stock</label>
                <input
                  type="number"
                  min="0"
                  value={newProd.stock}
                  onChange={(e) => setNewProd((p) => ({ ...p, stock: e.target.value }))}
                />
              </div>
              <div className="admin-field">
                <label>Upload Product Image</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const url = await uploadImageFile(file);
                    setNewProd((p) => ({ ...p, image: url }));
                    showToast('Image uploaded');
                  }}
                />
              </div>
            </div>
            <div className="admin-field" style={{ marginTop: 14 }}>
              <label>Description</label>
              <input
                type="text"
                value={newProd.description}
                onChange={(e) => setNewProd((p) => ({ ...p, description: e.target.value }))}
                placeholder="Short luxury product description..."
              />
            </div>
            <div className="admin-new-form-footer" style={{ justifyContent: 'flex-end' }}>
              <div style={{ display: 'flex', gap: 10 }}>
                <button
                  type="button"
                  className="admin-secondary-btn"
                  onClick={() => setShowNewForm(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="adm-btn-primary" disabled={creating}>
                  {creating ? 'Saving...' : 'Create Product'}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

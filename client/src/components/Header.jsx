import React, { useState, useEffect, useRef } from 'react';

export default function Header({ 
  onOpenMenu, 
  onOpenSearch, 
  onOpenBag, 
  onOpenAuth,
  onOpenAdmin,
  onLogout,
  customer,
  cartCount,
  theme = "overlay",
  onLogoClick
}) {
  const isLight = theme === "light";
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const accountWrapRef = useRef(null);

  useEffect(() => {
    if (!accountMenuOpen) return;
    const handleClickOutside = (e) => {
      if (accountWrapRef.current && !accountWrapRef.current.contains(e.target)) {
        setAccountMenuOpen(false);
      }
    };
    const handleEscape = (e) => {
      if (e.key === 'Escape') setAccountMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [accountMenuOpen]);

  const handleBrandClick = () => {
    if (onLogoClick) {
      onLogoClick();
    } else {
      window.location.hash = '';
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <header className={`hero-header ${isLight ? 'header-light' : ''}`}>
      {/* 03: MENU (Fine hamburger icon) */}
      <div className="header-col-left">
        <button 
          className="icon-action-btn" 
          onClick={onOpenMenu} 
          aria-label="Open Navigation Menu"
          id="btn-menu-toggle"
        >
          <div className="fine-hamburger">
            <span className="fine-line"></span>
            <span className="fine-line"></span>
            <span className="fine-line"></span>
          </div>
        </button>
      </div>

      {/* 02: WISTORIA LOGO (Supplied luxury brandmark logo) */}
      <div className="header-col-center">
        <h1 
          className="wistoria-brand" 
          id="brand-heading"
          onClick={handleBrandClick}
        >
          <img 
            src={isLight ? "/images/wistoria-logo-black.png" : "/images/wistoria-logo.png"} 
            alt="WISTORIA" 
            className="wistoria-logo-img" 
          />
        </h1>
      </div>

      {/* 04: ACCOUNT DROPDOWN, SEARCH & 05: SHOPPING BAG */}
      <div className="header-col-right">
        <div className="account-dropdown-wrap" ref={accountWrapRef}>
          <button
            type="button"
            className={`icon-action-btn account-trigger-btn ${accountMenuOpen ? 'open' : ''}`}
            onClick={() => setAccountMenuOpen((prev) => !prev)}
            aria-expanded={accountMenuOpen}
            aria-haspopup="menu"
            aria-label="Account Menu"
            id="btn-auth-toggle"
          >
            <svg className="fine-icon-svg" viewBox="0 0 24 24">
              <circle cx="12" cy="8" r="4" stroke="currentColor" fill="none" />
              <path d="M4.5 20.5C5.5 16.5 8.5 14.5 12 14.5C15.5 14.5 18.5 16.5 19.5 20.5" stroke="currentColor" strokeLinecap="round" fill="none" />
            </svg>
            <span className="account-trigger-label">
              {customer ? (customer.username || customer.first_name || 'Account') : 'Account'}
            </span>
            <svg className="account-chevron-svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <polyline points={accountMenuOpen ? "18 15 12 9 6 15" : "6 9 12 15 18 9"} />
            </svg>
          </button>

          {accountMenuOpen && (
            <div className="account-dropdown-card" role="menu" aria-label="Account options">
              <div className="account-dropdown-top">
                {customer ? (
                  <button
                    type="button"
                    className="account-signin-cta"
                    onClick={() => {
                      setAccountMenuOpen(false);
                      onOpenAuth?.();
                    }}
                  >
                    {customer.role === 'admin' ? 'Admin Profile' : 'My Profile'}
                  </button>
                ) : (
                  <button
                    type="button"
                    className="account-signin-cta"
                    onClick={() => {
                      setAccountMenuOpen(false);
                      onOpenAuth?.();
                    }}
                  >
                    Sign In
                  </button>
                )}
              </div>

              <div className="account-dropdown-divider" />

              <div className="account-dropdown-list">
                <button
                  type="button"
                  role="menuitem"
                  className="account-dropdown-item"
                  onClick={() => {
                    setAccountMenuOpen(false);
                    onOpenAuth?.();
                  }}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="8" r="4" />
                    <path d="M5 20c1-3.5 3.6-5.5 7-5.5s6 2 7 5.5" />
                  </svg>
                  <span>My Account</span>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  className="account-dropdown-item"
                  onClick={() => {
                    setAccountMenuOpen(false);
                    if (customer?.role === 'admin') {
                      onOpenAdmin?.();
                    } else {
                      onOpenAuth?.();
                    }
                  }}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 8l-9-5-9 5v8l9 5 9-5V8z" />
                    <path d="M3.27 6.96L12 12.01l8.73-5.05" />
                    <line x1="12" y1="22.08" x2="12" y2="12" />
                  </svg>
                  <span>Orders</span>
                </button>

                {customer?.role === 'admin' && (
                  <>
                    <div className="account-dropdown-divider" />
                    <button
                      type="button"
                      role="menuitem"
                      className="account-dropdown-item account-dropdown-admin"
                      onClick={() => {
                        setAccountMenuOpen(false);
                        onOpenAdmin?.();
                      }}
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="3" y="3" width="7" height="7" />
                        <rect x="14" y="3" width="7" height="7" />
                        <rect x="14" y="14" width="7" height="7" />
                        <rect x="3" y="14" width="7" height="7" />
                      </svg>
                      <span>Admin Dashboard</span>
                    </button>
                  </>
                )}

                {customer && (
                  <button
                    type="button"
                    role="menuitem"
                    className="account-dropdown-item"
                    onClick={() => {
                      setAccountMenuOpen(false);
                      onLogout?.();
                    }}
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                      <polyline points="16 17 21 12 16 7" />
                      <line x1="21" y1="12" x2="9" y2="12" />
                    </svg>
                    <span>Sign Out</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        <button 
          className="icon-action-btn" 
          onClick={onOpenSearch} 
          aria-label="Search Catalog"
          id="btn-search-toggle"
        >
          <svg className="fine-icon-svg" viewBox="0 0 24 24">
            <circle cx="11" cy="11" r="7.5" stroke="currentColor" fill="none" />
            <path d="M16.5 16.5L21.5 21.5" stroke="currentColor" strokeLinecap="round" />
          </svg>
        </button>

        <button 
          className="icon-action-btn" 
          onClick={onOpenBag} 
          aria-label="View Shopping Bag"
          id="btn-cart-toggle"
        >
          <svg className="fine-icon-svg" viewBox="0 0 24 24">
            <path d="M4.5 8.5H19.5L18.5 21.5H5.5L4.5 8.5Z" stroke="currentColor" strokeLinejoin="round" fill="none" />
            <path d="M9 8.5V6C9 4.34315 10.3431 3 12 3C13.6569 3 15 4.34315 15 6V8.5" stroke="currentColor" strokeLinecap="round" fill="none" />
          </svg>
          {cartCount > 0 && (
            <span className="bag-badge">{cartCount}</span>
          )}
        </button>
      </div>
    </header>
  );
}

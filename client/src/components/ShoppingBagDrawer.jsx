import React, { useState, useEffect } from 'react';
import Swal from 'sweetalert2';

export default function ShoppingBagDrawer({ isOpen, onClose, cartData = {}, onUpdateQty, onProceedCheckout }) {
  const {
    items = [],
    subtotal = 0,
    freeShippingThreshold = 300,
    qualifiesForFreeShipping = false,
    remainingForFreeShipping = 300
  } = cartData || {};

  // Which item's + button is currently spinning
  const [spinningId, setSpinningId] = useState(null);
  // Which item's decrease button was clicked at minimum quantity (caution state)
  const [cautionId, setCautionId] = useState(null);

  // Lock body scroll and prevent touch-move leakage to background when bag is open
  useEffect(() => {
    if (isOpen) {
      document.body.classList.add('wistoria-bag-open');

      const handleKeyDown = (e) => {
        if (e.key === 'Escape') onClose();
      };

      const preventBackgroundTouch = (e) => {
        const drawer = document.querySelector('.bag-side-drawer');
        if (drawer && drawer.contains(e.target)) {
          return; // Allow touch/scroll inside the shopping bag drawer
        }
        e.preventDefault(); // Prevent touch/scroll on backdrop and background
      };

      window.addEventListener('keydown', handleKeyDown);
      document.addEventListener('touchmove', preventBackgroundTouch, { passive: false });

      return () => {
        document.body.classList.remove('wistoria-bag-open');
        window.removeEventListener('keydown', handleKeyDown);
        document.removeEventListener('touchmove', preventBackgroundTouch);
      };
    } else {
      document.body.classList.remove('wistoria-bag-open');
    }
  }, [isOpen, onClose]);

  const safeSubtotal = Number(subtotal) || 0;
  const safeThreshold = Number(freeShippingThreshold) || 300;
  const safeRemaining = Number(remainingForFreeShipping) || (safeSubtotal >= safeThreshold ? 0 : safeThreshold - safeSubtotal);
  const isFree = qualifiesForFreeShipping || safeSubtotal >= safeThreshold;
  const progressPercent = Math.min(100, Math.max(0, Math.round((safeSubtotal / safeThreshold) * 100)));

  /* ── + button: number disappears → spinner → success toast ─ */
  const handleIncrease = async (item) => {
    if (spinningId === item.id) return;
    setSpinningId(item.id);
    await onUpdateQty?.(item.id, (item.quantity || 1) + 1);
    setTimeout(() => {
      setSpinningId(null);
      const Toast = Swal.mixin({
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 2200,
        timerProgressBar: true,
        background: '#111111',
        color: '#ffffff',
        iconColor: '#c9a56c',
      });
      Toast.fire({ icon: 'success', title: 'Product added successfully' });
    }, 650);
  };

  /* ── - button: update qty or trigger caution when at 1 ── */
  const handleDecrease = async (item) => {
    if ((item.quantity || 1) <= 1) {
      setCautionId(item.id);
      setTimeout(() => setCautionId(null), 2500);

      const Toast = Swal.mixin({
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 2600,
        timerProgressBar: true,
        background: '#1c1710',
        color: '#ffffff',
        iconColor: '#f59e0b',
      });
      Toast.fire({
        icon: 'warning',
        title: 'Cannot reduce below 1',
      });
      return;
    }
    const newQty = (item.quantity || 1) - 1;
    await onUpdateQty?.(item.id, newQty);
    if (newQty > 0) {
      const Toast = Swal.mixin({
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 2200,
        timerProgressBar: true,
        background: '#111111',
        color: '#ffffff',
        iconColor: '#c9a56c',
      });
      Toast.fire({ icon: 'success', title: 'Item quantity has been updated' });
    }
  };

  /* ── Remove button: remove product from bag completely ── */
  const handleRemove = async (item) => {
    await onUpdateQty?.(item.id, 0);
    const Toast = Swal.mixin({
      toast: true,
      position: 'top-end',
      showConfirmButton: false,
      timer: 2200,
      timerProgressBar: true,
      background: '#111111',
      color: '#ffffff',
      iconColor: '#c9a56c',
    });
    Toast.fire({ icon: 'info', title: 'Item removed from bag' });
  };

  return (
    <>
      <div
        className={`backdrop-dim ${isOpen ? 'active' : ''}`}
        onClick={onClose}
      />
      <aside
        className={`bag-side-drawer ${isOpen ? 'active' : ''}`}
        aria-label="Shopping Bag"
      >
        <div className="drawer-top-row">
          <span className="drawer-brand-heading">SHOPPING BAG</span>
          <button
            className="close-x-btn"
            onClick={onClose}
            aria-label="Close Shopping Bag"
            id="btn-close-bag"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round">
              <line x1="5" y1="5" x2="19" y2="19" />
              <line x1="19" y1="5" x2="5" y2="19" />
            </svg>
          </button>
        </div>

        {/* Dynamic Shipping Meter */}
        <div className="shipping-calc-card">
          <div className="calc-status-msg">
            {isFree ? (
              <span>✨ You have unlocked complimentary standard shipping!</span>
            ) : (
              <span>Add <strong>${safeRemaining.toLocaleString()}</strong> more to enjoy Free Shipping (Orders over ${safeThreshold}).</span>
            )}
          </div>
          <div className="calc-progress-track">
            <div className="calc-progress-fill" style={{ width: `${progressPercent}%` }} />
          </div>
        </div>

        <div className="cart-items-wrap">
          {!items || items.length === 0 ? (
            <p style={{ color: '#888', textAlign: 'center', marginTop: '40px' }}>
              Your shopping bag is currently empty.
            </p>
          ) : (
            items.map((item) => {
              const spinning = spinningId === item.id;
              return (
                <div key={item.id} className="cart-product-row">
                  <img src={item.image || '/images/campaign_01.jpg'} alt={item.name} className="cart-prod-img" loading="lazy" />
                  <div className="cart-prod-details">
                    <div className="cart-prod-header-row">
                      <div>
                        <h5 className="cart-prod-name">{item.name}</h5>
                        <div className="cart-prod-options">{item.color || 'Standard'} • {item.size || 'FR 36'}</div>
                      </div>
                      <button
                        type="button"
                        className="cart-remove-btn"
                        onClick={() => handleRemove(item)}
                        aria-label={`Remove ${item.name} from bag`}
                      >
                        Remove
                      </button>
                    </div>
                    <div className="cart-qty-bar-wrap">
                      {cautionId === item.id && (
                        <div className="qty-caution-pill" role="alert">
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                            <line x1="12" y1="9" x2="12" y2="13" />
                            <line x1="12" y1="17" x2="12.01" y2="17" />
                          </svg>
                          <span>Minimum quantity is 1</span>
                        </div>
                      )}
                      <div className={`cart-qty-bar ${cautionId === item.id ? 'caution-pulse' : ''}`}>
                        <div className="qty-pill">
                          {/* − button: caution when at 1, active when >= 2 */}
                          <button
                            type="button"
                            className={`qty-step-btn ${item.quantity <= 1 ? 'is-min' : ''}`}
                            onClick={() => handleDecrease(item)}
                            disabled={spinning}
                            aria-label={item.quantity <= 1 ? "Minimum quantity is 1" : "Decrease quantity"}
                            title={item.quantity <= 1 ? "Minimum quantity is 1" : "Decrease quantity"}
                          >
                            -
                          </button>

                          {/* Centre: number OR spinner */}
                          <div className="qty-center-cell">
                            {spinning
                              ? <span className="qty-inline-spinner" aria-hidden="true" />
                              : <span className="qty-num">{item.quantity || 1}</span>
                            }
                          </div>

                          {/* + button */}
                          <button
                            type="button"
                            className="qty-step-btn"
                            onClick={() => handleIncrease(item)}
                            disabled={spinning}
                            aria-label="Increase quantity"
                          >
                            +
                          </button>
                        </div>
                        <span className="cart-prod-price">
                          {item.currencySymbol || cartData?.currencySymbol || '$'}{((item.price || 0) * (item.quantity || 1)).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {items && items.length > 0 && (
          <div className="bag-bottom-panel">
            <div className="subtotal-line">
              <span className="subtotal-txt">Subtotal</span>
              <span className="subtotal-val">{cartData?.currencySymbol || '$'}{safeSubtotal.toLocaleString()}</span>
            </div>
            <button
              className="bag-checkout-btn"
              onClick={() => {
                if (onProceedCheckout) onProceedCheckout();
              }}
            >
              PROCEED TO CHECKOUT
            </button>
          </div>
        )}
      </aside>
    </>
  );
}

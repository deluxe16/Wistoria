import React, { useState, useEffect } from 'react';
import Swal from 'sweetalert2';

const MEDUSA_URL = import.meta.env.VITE_MEDUSA_BACKEND_URL || 'http://localhost:9000';
const PUBLISHABLE_KEY = import.meta.env.VITE_MEDUSA_PUBLISHABLE_KEY || '';

export default function AuthModal({
  isOpen,
  onClose,
  customer,
  isAdminView = false,
  onAuthSuccess,
  onLogout,
  onOpenAdmin,
  onOpenCustomer
}) {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleClose = () => {
    setErrorMsg('');
    onClose();
  };

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setErrorMsg('');
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const showToast = (title, icon = 'success') => {
    Swal.mixin({
      toast: true,
      position: 'top-end',
      showConfirmButton: false,
      timer: 2400,
      timerProgressBar: true,
      background: '#111111',
      color: '#ffffff',
      iconColor: '#c9a56c',
    }).fire({ icon, title });
  };

  const baseHeaders = {
    'Content-Type': 'application/json',
    ...(PUBLISHABLE_KEY ? { 'x-publishable-api-key': PUBLISHABLE_KEY } : {}),
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!email.trim() || !password.trim()) {
      setErrorMsg(mode === 'login' ? 'Please enter your email or username and password.' : 'Please enter your email and password.');
      return;
    }
    if (mode === 'register' && (!username.trim() || !firstName.trim() || !lastName.trim())) {
      setErrorMsg('Please enter a username, first name, and last name.');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'login') {
        // 1. Check Wistoria backend auth (supports admin & registered users by email or username)
        try {
          const apiRes = await fetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ identifier: email.trim(), password }),
          });
          if (apiRes.ok) {
            const { user } = await apiRes.json();
            onAuthSuccess?.(user);
            showToast(`Welcome back, ${user.username || user.first_name || user.email}`);
            handleClose();
            if (user?.role === 'admin') {
              onOpenAdmin?.();
            }
            return;
          }
          const lookupLower = email.trim().toLowerCase();
          if (apiRes.status === 401 && (lookupLower === 'jwinger771@gmail.com' || lookupLower === 'admin')) {
            throw new Error('Invalid email or password.');
          }
        } catch (err) {
          if (err?.message === 'Invalid email or password.') throw err;
        }

        // 2. Try Medusa customer auth if email looks like an email
        if (email.includes('@')) {
          try {
            const authRes = await fetch(`${MEDUSA_URL}/auth/customer/emailpass`, {
              method: 'POST',
              headers: baseHeaders,
              body: JSON.stringify({ email: email.trim(), password }),
            });
            if (authRes.status === 401) {
              throw new Error('Invalid email or password.');
            }
            if (authRes.ok) {
              const { token } = await authRes.json();
              const meRes = await fetch(`${MEDUSA_URL}/store/customers/me`, {
                headers: {
                  ...baseHeaders,
                  ...(token ? { Authorization: `Bearer ${token}` } : {}),
                },
              });
              const meData = meRes.ok ? await meRes.json() : {};
              const medusaCustomer = meData.customer || {
                email: email.trim(),
                username: email.split('@')[0],
                first_name: email.split('@')[0],
                role: 'customer',
              };
              onAuthSuccess?.(medusaCustomer);
              showToast(`Welcome back, ${medusaCustomer.first_name || email.trim()}`);
              handleClose();
              return;
            }
          } catch (err) {
            if (err?.message === 'Invalid email or password.') throw err;
          }
        }

        // 3. Offline client fallback (supports admin credentials even if backend is down)
        const lookup = email.trim().toLowerCase();
        if (lookup === 'jwinger771@gmail.com' || lookup === 'admin') {
          if (password !== 'Keyb0@rd') {
            throw new Error('Invalid email or password.');
          }
          const adminUser = {
            id: 'admin-1',
            username: 'admin',
            email: 'jwinger771@gmail.com',
            first_name: 'Maison',
            last_name: 'Admin',
            role: 'admin',
          };
          onAuthSuccess?.(adminUser);
          showToast('Signed in as Maison Admin');
          handleClose();
          onOpenAdmin?.();
          return;
        }

        const localUser = {
          id: `local-${Date.now()}`,
          username: email.includes('@') ? email.split('@')[0] : email.trim(),
          email: email.includes('@') ? email.trim() : `${email.trim()}@wistoria.com`,
          first_name: email.includes('@') ? email.split('@')[0] : email.trim(),
          last_name: '',
          role: 'customer',
        };
        onAuthSuccess?.(localUser);
        showToast(`Signed in as ${localUser.username}`);
        handleClose();
        return;
      } else {
        // REGISTER (Admin accounts cannot be created upon registration)
        const regEmail = email.trim().toLowerCase();
        const regUser = username.trim().toLowerCase();
        if (regEmail === 'jwinger771@gmail.com' || regUser === 'admin') {
          throw new Error('An account with this email or username already exists.');
        }
        try {
          const apiReg = await fetch('/api/auth/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              username: username.trim(),
              email: email.trim(),
              password,
              first_name: firstName.trim(),
              last_name: lastName.trim(),
            }),
          });
          if (apiReg.status === 409) {
            const errBody = await apiReg.json().catch(() => ({}));
            throw new Error(errBody.error || 'An account with this email or username already exists.');
          }
          if (apiReg.ok) {
            const { user } = await apiReg.json();
            onAuthSuccess?.(user);
            showToast(`Account created for @${user.username}`);
            handleClose();
            return;
          }
        } catch (err) {
          if (/already exists/i.test(err?.message || '')) throw err;
        }

        // Also attempt Medusa registration if available
        try {
          const regRes = await fetch(`${MEDUSA_URL}/auth/customer/emailpass/register`, {
            method: 'POST',
            headers: baseHeaders,
            body: JSON.stringify({ email: email.trim(), password }),
          });
          if (regRes.status === 422 || regRes.status === 409) {
            throw new Error('An account with this email already exists.');
          }
          if (regRes.ok) {
            const { token } = await regRes.json();
            const createRes = await fetch(`${MEDUSA_URL}/store/customers`, {
              method: 'POST',
              headers: {
                ...baseHeaders,
                ...(token ? { Authorization: `Bearer ${token}` } : {}),
              },
              body: JSON.stringify({
                email: email.trim(),
                first_name: firstName.trim(),
                last_name: lastName.trim(),
                metadata: { username: username.trim() },
              }),
            });
            const createdData = createRes.ok ? await createRes.json() : {};
            const created = {
              ...(createdData.customer || {
                email: email.trim(),
                first_name: firstName.trim(),
                last_name: lastName.trim(),
              }),
              username: username.trim(),
              role: 'customer',
            };
            onAuthSuccess?.(created);
            showToast(`Account created for @${username.trim()}`);
            handleClose();
            return;
          }
        } catch (err) {
          if (err?.message === 'An account with this email already exists.') throw err;
        }

        const localUser = {
          id: `local-${Date.now()}`,
          username: username.trim(),
          email: email.trim(),
          first_name: firstName.trim(),
          last_name: lastName.trim(),
          role: 'customer',
        };
        onAuthSuccess?.(localUser);
        showToast(`Account created for @${username.trim()}`);
        handleClose();
        return;
      }
    } catch (err) {
      setErrorMsg(err.message || 'Authentication failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <div className={`backdrop-dim ${isOpen ? 'active' : ''}`} onClick={handleClose} />
      <div
        className="auth-modal-panel"
        role="dialog"
        aria-modal="true"
        aria-label="Client Account"
      >
        <div className="auth-modal-header">
          <span className="auth-modal-brand">MAISON WISTORIA</span>
          <button
            type="button"
            className="close-x-btn"
            onClick={handleClose}
            aria-label="Close Account Modal"
            id="btn-close-auth"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round">
              <line x1="5" y1="5" x2="19" y2="19" />
              <line x1="19" y1="5" x2="5" y2="19" />
            </svg>
          </button>
        </div>

        {customer ? (
          <div className="auth-account-view">
            <h2 className="auth-heading">
              {customer.role === 'admin' ? 'Admin Profile' : 'Client Profile'}
            </h2>
            <p className="auth-subtext">
              Signed in as{' '}
              <strong>
                {customer.first_name ? `${customer.first_name} ${customer.last_name || ''}`.trim() : customer.email}
              </strong>
            </p>
            {customer.username && (
              <p className="auth-username-badge">@{customer.username}</p>
            )}
            <p className="auth-email-badge">{customer.email}</p>

            {customer.role === 'admin' && (
              <button
                type="button"
                className="auth-submit-btn auth-admin-btn"
                onClick={() => {
                  handleClose();
                  if (isAdminView) {
                    onOpenCustomer?.();
                  } else {
                    onOpenAdmin?.();
                  }
                }}
              >
                {isAdminView ? 'OPEN CUSTOMER DASHBOARD' : 'OPEN ADMIN DASHBOARD'}
              </button>
            )}

            <button
              type="button"
              className="auth-submit-btn"
              onClick={() => {
                onLogout?.();
                showToast('You have been signed out', 'info');
                handleClose();
              }}
            >
              SIGN OUT
            </button>
          </div>
        ) : (
          <>
            <div className="auth-tabs" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'login'}
                className={`auth-tab-btn ${mode === 'login' ? 'active' : ''}`}
                onClick={() => { setMode('login'); setErrorMsg(''); }}
              >
                LOGIN
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'register'}
                className={`auth-tab-btn ${mode === 'register' ? 'active' : ''}`}
                onClick={() => { setMode('register'); setErrorMsg(''); }}
              >
                REGISTER
              </button>
            </div>

            <form className="auth-form" onSubmit={handleSubmit}>
              {mode === 'register' && (
                <>
                  <div className="auth-name-row">
                    <div className="auth-field">
                      <label htmlFor="auth-first-name">First Name</label>
                      <input
                        id="auth-first-name"
                        type="text"
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        placeholder="First name"
                        autoComplete="given-name"
                      />
                    </div>
                    <div className="auth-field">
                      <label htmlFor="auth-last-name">Last Name</label>
                      <input
                        id="auth-last-name"
                        type="text"
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        placeholder="Last name"
                        autoComplete="family-name"
                      />
                    </div>
                  </div>
                  <div className="auth-field">
                    <label htmlFor="auth-username">Username</label>
                    <input
                      id="auth-username"
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="username"
                      autoComplete="username"
                    />
                  </div>
                </>
              )}

              <div className="auth-field">
                <label htmlFor="auth-email">{mode === 'login' ? 'Email or Username' : 'Email'}</label>
                <input
                  id="auth-email"
                  type={mode === 'login' ? 'text' : 'email'}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={mode === 'login' ? 'client@wistoria.com or username' : 'client@wistoria.com'}
                  autoComplete={mode === 'login' ? 'username' : 'email'}
                />
              </div>

              <div className="auth-field">
                <label htmlFor="auth-password">Password</label>
                <input
                  id="auth-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                />
              </div>

              {errorMsg && <p className="auth-error-msg">{errorMsg}</p>}

              <button
                type="submit"
                className="auth-submit-btn"
                disabled={submitting}
              >
                {submitting
                  ? 'PLEASE WAIT...'
                  : mode === 'login'
                    ? 'SIGN IN'
                    : 'CREATE ACCOUNT'}
              </button>
            </form>
          </>
        )}
      </div>
    </>
  );
}

const API = '/api';

async function api(url, options = {}) {
  const r = await fetch(API + url, {
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options
  });
  let data = {};
  try {
    data = await r.json();
  } catch {}
  if (!r.ok) throw Error(data.message || 'Request failed');
  return data;
}

const money = n =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n);

function toast(m) {
  const x = document.querySelector('#notice');
  if (x) {
    x.textContent = m;
    x.hidden = false;
    clearTimeout(toast._t);
    toast._t = setTimeout(() => { x.hidden = true; }, 3500);
  }
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function cartCount() {
  api('/cart')
    .then(c => {
      const count = (c.items || []).reduce((a, i) => a + i.quantity, 0);
      document.querySelectorAll('[data-cart-count]').forEach(x => {
        x.textContent = count;
      });
    })
    .catch(() => {
      document.querySelectorAll('[data-cart-count]').forEach(x => {
        x.textContent = '0';
      });
    });
}

function brandMarkup() {
  return `
    <a class="brand" href="/" aria-label="ShopEase home">
      <span class="brand-mark" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M6 8h12l-1 12a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2L6 8Z"/>
          <path d="M9 8V6a3 3 0 0 1 6 0v2"/>
          <circle cx="9.5" cy="12" r="0.8" fill="currentColor" stroke="none"/>
          <circle cx="14.5" cy="12" r="0.8" fill="currentColor" stroke="none"/>
        </svg>
      </span>
      <span>Shop<span class="brand-accent">Ease</span></span>
    </a>`;
}

function shell() {
  const nav = document.querySelector('#site-nav');
  if (nav) {
    const path = location.pathname;
    const isHome = path === '/' || path.endsWith('/index.html');
    const isProducts = path.endsWith('/products.html');
    if (isHome) document.body.classList.add('is-home');

    nav.setAttribute('aria-label', 'Primary navigation');
    nav.innerHTML = `
      ${brandMarkup()}
      <nav class="nav-center" aria-label="Site sections">
        <a href="/" ${isHome ? 'aria-current="page"' : ''}>Home</a>
        <a href="/products.html" ${isProducts && !location.search ? 'aria-current="page"' : ''}>Categories</a>
        <a href="/products.html?sort=price-desc">New Arrivals</a>
        <a href="${isHome ? '#best-sellers' : '/#best-sellers'}">Best Sellers</a>
        <a href="${isHome ? '#about' : '/#about'}">About Us</a>
        <a href="#contact">Contact</a>
      </nav>
      <div class="nav-right">
        <button type="button" class="nav-icon-btn" id="search-toggle" aria-label="Search products" aria-expanded="false" aria-controls="nav-search-panel">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="11" cy="11" r="7"/>
            <path d="m20 20-3.5-3.5"/>
          </svg>
        </button>
        <button type="button" class="nav-icon-btn" id="wishlist-toggle" aria-label="Wishlist" aria-expanded="false" aria-controls="wishlist-popover">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M12 20.5s-7-4.35-9.2-8.4C1.2 9.1 2.9 5.5 6.5 5.5c2 0 3.5 1.1 4.5 2.4 1-1.3 2.5-2.4 4.5-2.4 3.6 0 5.3 3.6 3.7 6.6-2.2 4.05-9.2 8.4-9.2 8.4Z"/>
          </svg>
        </button>
        <a href="/cart.html" class="nav-icon-btn cart-link" aria-label="Shopping cart">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="9" cy="20" r="1.4"/>
            <circle cx="18" cy="20" r="1.4"/>
            <path d="M2.5 3.5h3l2.2 11a2 2 0 0 0 2 1.6h8.2a2 2 0 0 0 1.95-1.55L21.5 7.5H6.3"/>
          </svg>
          <span class="cart-badge" data-cart-count>0</span>
        </a>
        <div class="nav-auth" id="nav-auth">
          <a href="/login.html" class="nav-btn-ghost" id="auth-link">Login</a>
          <a href="/register.html" class="nav-btn-solid">Register</a>
        </div>
        <button type="button" class="menu-toggle" aria-label="Toggle navigation" aria-expanded="false">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
            <path d="M4 7h16M4 12h16M4 17h16"/>
          </svg>
        </button>
      </div>
      <div class="nav-search-panel" id="nav-search-panel" hidden>
        <form class="nav-search-form" id="nav-search-form" role="search">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="11" cy="11" r="7"/>
            <path d="m20 20-3.5-3.5"/>
          </svg>
          <input type="search" id="nav-search-input" placeholder="Search headphones, watches, home decor…" aria-label="Search products">
          <button type="submit">Search</button>
        </form>
      </div>
      <div class="wishlist-popover" id="wishlist-popover" hidden>
        <h3>Your Wishlist</h3>
        <p>Browse ShopEase favorites and open any product to add it to your cart.</p>
        <a href="/products.html" class="button" style="width:100%;font-size:13.5px;padding:10px 16px;border-radius:999px">Explore Collection</a>
      </div>
      <div class="mobile-drawer" id="mobile-drawer">
        <a href="/">Home</a>
        <a href="/products.html">Categories</a>
        <a href="/products.html?sort=price-desc">New Arrivals</a>
        <a href="${isHome ? '#best-sellers' : '/#best-sellers'}">Best Sellers</a>
        <a href="${isHome ? '#about' : '/#about'}">About Us</a>
        <a href="#contact">Contact</a>
        <div class="mobile-drawer-auth" id="mobile-auth">
          <a href="/login.html" class="nav-btn-ghost">Login</a>
          <a href="/register.html" class="nav-btn-solid">Register</a>
        </div>
      </div>`;

    const menuBtn = nav.querySelector('.menu-toggle');
    const searchToggle = nav.querySelector('#search-toggle');
    const searchPanel = nav.querySelector('#nav-search-panel');
    const searchForm = nav.querySelector('#nav-search-form');
    const searchInput = nav.querySelector('#nav-search-input');
    const wishToggle = nav.querySelector('#wishlist-toggle');
    const wishPopover = nav.querySelector('#wishlist-popover');

    const closeAllPanels = () => {
      searchPanel.hidden = true;
      searchToggle.setAttribute('aria-expanded', 'false');
      wishPopover.hidden = true;
      wishToggle.setAttribute('aria-expanded', 'false');
      const userDrop = nav.querySelector('#user-dropdown');
      const userTrig = nav.querySelector('#user-menu-trigger');
      if (userDrop) userDrop.hidden = true;
      if (userTrig) userTrig.setAttribute('aria-expanded', 'false');
    };

    menuBtn?.addEventListener('click', () => {
      closeAllPanels();
      const open = nav.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', String(open));
    });

    nav.querySelectorAll('#mobile-drawer a').forEach(link => {
      link.addEventListener('click', () => {
        nav.classList.remove('open');
        menuBtn?.setAttribute('aria-expanded', 'false');
      });
    });

    searchToggle?.addEventListener('click', e => {
      e.stopPropagation();
      const willOpen = searchPanel.hidden;
      closeAllPanels();
      nav.classList.remove('open');
      if (willOpen) {
        searchPanel.hidden = false;
        searchToggle.setAttribute('aria-expanded', 'true');
        setTimeout(() => searchInput?.focus(), 40);
      }
    });

    searchForm?.addEventListener('submit', e => {
      e.preventDefault();
      const q = searchInput.value.trim();
      location.href = q ? '/products.html?search=' + encodeURIComponent(q) : '/products.html';
    });

    wishToggle?.addEventListener('click', e => {
      e.stopPropagation();
      const willOpen = wishPopover.hidden;
      closeAllPanels();
      nav.classList.remove('open');
      if (willOpen) {
        wishPopover.hidden = false;
        wishToggle.setAttribute('aria-expanded', 'true');
      }
    });

    document.addEventListener('click', e => {
      if (!nav.contains(e.target)) {
        closeAllPanels();
        nav.classList.remove('open');
        menuBtn?.setAttribute('aria-expanded', 'false');
      }
    });

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        closeAllPanels();
        nav.classList.remove('open');
        menuBtn?.setAttribute('aria-expanded', 'false');
      }
    });

    // Hydrate authenticated user menu while preserving logout behavior
    api('/auth/me')
      .then(d => {
        const user = d?.user;
        if (!user) return;
        const firstName = (user.name || 'Account').trim().split(/\s+/)[0];
        const initial = (user.name || 'U').trim().charAt(0).toUpperCase();
        const navAuth = nav.querySelector('#nav-auth');
        const mobileAuth = nav.querySelector('#mobile-auth');

        if (navAuth) {
          navAuth.innerHTML = `
            <div class="user-menu">
              <button type="button" class="user-menu-trigger" id="user-menu-trigger" aria-expanded="false" aria-controls="user-dropdown">
                <span class="user-avatar" aria-hidden="true">${escapeHtml(initial)}</span>
                <span>${escapeHtml(firstName)}</span>
              </button>
              <div class="user-dropdown" id="user-dropdown" hidden>
                <div class="user-dropdown-head">
                  <strong>${escapeHtml(user.name || '')}</strong>
                  <span>${escapeHtml(user.email || '')}</span>
                </div>
                <a href="/profile.html">My Account</a>
                <a href="/orders.html">My Orders</a>
                <a href="/cart.html">Shopping Cart</a>
                <button type="button" class="logout-btn" id="auth-link">Sign out</button>
              </div>
            </div>`;
          const trigger = navAuth.querySelector('#user-menu-trigger');
          const dropdown = navAuth.querySelector('#user-dropdown');
          trigger?.addEventListener('click', e => {
            e.stopPropagation();
            const willOpen = dropdown.hidden;
            closeAllPanels();
            dropdown.hidden = !willOpen;
            trigger.setAttribute('aria-expanded', String(willOpen));
          });
        }

        if (mobileAuth) {
          mobileAuth.innerHTML = `
            <a href="/profile.html" class="nav-btn-ghost">Account</a>
            <a href="/orders.html" class="nav-btn-ghost">Orders</a>
            <button type="button" class="nav-btn-solid" id="mobile-logout-btn" style="grid-column:1 / -1;justify-content:center">Sign out</button>`;
        }

        const doLogout = async e => {
          e.preventDefault();
          await api('/auth/logout', { method: 'POST' });
          location.href = '/';
        };
        nav.querySelector('#auth-link')?.addEventListener('click', doLogout);
        nav.querySelector('#mobile-logout-btn')?.addEventListener('click', doLogout);
      })
      .catch(() => {});
  }

  cartCount();

  const foot = document.querySelector('#site-footer');
  if (foot) {
    foot.id = 'site-footer';
    foot.innerHTML = `
      <div>
        ${brandMarkup()}
        <p>Thoughtfully selected products for everyday living.</p>
      </div>
      <div class="footer-links" id="contact">
        <a href="/products.html">Shop All</a>
        <a href="/orders.html">Orders</a>
        <a href="/profile.html">Account</a>
        <a href="mailto:hello@shopease.example">hello@shopease.example</a>
      </div>
      <p>© 2026 ShopEase · Everyday Essentials.</p>`;
  }
}

document.addEventListener('DOMContentLoaded', shell);

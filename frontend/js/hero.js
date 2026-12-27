(function initHeroCarousel() {
  const TARGET_CARDS = 10;
  const DRAG_THRESHOLD = 6;

  function pickDiverseProducts(products, target) {
    if (!products.length) return [];
    const byCategory = new Map();
    for (const p of products) {
      const key = p.category || 'Collection';
      if (!byCategory.has(key)) byCategory.set(key, []);
      byCategory.get(key).push(p);
    }

    const picked = [];
    const buckets = Array.from(byCategory.values());
    let round = 0;
    while (picked.length < target) {
      let added = false;
      for (const bucket of buckets) {
        if (round < bucket.length) {
          picked.push(bucket[round]);
          added = true;
          if (picked.length === target) break;
        }
      }
      if (!added) break;
      round++;
    }

    // If the DB currently has fewer than 10 products, loop existing items cleanly
    let idx = 0;
    while (picked.length < target && products.length > 0) {
      picked.push(products[idx % products.length]);
      idx++;
    }
    return picked;
  }

  function safeText(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getConfig(viewportW) {
    if (viewportW <= 620) {
      return {
        cardW: 132,
        gap: 12,
        maxAngle: 14,
        heightBoost: 0.14,
        widthBoost: 0.015,
        zDepth: 28,
        spread: 0.036,
        cruiseSpeed: 30
      };
    }
    if (viewportW <= 850) {
      return {
        cardW: 176,
        gap: 16,
        maxAngle: 17,
        heightBoost: 0.22,
        widthBoost: 0.025,
        zDepth: 62,
        spread: 0.042,
        cruiseSpeed: 36
      };
    }
    return {
      cardW: 214,
      gap: 20,
      maxAngle: 20,
      heightBoost: 0.28,
      widthBoost: 0.03,
      zDepth: 92,
      spread: 0.048,
      cruiseSpeed: 42
    };
  }

  function renderSkeletons(track, count) {
    track.innerHTML = Array.from({ length: count })
      .map(() => '<div class="rm-card is-skeleton" aria-hidden="true"></div>')
      .join('');
    return Array.from(track.querySelectorAll('.rm-card'));
  }

  function renderCards(track, products) {
    track.innerHTML = products
      .map((p, i) => {
        const name = safeText(p.name);
        const category = safeText(p.category || 'Collection');
        const imgUrl = safeText(p.imageUrl || '');
        const price = typeof money === 'function' ? money(p.price) : '$' + Number(p.price).toFixed(2);
        const id = encodeURIComponent(p._id);
        const loadingAttr = i < 6 ? 'eager' : 'lazy';

        return `
          <a class="rm-card" href="/product-details.html?id=${id}" draggable="false" aria-label="${name} — ${category}, ${price}">
            ${imgUrl
              ? `<img src="${imgUrl}" alt="${name}" loading="${loadingAttr}" decoding="async" draggable="false">`
              : `<div class="rm-card-fallback">${name}</div>`}
            <span class="rm-card-scrim" aria-hidden="true"></span>
            <span class="rm-card-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M6 8h12l-1 12a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2L6 8Z"/>
                <path d="M9 8V6a3 3 0 0 1 6 0v2"/>
              </svg>
            </span>
            <span class="rm-card-meta">
              <span class="rm-card-cat">${category}</span>
              <h3 class="rm-card-title">${name}</h3>
              <span class="rm-card-price">${price}</span>
            </span>
          </a>`;
      })
      .join('');

    // Graceful fallback if any product image fails to load
    track.querySelectorAll('img').forEach(img => {
      img.addEventListener(
        'error',
        () => {
          const fallback = document.createElement('div');
          fallback.className = 'rm-card-fallback';
          fallback.textContent = img.alt || 'ShopEase';
          img.replaceWith(fallback);
        },
        { once: true }
      );
    });

    return Array.from(track.querySelectorAll('.rm-card'));
  }

  async function mount() {
    const viewport = document.querySelector('#rm-carousel');
    const track = document.querySelector('#rm-carousel-track');
    if (!viewport || !track) return;

    const reduceMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let cards = renderSkeletons(track, TARGET_CARDS);

    let offset = 0;
    let velocity = 0;
    let isDragging = false;
    let pointerCaptured = false;
    let isHovered = false;
    let activePointerId = null;
    let startX = 0;
    let startY = 0;
    let lastX = 0;
    let lastPointerTime = 0;
    let dragDistance = 0;
    let touchLockedHorizontal = false;
    let rafId = null;
    let lastFrameTime = performance.now();
    let viewportW = viewport.clientWidth || window.innerWidth;
    let cfg = getConfig(viewportW);

    function layout() {
      const count = cards.length;
      if (!count) return;
      const step = cfg.cardW + cfg.gap;
      const totalWidth = count * step;
      const halfSpan = Math.max(viewportW * 0.54, step * 2.1);

      for (let i = 0; i < count; i++) {
        // Right-to-left continuous motion as offset increases
        let raw = ((i * step - offset) % totalWidth + totalWidth) % totalWidth;
        if (raw > totalWidth / 2) raw -= totalWidth;

        const u = Math.max(-1.65, Math.min(1.65, raw / halfSpan));
        const u2 = u * u;
        const u2Clamped = Math.min(u2, 1.35);

        const tx = raw * (1 + u2Clamped * cfg.spread);
        const rotateY = -u * cfg.maxAngle;
        const scaleY = 1 + u2Clamped * cfg.heightBoost;
        const scaleX = 1 + u2Clamped * cfg.widthBoost;
        const tz = u2Clamped * cfg.zDepth;

        // Higher z-index for cards closer to the viewer at outer edges
        const zIndex = Math.round(10 + u2Clamped * 12);
        const visible = Math.abs(raw) < viewportW * 0.72 + step;

        const el = cards[i];
        el.style.transform =
          `translate3d(${tx.toFixed(2)}px, 0, ${tz.toFixed(2)}px) ` +
          `rotateY(${rotateY.toFixed(2)}deg) ` +
          `scale(${scaleX.toFixed(4)}, ${scaleY.toFixed(4)})`;
        el.style.zIndex = String(zIndex);
        el.style.opacity = visible ? '1' : '0';
        el.style.visibility = visible ? 'visible' : 'hidden';
      }
    }

    function stepFrame(now) {
      const dt = Math.min(Math.max((now - lastFrameTime) / 1000, 0), 0.05);
      lastFrameTime = now;

      if (!isDragging) {
        const reduced = reduceMotionQuery.matches;
        const cruise = reduced || isHovered ? 0 : cfg.cruiseSpeed;

        if (Math.abs(velocity) > 0.5) {
          offset += velocity * dt;
          velocity *= Math.pow(0.915, dt * 60);
          if (Math.abs(velocity) <= 0.5) velocity = 0;
        } else {
          offset += cruise * dt;
        }
      }

      layout();
      rafId = requestAnimationFrame(stepFrame);
    }

    function onResize() {
      viewportW = viewport.clientWidth || window.innerWidth;
      cfg = getConfig(viewportW);
      layout();
    }

    window.addEventListener('resize', onResize, { passive: true });

    // Hover pause for easy clicking on desktop
    viewport.addEventListener('pointerenter', e => {
      if (e.pointerType === 'mouse') isHovered = true;
    });
    viewport.addEventListener('pointerleave', e => {
      if (e.pointerType === 'mouse') isHovered = false;
    });

    // Unified mouse + touch dragging with momentum
    viewport.addEventListener('pointerdown', e => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      isDragging = true;
      activePointerId = e.pointerId;
      startX = e.clientX;
      startY = e.clientY;
      lastX = e.clientX;
      lastPointerTime = performance.now();
      dragDistance = 0;
      velocity = 0;
      pointerCaptured = false;
      touchLockedHorizontal = false;
      viewport.classList.add('is-dragging');
    });

    viewport.addEventListener('pointermove', e => {
      if (!isDragging || e.pointerId !== activePointerId) return;
      const dx = e.clientX - lastX;
      const totalDx = Math.abs(e.clientX - startX);
      const totalDy = Math.abs(e.clientY - startY);
      const now = performance.now();
      const dt = Math.max((now - lastPointerTime) / 1000, 0.008);

      dragDistance += Math.abs(dx);
      if (!touchLockedHorizontal && (totalDx > 5 || totalDy > 5)) {
        touchLockedHorizontal = totalDx >= totalDy;
      }

      if (e.pointerType === 'mouse' && !pointerCaptured && dragDistance > DRAG_THRESHOLD) {
        try {
          viewport.setPointerCapture(e.pointerId);
          pointerCaptured = true;
        } catch {}
      }

      if (touchLockedHorizontal || e.pointerType === 'mouse') {
        offset -= dx;
        const instantV = -dx / dt;
        velocity = velocity * 0.45 + instantV * 0.55;
      }

      lastX = e.clientX;
      lastPointerTime = now;
    });

    function endDrag(e) {
      if (!isDragging || (e.pointerId !== undefined && e.pointerId !== activePointerId)) return;
      isDragging = false;
      viewport.classList.remove('is-dragging');
      if (pointerCaptured && activePointerId !== null) {
        try { viewport.releasePointerCapture(activePointerId); } catch {}
      }
      pointerCaptured = false;
      activePointerId = null;
      // Clamp runaway momentum
      velocity = Math.max(-1400, Math.min(1400, velocity));
    }

    viewport.addEventListener('pointerup', endDrag);
    viewport.addEventListener('pointercancel', endDrag);

    // Prevent vertical page scroll while intentionally dragging carousel horizontally on touch
    viewport.addEventListener(
      'touchmove',
      e => {
        if (isDragging && touchLockedHorizontal) {
          e.preventDefault();
        }
      },
      { passive: false }
    );

    // Suppress link navigation when the user actually dragged instead of clicking
    track.addEventListener(
      'click',
      e => {
        if (dragDistance > DRAG_THRESHOLD) {
          e.preventDefault();
          e.stopPropagation();
        }
      },
      true
    );

    // Keyboard navigation support
    viewport.addEventListener('keydown', e => {
      const step = cfg.cardW + cfg.gap;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        velocity = step * 2.2;
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        velocity = -step * 2.2;
      }
    });

    // Initial layout and start animation loop immediately (skeletons glide gracefully)
    layout();
    lastFrameTime = performance.now();
    rafId = requestAnimationFrame(stepFrame);

    // Load live products from the existing ShopEase backend
    try {
      const all = await api('/products');
      const selected = pickDiverseProducts(Array.isArray(all) ? all : [], TARGET_CARDS);
      if (!selected.length) {
        cancelAnimationFrame(rafId);
        track.innerHTML = '<div class="rm-carousel-status">Products are coming soon. Check back shortly.</div>';
        return;
      }
      cards = renderCards(track, selected);
      layout();
    } catch (err) {
      cancelAnimationFrame(rafId);
      track.innerHTML = '<div class="rm-carousel-status">Unable to load products right now.</div>';
    }
  }

  document.addEventListener('DOMContentLoaded', mount);
})();

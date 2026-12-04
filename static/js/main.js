/* ============================================================
   AutoPower Dealership — Main JavaScript
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

  // ── Navbar scroll behaviour ──────────────────────────────────
  const nav = document.getElementById('mainNav');
  if (nav) {
    const onScroll = () => {
      nav.classList.toggle('scrolled', window.scrollY > 40);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // ── Mobile menu ──────────────────────────────────────────────
  const burger  = document.getElementById('navHamburger');
  const overlay = document.getElementById('navOverlay');
  const overlayClose = document.getElementById('overlayClose');

  if (burger && overlay) {
    const openMenu = () => {
      burger.classList.add('open');
      overlay.classList.add('open');
      document.body.style.overflow = 'hidden';
    };
    const closeMenu = () => {
      burger.classList.remove('open');
      overlay.classList.remove('open');
      document.body.style.overflow = '';
    };
    burger.addEventListener('click', openMenu);
    if (overlayClose) overlayClose.addEventListener('click', closeMenu);
    overlay.querySelectorAll('.nav-link').forEach(l => l.addEventListener('click', closeMenu));
  }

  // ── Flash auto-dismiss ───────────────────────────────────────
  document.querySelectorAll('.flash').forEach(el => {
    const delay = el.classList.contains('flash-info') || el.classList.contains('flash-success')
      ? 30000   // finance / referral messages: 30 s
      : 6000;   // errors / warnings: 6 s
    setTimeout(() => el.remove(), delay);
  });

  // ── Scroll reveal animations ─────────────────────────────────
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        revealObserver.unobserve(e.target);
      }
    });
  }, { threshold: 0.12 });

  document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

  // ── Image gallery / lightbox ─────────────────────────────────
  const lightbox   = document.getElementById('lightbox');
  const lbImg      = document.getElementById('lightboxImg');
  const lbClose    = document.getElementById('lightboxClose');
  const lbPrev     = document.getElementById('lightboxPrev');
  const lbNext     = document.getElementById('lightboxNext');
  const mainImg    = document.getElementById('detailMainImg');
  const thumbs     = document.querySelectorAll('.gallery-thumb');

  let galleryImages = [];
  let currentIndex  = 0;

  if (thumbs.length > 0) {
    galleryImages = Array.from(thumbs).map(t => t.src);
  }

  // Thumbnail click → update main image
  thumbs.forEach((thumb, i) => {
    thumb.addEventListener('click', () => {
      if (mainImg) mainImg.src = thumb.src;
      thumbs.forEach(t => t.classList.remove('active'));
      thumb.classList.add('active');
      currentIndex = i;
    });
  });

  // Gallery nav buttons
  const galleryPrev = document.getElementById('galleryPrev');
  const galleryNext = document.getElementById('galleryNext');
  if (galleryPrev && galleryNext && thumbs.length) {
    galleryPrev.addEventListener('click', () => {
      currentIndex = (currentIndex - 1 + galleryImages.length) % galleryImages.length;
      thumbs[currentIndex].click();
    });
    galleryNext.addEventListener('click', () => {
      currentIndex = (currentIndex + 1) % galleryImages.length;
      thumbs[currentIndex].click();
    });
  }

  // Open lightbox on main image click
  if (mainImg && lightbox) {
    mainImg.addEventListener('click', () => openLightbox(currentIndex));
  }

  function openLightbox(idx) {
    if (!lightbox || galleryImages.length === 0) return;
    currentIndex = idx;
    lbImg.src = galleryImages[currentIndex];
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
  function closeLightbox() {
    lightbox && lightbox.classList.remove('open');
    document.body.style.overflow = '';
  }
  function lbNavigate(dir) {
    currentIndex = (currentIndex + dir + galleryImages.length) % galleryImages.length;
    lbImg.src = galleryImages[currentIndex];
  }

  if (lbClose) lbClose.addEventListener('click', closeLightbox);
  if (lbPrev)  lbPrev.addEventListener('click', () => lbNavigate(-1));
  if (lbNext)  lbNext.addEventListener('click', () => lbNavigate(1));
  if (lightbox) lightbox.addEventListener('click', e => { if (e.target === lightbox) closeLightbox(); });

  document.addEventListener('keydown', e => {
    if (!lightbox || !lightbox.classList.contains('open')) return;
    if (e.key === 'Escape')    closeLightbox();
    if (e.key === 'ArrowLeft')  lbNavigate(-1);
    if (e.key === 'ArrowRight') lbNavigate(1);
  });

  // ── Loan page: dynamic product selector ─────────────────────
  const productTypeEl = document.getElementById('product_type');
  const vehicleGroup  = document.getElementById('vehicleGroup');
  const solarGroup    = document.getElementById('solarGroup');
  const productNameEl = document.getElementById('product_name');
  const productPriceEl = document.getElementById('product_price_display');
  const loanAmountEl  = document.getElementById('loan_amount');
  const depositEl     = document.getElementById('deposit_amount');

  function updateProductGroups() {
    if (!productTypeEl) return;
    const val = productTypeEl.value;
    if (vehicleGroup) vehicleGroup.style.display = val === 'vehicle' ? '' : 'none';
    if (solarGroup)   solarGroup.style.display   = val === 'solar'   ? '' : 'none';
  }

  if (productTypeEl) {
    productTypeEl.addEventListener('change', updateProductGroups);
    updateProductGroups();
  }

  // Auto-fill loan amount when product selected
  function onProductSelect(selectEl) {
    if (!selectEl) return;
    selectEl.addEventListener('change', () => {
      const opt = selectEl.options[selectEl.selectedIndex];
      const price = parseFloat(opt.dataset.price || 0);
      if (productNameEl) productNameEl.value = opt.text.split(' — ')[0];
      if (productPriceEl) productPriceEl.textContent = price > 0 ? `$${price.toLocaleString('en-US', {minimumFractionDigits: 2})}` : '';
      if (loanAmountEl && price > 0) {
        const deposit = parseFloat(depositEl?.value || 0);
        loanAmountEl.value = Math.max(0, price - deposit).toFixed(2);
        updateLoanPreview();
      }
    });
  }
  onProductSelect(document.getElementById('vehicle_id'));
  onProductSelect(document.getElementById('solar_id'));

  // Deposit changes recalculate loan
  if (depositEl) {
    depositEl.addEventListener('input', () => {
      const vSel = document.getElementById('vehicle_id');
      const sSel = document.getElementById('solar_id');
      const sel  = vehicleGroup?.style.display !== 'none' ? vSel : sSel;
      if (!sel) return;
      const opt   = sel.options[sel.selectedIndex];
      const price = parseFloat(opt?.dataset.price || 0);
      const dep   = parseFloat(depositEl.value || 0);
      if (loanAmountEl && price > 0) {
        loanAmountEl.value = Math.max(0, price - dep).toFixed(2);
        updateLoanPreview();
      }
    });
  }

  function updateLoanPreview() {
    // Loan page now uses updateCalc() defined inline — this is a no-op there.
    // Kept for any other context that calls it.
    if (typeof updateCalc === 'function') { updateCalc(); return; }
  }

  document.getElementById('loan_term')?.addEventListener('change', updateLoanPreview);
  updateLoanPreview();

  // ── Admin: file upload preview ───────────────────────────────
  function setupFilePreview(inputId, previewId, kind) {
    const input   = document.getElementById(inputId);
    const preview = document.getElementById(previewId);
    if (!input || !preview) return;

    input.addEventListener('change', () => {
      const newFiles = Array.from(input.files);
      newFiles.forEach(file => {
        const reader = new FileReader();
        const wrap   = document.createElement('div');
        wrap.className = 'upload-preview-item';

        if (kind === 'image') {
          reader.onload = e => {
            wrap.innerHTML = `<img src="${e.target.result}" alt="preview"><button type="button" class="remove-preview" title="Remove">✕</button>`;
            wrap.querySelector('.remove-preview').addEventListener('click', () => wrap.remove());
            preview.appendChild(wrap);
          };
          reader.readAsDataURL(file);
        } else {
          wrap.innerHTML = `<div class="video-preview-name">🎬 ${file.name}</div><button type="button" class="remove-preview">✕</button>`;
          wrap.querySelector('.remove-preview').addEventListener('click', () => wrap.remove());
          preview.appendChild(wrap);
        }
      });
    });
  }

  setupFilePreview('imageInput', 'imagePreview', 'image');
  setupFilePreview('videoInput', 'videoPreview', 'video');

  // ── Admin: delete existing media ─────────────────────────────
  document.querySelectorAll('.delete-media-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      if (!confirm('Delete this media?')) return;
      const path = btn.dataset.path;
      const kind = btn.dataset.kind;
      const id   = btn.dataset.id;
      const type = btn.dataset.type; // vehicle | solar
      const url  = `/admin/${type}/${id}/delete-media`;

      try {
        const res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ path, kind })
        });
        if (res.ok) {
          btn.closest('.media-thumb')?.remove();
        }
      } catch (err) {
        alert('Failed to delete media. Please try again.');
      }
    });
  });

  // ── Admin: confirm delete ────────────────────────────────────
  document.querySelectorAll('.confirm-delete').forEach(form => {
    form.addEventListener('submit', e => {
      if (!confirm('Are you sure you want to delete this? This cannot be undone.')) {
        e.preventDefault();
      }
    });
  });

  // ── Counter animation for stats ──────────────────────────────
  const counters = document.querySelectorAll('.stat-number[data-target]');
  const counterObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el     = entry.target;
      const target = parseInt(el.dataset.target);
      const suffix = el.dataset.suffix || '';
      const prefix = el.dataset.prefix || '';
      let current  = 0;
      const step   = Math.max(1, Math.floor(target / 60));
      const timer  = setInterval(() => {
        current = Math.min(current + step, target);
        el.textContent = prefix + current.toLocaleString() + suffix;
        if (current >= target) clearInterval(timer);
      }, 20);
      counterObserver.unobserve(el);
    });
  }, { threshold: 0.5 });
  counters.forEach(c => counterObserver.observe(c));

  // ── WhatsApp floating button ─────────────────────────────────
  const waBtn = document.getElementById('whatsappBtn');
  if (waBtn) {
    setTimeout(() => waBtn.classList.add('visible'), 2000);
  }

  // ── Currency toggle (GHS default) ────────────────────────────
  const currBtn = document.getElementById('currencyToggle');
  if (currBtn) {
    const applyPref = (pref) => {
      if (pref === 'usd') {
        document.body.classList.add('show-usd');
        currBtn.textContent = 'GH₵';
        currBtn.title = 'Switch to GHS display';
      } else {
        document.body.classList.remove('show-usd');
        currBtn.textContent = 'USD';
        currBtn.title = 'Switch to USD display';
      }
    };
    const saved = localStorage.getItem('currencyPref') || 'ghs';
    applyPref(saved);
    currBtn.addEventListener('click', () => {
      const next = document.body.classList.contains('show-usd') ? 'ghs' : 'usd';
      localStorage.setItem('currencyPref', next);
      applyPref(next);
    });
  }

});

/* ── WhatsApp click tracking ──────────────────────────────────
   Logs a click on any .js-wa-track link (context, destination number,
   prefilled message, page) to the admin panel, then lets the browser
   proceed to open WhatsApp as normal. Fire-and-forget: never blocks
   or delays the link. */
document.addEventListener('click', (e) => {
  const link = e.target.closest('a.js-wa-track');
  if (!link) return;
  try {
    const url = new URL(link.href, window.location.href);
    const target = (url.pathname || '').replace(/^\//, '') || url.searchParams.get('phone') || '';
    const payload = JSON.stringify({
      context:    link.dataset.waContext || '',
      target:     target,
      message:    url.searchParams.get('text') || '',
      page_url:   window.location.href,
      vehicle_id: link.dataset.vehicleId || null,
    });
    if (navigator.sendBeacon) {
      navigator.sendBeacon('/api/whatsapp-click', new Blob([payload], { type: 'application/json' }));
    } else {
      fetch('/api/whatsapp-click', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: payload, keepalive: true });
    }
  } catch (err) { /* never block the WhatsApp link on tracking failure */ }
}, true);

// ── Prevent double submission of public forms ───────────────────
// A slow response used to tempt visitors into clicking "Send" again,
// creating duplicate messages / orders / applications.
if (!location.pathname.startsWith('/admin')) {
  document.addEventListener('submit', e => {
    const form = e.target;
    if (!(form instanceof HTMLFormElement) || (form.method || '').toLowerCase() !== 'post') return;
    if (form.dataset.submitting === '1') { e.preventDefault(); return; }
    // Defer so other handlers (confirm dialogs, validation) can cancel first,
    // and so the clicked button's name/value is still sent.
    setTimeout(() => {
      if (e.defaultPrevented) return;
      form.dataset.submitting = '1';
      form.querySelectorAll('button[type="submit"], input[type="submit"], button:not([type])').forEach(b => {
        b.disabled = true;
        if (b.tagName === 'BUTTON') { b.dataset.label = b.innerHTML; b.innerHTML = 'Sending…'; }
      });
    }, 0);
  });
  // Re-enable if the user comes back via the browser's Back button (bfcache)
  window.addEventListener('pageshow', () => {
    document.querySelectorAll('form[data-submitting="1"]').forEach(form => {
      delete form.dataset.submitting;
      form.querySelectorAll('button[disabled], input[type="submit"][disabled]').forEach(b => {
        b.disabled = false;
        if (b.dataset.label) b.innerHTML = b.dataset.label;
      });
    });
  });
}

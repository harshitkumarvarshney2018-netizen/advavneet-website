/* ═══════════════════════════════════════════════════════════
   ADVOCATE AVNEET KUMAR — Premium Law Firm Website
   script.js — All JavaScript Features
   ═══════════════════════════════════════════════════════════ */

'use strict';

/* ─────────────────────────────────────────────────────────────
   1. UTILITY HELPERS
───────────────────────────────────────────────────────────── */

/** Shorthand for document.querySelector */
const $ = (sel, ctx = document) => ctx.querySelector(sel);

/** Shorthand for document.querySelectorAll */
const $$ = (sel, ctx = document) => ctx.querySelectorAll(sel);


/* ─────────────────────────────────────────────────────────────
   2. STICKY NAVBAR
   Changes appearance when user scrolls past threshold
───────────────────────────────────────────────────────────── */
(function initNavbar() {
  const navbar   = $('#navbar');
  const SCROLL_Y = 60;

  function onScroll() {
    if (window.scrollY > SCROLL_Y) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // Run on load in case page is refreshed mid-scroll
})();


/* ─────────────────────────────────────────────────────────────
   3. MOBILE MENU
   Toggle hamburger ↔ full-screen overlay menu
───────────────────────────────────────────────────────────── */
(function initMobileMenu() {
  const hamburger  = $('#hamburger');
  const mobileMenu = $('#mobileMenu');
  const mobileClose = $('#mobileClose');
  const mobLinks   = $$('.mob-link');

  /** Open the mobile menu */
  function openMenu() {
    mobileMenu.classList.add('open');
    hamburger.classList.add('open');
    document.body.style.overflow = 'hidden'; // Prevent background scroll
  }

  /** Close the mobile menu */
  function closeMenu() {
    mobileMenu.classList.remove('open');
    hamburger.classList.remove('open');
    document.body.style.overflow = '';
  }

  hamburger.addEventListener('click', openMenu);
  mobileClose.addEventListener('click', closeMenu);

  // Close when a link is clicked
  mobLinks.forEach(link => link.addEventListener('click', closeMenu));

  // Close on Escape key
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeMenu();
  });
})();


/* ─────────────────────────────────────────────────────────────
   4. SMOOTH SCROLLING
   Handles all anchor links for smooth section navigation
───────────────────────────────────────────────────────────── */
(function initSmoothScroll() {
  const NAVBAR_HEIGHT = 80; // px offset for fixed navbar

  document.addEventListener('click', function (e) {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;

    const targetId = link.getAttribute('href');
    if (!targetId || targetId === '#') return;

    const target = document.querySelector(targetId);
    if (!target) return;

    e.preventDefault();

    const top = target.getBoundingClientRect().top + window.scrollY - NAVBAR_HEIGHT;

    window.scrollTo({ top, behavior: 'smooth' });
  });
})();


/* ─────────────────────────────────────────────────────────────
   5. SCROLL ANIMATIONS
   Reveals elements as they enter the viewport
───────────────────────────────────────────────────────────── */
(function initScrollAnimations() {
  const elements = $$('[data-animate]');
  if (!elements.length) return;

  // Apply animation-delay from data-delay attribute
  elements.forEach(el => {
    const delay = el.dataset.delay;
    if (delay) el.style.transitionDelay = `${delay}ms`;
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('animated');
          observer.unobserve(entry.target); // Animate only once
        }
      });
    },
    {
      threshold: 0.12,
      rootMargin: '0px 0px -40px 0px',
    }
  );

  elements.forEach(el => observer.observe(el));
})();


/* ─────────────────────────────────────────────────────────────
   6. ANIMATED COUNTERS
   Counts up to target numbers when stats section enters view
───────────────────────────────────────────────────────────── */
(function initCounters() {
  const counters = $$('.stat-num[data-target]');
  if (!counters.length) return;

  let countersStarted = false;

  /**
   * Animate a single counter from 0 to its target.
   * @param {HTMLElement} el  – the element to update
   * @param {number} target   – final number
   * @param {number} duration – animation duration in ms
   */
  function animateCounter(el, target, duration = 1800) {
    const startTime = performance.now();

    function tick(currentTime) {
      const elapsed  = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // Ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = Math.round(eased * target);

      el.textContent = value.toLocaleString();

      if (progress < 1) {
        requestAnimationFrame(tick);
      } else {
        el.textContent = target.toLocaleString(); // Ensure exact final value
      }
    }

    requestAnimationFrame(tick);
  }

  // Start counters when the stats section enters the viewport
  const statsSection = $('#stats');
  if (!statsSection) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting && !countersStarted) {
          countersStarted = true;

          counters.forEach((counter, index) => {
            const target = parseInt(counter.dataset.target, 10);
            // Stagger each counter slightly
            setTimeout(() => animateCounter(counter, target), index * 150);
          });

          observer.disconnect();
        }
      });
    },
    { threshold: 0.3 }
  );

  observer.observe(statsSection);
})();


/* ─────────────────────────────────────────────────────────────
   7. BACK TO TOP BUTTON
───────────────────────────────────────────────────────────── */
(function initBackToTop() {
  const btn = $('#backToTop');
  if (!btn) return;

  const SHOW_AFTER = 400; // px

  window.addEventListener('scroll', () => {
    if (window.scrollY > SHOW_AFTER) {
      btn.classList.add('visible');
    } else {
      btn.classList.remove('visible');
    }
  }, { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
})();


/* ─────────────────────────────────────────────────────────────
   8. BOOKING FORM VALIDATION
   Comprehensive client-side validation with clear error display
───────────────────────────────────────────────────────────── */
(function initForm() {
  const form    = $('#bookForm');
  const success = $('#formSuccess');
  if (!form) return;

  // Set minimum date to today (prevent selecting past dates)
  const dateInput = $('#fdate');
  if (dateInput) {
    const today = new Date().toISOString().split('T')[0];
    dateInput.setAttribute('min', today);
  }

  /* ── Validation Rules ── */
  const rules = {
    fname: {
      validate: v => v.trim().length >= 2,
      msg: 'Please enter your full name (at least 2 characters).',
    },
    fphone: {
      validate: v => /^[+\d][\d\s\-()]{8,14}$/.test(v.trim()),
      msg: 'Please enter a valid phone number (e.g. +91 98119 22955).',
    },
    femail: {
      validate: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()),
      msg: 'Please enter a valid email address.',
    },
    fcasetype: {
      validate: v => v !== '',
      msg: 'Please select a case type.',
    },
    fdate: {
      validate: v => {
        if (!v) return false;
        const today = new Date();
        today.setHours(0,0,0,0);
        return new Date(v) >= today;
      },
      msg: 'Please select a valid future date.',
    },
    fmessage: {
      validate: v => v.trim().length >= 10,
      msg: 'Please describe your matter (at least 10 characters).',
    },
  };

  /**
   * Show or hide the error message for a field.
   * @param {string} id      – field id
   * @param {string|null} msg – error message (null = valid)
   */
  function setError(id, msg) {
    const el  = $('#' + id);
    const err = $('#err-' + id);
    if (!el || !err) return;

    if (msg) {
      el.classList.add('error');
      err.textContent = msg;
    } else {
      el.classList.remove('error');
      err.textContent = '';
    }
  }

  /**
   * Validate a single field.
   * @returns {boolean} true = valid
   */
  function validateField(id) {
    const el   = $('#' + id, form);
    const rule = rules[id];
    if (!el || !rule) return true;

    const valid = rule.validate(el.value);
    setError(id, valid ? null : rule.msg);
    return valid;
  }

  /* Live validation on blur */
  Object.keys(rules).forEach(id => {
    const el = $('#' + id, form);
    if (el) {
      el.addEventListener('blur', () => validateField(id));
      el.addEventListener('input', () => {
        // Clear error as soon as user starts fixing
        if (el.classList.contains('error')) validateField(id);
      });
    }
  });

  /* Form submit handler */
  form.addEventListener('submit', function (e) {
    e.preventDefault();

    // Validate all fields
    let allValid = true;
    Object.keys(rules).forEach(id => {
      if (!validateField(id)) allValid = false;
    });

    if (!allValid) return;

    // Simulate submission — replace this with real fetch() if needed
    const submitBtn  = form.querySelector('.form-submit');
    const btnText    = form.querySelector('.btn-text');

    submitBtn.disabled    = true;
    btnText.textContent   = 'Sending…';

    setTimeout(() => {
      // Show success message
      success.classList.add('show');
      submitBtn.disabled  = false;
      btnText.textContent = 'Submit Request';
      form.reset();

      // Scroll success message into view
      success.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

      // Hide after 8 seconds
      setTimeout(() => success.classList.remove('show'), 8000);
    }, 1200);
  });
})();


/* ─────────────────────────────────────────────────────────────
   9. ACTIVE NAV LINK HIGHLIGHTING
   Highlights the nav link corresponding to the current section
───────────────────────────────────────────────────────────── */
(function initActiveNav() {
  const navLinks = $$('.nav-link');
  const sections = $$('section[id]');
  const OFFSET   = 120;

  function updateActiveLink() {
    let currentId = '';

    sections.forEach(section => {
      const top = section.getBoundingClientRect().top;
      if (top <= OFFSET) currentId = section.id;
    });

    navLinks.forEach(link => {
      const href = link.getAttribute('href').replace('#', '');
      if (href === currentId) {
        link.style.color = 'var(--gold)';
      } else {
        link.style.color = '';
      }
    });
  }

  window.addEventListener('scroll', updateActiveLink, { passive: true });
  updateActiveLink();
})();


/* ─────────────────────────────────────────────────────────────
   10. FOOTER YEAR
   Auto-updates copyright year
───────────────────────────────────────────────────────────── */
(function setFooterYear() {
  const el = $('#footerYear');
  if (el) el.textContent = new Date().getFullYear();
})();


/* ─────────────────────────────────────────────────────────────
   11. PRACTICE CARD HOVER GLOW
   Subtle gold glow follows the mouse inside each practice card
───────────────────────────────────────────────────────────── */
(function initCardGlow() {
  const cards = $$('.practice-card, .why-card, .stat-card');

  cards.forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const x    = e.clientX - rect.left;
      const y    = e.clientY - rect.top;

      card.style.setProperty('--mx', `${x}px`);
      card.style.setProperty('--my', `${y}px`);
    });
  });
})();


/* ─────────────────────────────────────────────────────────────
   12. WHATSAPP FLOATING BUTTON — PULSE ANIMATION
   Adds a subtle ring-pulse every few seconds to attract attention
───────────────────────────────────────────────────────────── */
(function initWAPulse() {
  const waBtn = $('#floatWA');
  if (!waBtn) return;

  // Inject keyframe into the document
  const style = document.createElement('style');
  style.textContent = `
    @keyframes wa-ring {
      0%   { box-shadow: 0 0 0 0 rgba(37,211,102,0.5); }
      70%  { box-shadow: 0 0 0 18px rgba(37,211,102,0); }
      100% { box-shadow: 0 0 0 0 rgba(37,211,102,0); }
    }
    #floatWA { animation: wa-ring 2.5s ease-out infinite; }
  `;
  document.head.appendChild(style);
})();


/* ─────────────────────────────────────────────────────────────
   END OF SCRIPT
───────────────────────────────────────────────────────────── */

// --- NEW BOOKING FORM CODE ---
document.querySelector("form").addEventListener("submit", async (e) => {
  e.preventDefault(); 

  const formData = {
    full_name: document.querySelector('input[placeholder="Your full name"]').value,
    phone: document.querySelector('input[placeholder="+91 XXXXX XXXXX"]').value,
    email: document.querySelector('input[placeholder="your@email.com"]').value,
    case_type: document.querySelector('select').value,
    preferred_date: document.querySelector('input[type="date"]').value,
    description: document.querySelector('textarea').value
  };

  try {
    const response = await fetch("https://advavneet-backend-production.up.railway.app/api/book", { 
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formData)
    });

    const data = await response.json();
    
    if (response.ok) {
      alert(data.message); 
      document.querySelector("form").reset(); 
    } else {
      alert("Something went wrong on the server.");
    }
  } catch (error) {
    console.error("Error:", error);
    alert("Could not connect to the server. Make sure your backend terminal is running!");
  }
});
/* =========================================================
   MOORING EATS — script.js
   Vanilla JS: navbar, mobile menu, scroll reveal (IO),
   FAQ accordion, active-link spy, back-to-top, footer year.
   ========================================================= */
(function () {
  'use strict';

  /* ---------- Helpers ---------- */
  const $  = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  /* ---------- 1. Footer year ---------- */
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- 2. Navbar: shadow on scroll ---------- */
  const navbar = $('#navbar');
  const onScrollNav = () => {
    if (window.scrollY > 8) navbar.classList.add('scrolled');
    else navbar.classList.remove('scrolled');
  };
  window.addEventListener('scroll', onScrollNav, { passive: true });
  onScrollNav();

  /* ---------- 3. Mobile menu toggle ---------- */
  const navToggle = $('#navToggle');
  const mobileMenu = $('#mobileMenu');

  const setMenu = (open) => {
    navToggle.classList.toggle('open', open);
    mobileMenu.classList.toggle('open', open);
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };

  navToggle.addEventListener('click', () => {
    setMenu(!mobileMenu.classList.contains('open'));
  });

  // Close mobile menu when any link inside it is tapped
  $$('.mobile-link, .mobile-order').forEach((link) => {
    link.addEventListener('click', () => setMenu(false));
  });

  // Close on Escape / on resize to desktop
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') setMenu(false);
  });
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (window.innerWidth > 980) setMenu(false);
    }, 120);
  });

  /* ---------- 4. Scroll reveal via IntersectionObserver ---------- */
  const revealEls = $$('.reveal');
  const io = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          observer.unobserve(entry.target); // reveal once
        }
      });
    },
    { threshold: 0.15, rootMargin: '0px 0px -60px 0px' }
  );
  revealEls.forEach((el) => io.observe(el));

  /* ---------- 5. FAQ accordion (smooth max-height) ---------- */
  const accItems = $$('.acc-item');

  const closeItem = (item) => {
    const body  = item.querySelector('.acc-body');
    const head  = item.querySelector('.acc-header');
    item.classList.remove('open');
    head.setAttribute('aria-expanded', 'false');
    body.style.maxHeight = '0px';
  };

  const openItem = (item) => {
    const body = item.querySelector('.acc-body');
    const head = item.querySelector('.acc-header');
    item.classList.add('open');
    head.setAttribute('aria-expanded', 'true');
    // Set max-height to scrollHeight for a smooth transition
    body.style.maxHeight = body.scrollHeight + 'px';
  };

  accItems.forEach((item) => {
    const head = item.querySelector('.acc-header');
    head.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      // Close every other item (single-open accordion)
      accItems.forEach((other) => {
        if (other !== item && other.classList.contains('open')) closeItem(other);
      });
      if (isOpen) closeItem(item);
      else openItem(item);
    });
  });

  // Recalc open item height on resize (so layout changes don't break it)
  let accResizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(accResizeTimer);
    accResizeTimer = setTimeout(() => {
      accItems.forEach((item) => {
        if (item.classList.contains('open')) {
          const body = item.querySelector('.acc-body');
          body.style.maxHeight = body.scrollHeight + 'px';
        }
      });
    }, 120);
  });

  /* ---------- 6. Active nav link spy ---------- */
  const sections = $$('main section[id]');
  const navLinks = $$('.nav-link');
  const spy = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          navLinks.forEach((link) => {
            link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
          });
        }
      });
    },
    { threshold: 0.5, rootMargin: '-20% 0px -50% 0px' }
  );
  sections.forEach((sec) => spy.observe(sec));

  /* ---------- 7. Back-to-top button ---------- */
  const backToTop = $('#backToTop');
  const onScrollTop = () => {
    backToTop.classList.toggle('show', window.scrollY > 600);
  };
  window.addEventListener('scroll', onScrollTop, { passive: true });
  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* ---------- 8. Button micro-interaction (ripple-free press) ---------- */
  // CSS already handles hover scale(1.03) + active scale(0.98).
  // Here we add a subtle keyboard-focus ring enhancement for accessibility.
  $$('.btn').forEach((btn) => {
    btn.addEventListener('focus', () => btn.classList.add('is-focused'));
    btn.addEventListener('blur',  () => btn.classList.remove('is-focused'));
  });

  /* ---------- 9. Smooth-scroll fallback for old browsers ---------- */
  // Modern browsers handle scroll-behavior:smooth via CSS,
  // but we still patch hash links in case CSS is overridden.
  $$('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const targetId = link.getAttribute('href');
      if (targetId === '#' || targetId.length < 2) return;
      const target = document.querySelector(targetId);
      if (!target) return;
      e.preventDefault();
      const navH = navbar.offsetHeight;
      const top = target.getBoundingClientRect().top + window.scrollY - navH - 8;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });

  /* ---------- 10. Hero parallax-lite on scroll (subtle) ---------- */
  const heroBg = $('.hero-bg');
  if (heroBg && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    let ticking = false;
    window.addEventListener('scroll', () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const y = window.scrollY;
          if (y < window.innerHeight) {
            heroBg.style.transform = `scale(1.08) translateY(${y * 0.18}px)`;
          }
          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });
  }
})();

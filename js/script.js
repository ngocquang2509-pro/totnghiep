/**
 * ============================================================
 * GRADUATION LANDING PAGE — SCRIPT.JS
 * Author: Nguyễn Ngọc Quang
 * Version: 1.0
 *
 * TABLE OF CONTENTS
 * 1.  Utilities & Config
 * 2.  Loading Screen
 * 3.  Custom Cursor (Desktop only)
 * 4.  Scroll Progress Bar
 * 5.  Navbar Scroll Effect
 * 6.  Mobile Hamburger Menu
 * 7.  Smooth Scrolling
 * 8.  Scroll Reveal (IntersectionObserver)
 * 9.  Active Nav Link on Scroll
 * 10. Hero Image Parallax
 * 11. Counter Animation
 * 12. Image Lightbox
 * 13. Back to Top Button
 * 14. Keyboard Navigation
 * ============================================================
 */

'use strict';

/* ============================================================
   1. UTILITIES & CONFIG
   ============================================================ */

/**
 * Check if the user prefers reduced motion
 */
const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Check if the device is mobile/touch
 */
const isMobile = () => window.innerWidth <= 1024;

/**
 * Throttle function — limits the rate at which a function can fire
 * @param {Function} fn - Function to throttle
 * @param {number} limit - Time in ms
 */
function throttle(fn, limit) {
  let lastCall = 0;
  return function (...args) {
    const now = Date.now();
    if (now - lastCall >= limit) {
      lastCall = now;
      fn.apply(this, args);
    }
  };
}

/**
 * Clamp a value between min and max
 */
const clamp = (val, min, max) => Math.min(Math.max(val, min), max);

/* ============================================================
   2. LOADING SCREEN
   ============================================================ */
(function initLoadingScreen() {
  const loadingScreen = document.getElementById('loadingScreen');
  if (!loadingScreen) return;

  // Prevent scrolling while loading
  document.body.style.overflow = 'hidden';

  /**
   * Hide the loading screen with a slide-up animation,
   * then restore scroll and trigger the rest of the page.
   */
  function hideLoader() {
    loadingScreen.classList.add('slide-up');
    document.body.style.overflow = '';

    // After the slide animation completes, set aria-hidden
    loadingScreen.addEventListener('transitionend', () => {
      loadingScreen.setAttribute('aria-hidden', 'true');
      loadingScreen.style.pointerEvents = 'none';
    }, { once: true });
  }

  // Total loader duration: ~1.8s (text fade in 0.8s + pause + fade out 0.5s + buffer)
  const LOADER_DURATION = prefersReducedMotion() ? 300 : 1800;

  if (document.readyState === 'complete') {
    setTimeout(hideLoader, LOADER_DURATION);
  } else {
    window.addEventListener('load', () => {
      setTimeout(hideLoader, LOADER_DURATION);
    });
  }
})();


/* ============================================================
   3. CUSTOM CURSOR (Desktop only)
   ============================================================ */
(function initCustomCursor() {
  // Only on desktop
  if (isMobile()) return;

  const cursorDot  = document.getElementById('cursorDot');
  const cursorRing = document.getElementById('cursorRing');
  const cursorText = document.getElementById('cursorText');

  if (!cursorDot || !cursorRing) return;

  let mouseX = 0, mouseY = 0;
  let ringX  = 0, ringY  = 0;
  let animId = null;

  // Track actual mouse position
  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  /**
   * Animate the ring with a slight lag (lerp interpolation)
   * to create a smooth trailing effect.
   */
  function animateCursor() {
    // Dot follows instantly
    cursorDot.style.left = mouseX + 'px';
    cursorDot.style.top  = mouseY + 'px';

    // Ring follows with lag (lerp factor 0.1 = smooth, 0.5 = fast)
    const lerpFactor = 0.12;
    ringX += (mouseX - ringX) * lerpFactor;
    ringY += (mouseY - ringY) * lerpFactor;

    cursorRing.style.left = ringX + 'px';
    cursorRing.style.top  = ringY + 'px';

    animId = requestAnimationFrame(animateCursor);
  }

  animateCursor();

  // Expand cursor on interactive elements
  const expandTargets = document.querySelectorAll('a, button, .gallery-item-inner, .project-card');

  expandTargets.forEach((el) => {
    el.addEventListener('mouseenter', () => {
      cursorRing.classList.add('expanded');

      // Set cursor label based on element type
      if (el.classList.contains('gallery-item-inner')) {
        cursorText.textContent = 'VIEW';
      } else if (el.classList.contains('project-card')) {
        cursorText.textContent = 'OPEN';
      } else if (el.tagName === 'A') {
        cursorText.textContent = '';
      } else {
        cursorText.textContent = '';
      }
    });

    el.addEventListener('mouseleave', () => {
      cursorRing.classList.remove('expanded');
      cursorText.textContent = '';
    });
  });

  // Hide cursor when leaving window
  document.addEventListener('mouseleave', () => {
    cursorDot.style.opacity  = '0';
    cursorRing.style.opacity = '0';
  });

  document.addEventListener('mouseenter', () => {
    cursorDot.style.opacity  = '1';
    cursorRing.style.opacity = '1';
  });
})();


/* ============================================================
   4. SCROLL PROGRESS BAR
   ============================================================ */
(function initScrollProgress() {
  const progressBar = document.getElementById('scrollProgress');
  if (!progressBar) return;

  function updateProgress() {
    const scrollTop    = window.scrollY || document.documentElement.scrollTop;
    const docHeight    = document.documentElement.scrollHeight - window.innerHeight;
    const scrollPercent = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    progressBar.style.width = clamp(scrollPercent, 0, 100) + '%';
  }

  window.addEventListener('scroll', throttle(updateProgress, 16), { passive: true });
  updateProgress(); // init
})();


/* ============================================================
   5. NAVBAR SCROLL EFFECT
   ============================================================ */
(function initNavbar() {
  const navbar = document.getElementById('navbar');
  if (!navbar) return;

  const SCROLL_THRESHOLD = 80;

  function updateNavbar() {
    if (window.scrollY > SCROLL_THRESHOLD) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }

  window.addEventListener('scroll', throttle(updateNavbar, 50), { passive: true });
  updateNavbar();
})();


/* ============================================================
   6. MOBILE HAMBURGER MENU
   ============================================================ */
(function initHamburgerMenu() {
  const hamburger        = document.getElementById('hamburger');
  const mobileOverlay    = document.getElementById('mobileMenuOverlay');
  const mobileNavLinks   = document.querySelectorAll('.mobile-nav-link');

  if (!hamburger || !mobileOverlay) return;

  let isOpen = false;

  function openMenu() {
    isOpen = true;
    hamburger.classList.add('open');
    hamburger.setAttribute('aria-expanded', 'true');
    mobileOverlay.classList.add('open');
    mobileOverlay.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden'; // Prevent background scroll
  }

  function closeMenu() {
    isOpen = false;
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    mobileOverlay.classList.remove('open');
    mobileOverlay.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  hamburger.addEventListener('click', () => {
    isOpen ? closeMenu() : openMenu();
  });

  // Close menu when a nav link is clicked
  mobileNavLinks.forEach((link) => {
    link.addEventListener('click', closeMenu);
  });

  // Close on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen) closeMenu();
  });
})();


/* ============================================================
   7. SMOOTH SCROLLING
   ============================================================ */
(function initSmoothScroll() {
  // Intercept all anchor links with href starting with "#"
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const href = anchor.getAttribute('href');
      if (href === '#') return; // Skip if just "#"

      const target = document.querySelector(href);
      if (!target) return;

      e.preventDefault();

      const navbarHeight = document.getElementById('navbar')?.offsetHeight || 80;
      const targetTop    = target.getBoundingClientRect().top + window.scrollY - navbarHeight;

      window.scrollTo({
        top:      targetTop,
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      });
    });
  });
})();


/* ============================================================
   8. SCROLL REVEAL (IntersectionObserver)
   ============================================================ */
(function initScrollReveal() {
  const revealElements = document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right');
  if (!revealElements.length) return;

  // If user prefers reduced motion, show all elements immediately
  if (prefersReducedMotion()) {
    revealElements.forEach((el) => el.classList.add('visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          // Unobserve after reveal to save resources
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold:  0.1,   // Trigger when 10% of element is visible
      rootMargin: '0px 0px -60px 0px', // Offset so elements reveal slightly before reaching viewport bottom
    }
  );

  revealElements.forEach((el) => observer.observe(el));
})();


/* ============================================================
   9. ACTIVE NAV LINK ON SCROLL
   ============================================================ */
(function initActiveNavLink() {
  const navLinks = document.querySelectorAll('.nav-link[data-section]');
  if (!navLinks.length) return;

  // Build a map of section id → nav link
  const sectionMap = {};
  navLinks.forEach((link) => {
    const sectionId = link.getAttribute('data-section');
    const section   = document.getElementById(sectionId);
    if (section) sectionMap[sectionId] = { link, section };
  });

  function updateActiveLink() {
    const scrollMid = window.scrollY + window.innerHeight * 0.4;
    let currentId   = null;

    // Find which section is in the middle of the viewport
    for (const [id, { section }] of Object.entries(sectionMap)) {
      const sectionTop    = section.offsetTop;
      const sectionBottom = sectionTop + section.offsetHeight;

      if (scrollMid >= sectionTop && scrollMid < sectionBottom) {
        currentId = id;
        break;
      }
    }

    // Update active class
    navLinks.forEach((link) => {
      const sectionId = link.getAttribute('data-section');
      if (sectionId === currentId) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });
  }

  window.addEventListener('scroll', throttle(updateActiveLink, 100), { passive: true });
  updateActiveLink();
})();


/* ============================================================
   10. HERO IMAGE PARALLAX
   ============================================================ */
(function initParallax() {
  if (isMobile() || prefersReducedMotion()) return;

  const heroImg = document.getElementById('heroImg');
  if (!heroImg) return;

  const PARALLAX_INTENSITY = 15; // px — how far the image moves

  function handleMouseMove(e) {
    const { innerWidth, innerHeight } = window;
    // Normalize mouse position: -1 to +1
    const normalX = (e.clientX / innerWidth  - 0.5) * 2;
    const normalY = (e.clientY / innerHeight - 0.5) * 2;

    const moveX = normalX * PARALLAX_INTENSITY;
    const moveY = normalY * PARALLAX_INTENSITY;

    heroImg.style.transform = `translate(${moveX}px, ${moveY}px) scale(1.04)`;
  }

  function resetParallax() {
    heroImg.style.transform = 'translate(0, 0) scale(1)';
  }

  const heroSection = document.getElementById('hero');
  if (heroSection) {
    heroSection.addEventListener('mousemove', throttle(handleMouseMove, 16));
    heroSection.addEventListener('mouseleave', resetParallax);
  }
})();


/* ============================================================
   11. COUNTER ANIMATION
   ============================================================ */
(function initCounters() {
  if (prefersReducedMotion()) return;

  const counterElements = document.querySelectorAll('.stat-number[data-count], .achievement-stat-number[data-count]');
  if (!counterElements.length) return;

  /**
   * Animate a number from 0 to target over a given duration.
   * Uses easeOutExpo easing for a premium feel.
   */
  function animateCounter(el) {
    const target   = parseInt(el.getAttribute('data-count'), 10);
    const suffix   = el.getAttribute('data-suffix') || '';
    const duration = 1800; // ms
    const startTime = performance.now();

    function easeOutExpo(t) {
      return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
    }

    function update(currentTime) {
      const elapsed  = currentTime - startTime;
      const progress = clamp(elapsed / duration, 0, 1);
      const eased    = easeOutExpo(progress);
      const current  = Math.round(eased * target);

      // Format: pad with leading zero for single/double digit
      const formatted = target < 100 ? String(current).padStart(2, '0') : current;
      el.textContent  = formatted + suffix;

      if (progress < 1) {
        requestAnimationFrame(update);
      } else {
        // Final value — ensure exact target
        const finalFormatted = target < 100 ? String(target).padStart(2, '0') : target;
        el.textContent = finalFormatted + suffix;
      }
    }

    requestAnimationFrame(update);
  }

  // Use IntersectionObserver to trigger counters when visible
  const counterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          counterObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );

  counterElements.forEach((el) => counterObserver.observe(el));
})();


/* ============================================================
   12. IMAGE LIGHTBOX
   ============================================================ */
(function initLightbox() {
  const lightbox        = document.getElementById('lightbox');
  const lightboxImg     = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxClose   = document.getElementById('lightboxClose');
  const lightboxPrev    = document.getElementById('lightboxPrev');
  const lightboxNext    = document.getElementById('lightboxNext');
  const lightboxBackdrop= document.getElementById('lightboxBackdrop');

  if (!lightbox || !lightboxImg) return;

  // Collect all gallery items
  const galleryItems = document.querySelectorAll('.gallery-item-inner[data-lightbox]');

  // Build image data array from gallery
  const images = [];
  galleryItems.forEach((item) => {
    const img     = item.querySelector('.gallery-img');
    const caption = item.querySelector('.gallery-caption');
    if (img) {
      images.push({
        src:     img.src,
        alt:     img.alt,
        caption: caption ? caption.textContent : '',
      });
    }
  });

  let currentIndex = 0;

  /**
   * Open the lightbox at a specific image index
   */
  function openLightbox(index) {
    currentIndex = clamp(index, 0, images.length - 1);
    updateLightboxImage();
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';

    // Focus the close button for keyboard accessibility
    setTimeout(() => lightboxClose.focus(), 100);
  }

  /**
   * Close the lightbox
   */
  function closeLightbox() {
    lightbox.hidden = true;
    document.body.style.overflow = '';
  }

  /**
   * Navigate to previous image
   */
  function prevImage() {
    currentIndex = (currentIndex - 1 + images.length) % images.length;
    updateLightboxImage();
  }

  /**
   * Navigate to next image
   */
  function nextImage() {
    currentIndex = (currentIndex + 1) % images.length;
    updateLightboxImage();
  }

  /**
   * Update the displayed image in the lightbox with a fade effect
   */
  function updateLightboxImage() {
    const { src, alt, caption } = images[currentIndex];

    // Fade out
    lightboxImg.style.opacity = '0';

    setTimeout(() => {
      lightboxImg.src = src;
      lightboxImg.alt = alt;
      if (lightboxCaption) lightboxCaption.textContent = caption;

      // Fade in after image loads
      lightboxImg.onload = () => {
        lightboxImg.style.opacity = '1';
      };

      // Fallback if already cached
      if (lightboxImg.complete) {
        lightboxImg.style.opacity = '1';
      }
    }, 200);
  }

  // Set up transition on image
  lightboxImg.style.transition = 'opacity 0.3s ease';

  // Attach click handlers to gallery items
  galleryItems.forEach((item) => {
    const index = parseInt(item.getAttribute('data-lightbox'), 10);

    item.addEventListener('click', () => openLightbox(index));

    // Keyboard support: Enter or Space to open
    item.setAttribute('tabindex', '0');
    item.setAttribute('role', 'button');
    item.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLightbox(index);
      }
    });
  });

  // Button event listeners
  lightboxClose.addEventListener('click',   closeLightbox);
  lightboxBackdrop.addEventListener('click', closeLightbox);
  lightboxPrev.addEventListener('click',    prevImage);
  lightboxNext.addEventListener('click',    nextImage);

  // Keyboard navigation
  document.addEventListener('keydown', (e) => {
    if (lightbox.hidden) return;

    switch (e.key) {
      case 'Escape':     closeLightbox(); break;
      case 'ArrowLeft':  prevImage();     break;
      case 'ArrowRight': nextImage();     break;
    }
  });

  // Touch swipe support for mobile
  let touchStartX = 0;
  let touchEndX   = 0;

  lightbox.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });

  lightbox.addEventListener('touchend', (e) => {
    touchEndX = e.changedTouches[0].screenX;
    const diff = touchStartX - touchEndX;

    if (Math.abs(diff) > 50) {
      diff > 0 ? nextImage() : prevImage();
    }
  }, { passive: true });
})();


/* ============================================================
   13. BACK TO TOP BUTTON
   ============================================================ */
(function initBackToTop() {
  const btn = document.getElementById('backToTop');
  if (!btn) return;

  const SHOW_THRESHOLD = 500;

  function updateVisibility() {
    if (window.scrollY > SHOW_THRESHOLD) {
      btn.hidden = false;
    } else {
      btn.hidden = true;
    }
  }

  btn.addEventListener('click', () => {
    window.scrollTo({
      top:      0,
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    });
  });

  window.addEventListener('scroll', throttle(updateVisibility, 100), { passive: true });
  updateVisibility();
})();


/* ============================================================
   14. KEYBOARD NAVIGATION
   ============================================================ */
(function initKeyboardNav() {
  // Add visible focus ring only when using keyboard (not mouse)
  let isUsingKeyboard = false;

  document.addEventListener('mousedown', () => {
    isUsingKeyboard = false;
    document.body.classList.remove('keyboard-nav');
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Tab') {
      isUsingKeyboard = true;
      document.body.classList.add('keyboard-nav');
    }
  });
})();


/* ============================================================
   BONUS: Section entrance animation for "graduation moment" text
   Uses IntersectionObserver for the cinematic text reveal
   ============================================================ */
(function initGraduationTextReveal() {
  if (prefersReducedMotion()) return;

  const momentSection = document.getElementById('graduation-moment');
  if (!momentSection) return;

  const heading = momentSection.querySelector('.graduation-moment-heading');
  const label   = momentSection.querySelector('.graduation-label');
  const sub     = momentSection.querySelector('.graduation-moment-sub');

  if (!heading) return;

  // Initially hide
  [label, heading, sub].forEach((el) => {
    if (el) {
      el.style.opacity   = '0';
      el.style.transform = 'translateY(30px)';
      el.style.transition = 'opacity 1s ease, transform 1s ease';
    }
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setTimeout(() => { if (label)   { label.style.opacity   = '1'; label.style.transform   = 'none'; } }, 200);
          setTimeout(() => { if (heading) { heading.style.opacity = '1'; heading.style.transform = 'none'; } }, 500);
          setTimeout(() => { if (sub)     { sub.style.opacity     = '1'; sub.style.transform     = 'none'; } }, 900);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.3 }
  );

  observer.observe(momentSection);
})();


/* ============================================================
   BONUS: Subtle floating animation for hero decorative elements
   ============================================================ */
(function initFloatingDeco() {
  if (prefersReducedMotion() || isMobile()) return;

  const circle = document.querySelector('.hero-deco--circle');
  if (!circle) return;

  let t = 0;

  function floatAnimation() {
    t += 0.005;
    const y = Math.sin(t) * 6;
    circle.style.transform = `translateY(calc(-50% + ${y}px))`;
    requestAnimationFrame(floatAnimation);
  }

  floatAnimation();
})();


/* ============================================================
   BONUS: Ripple effect on primary buttons
   ============================================================ */
(function initButtonRipple() {
  const buttons = document.querySelectorAll('.btn--primary, .btn--gold');

  buttons.forEach((btn) => {
    btn.addEventListener('click', function (e) {
      const rect   = btn.getBoundingClientRect();
      const x      = e.clientX - rect.left;
      const y      = e.clientY - rect.top;
      const size   = Math.max(rect.width, rect.height) * 2;

      const ripple = document.createElement('span');
      ripple.style.cssText = `
        position: absolute;
        left: ${x - size / 2}px;
        top: ${y - size / 2}px;
        width: ${size}px;
        height: ${size}px;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.15);
        transform: scale(0);
        animation: rippleAnim 0.6s ease-out forwards;
        pointer-events: none;
        z-index: 0;
      `;

      btn.appendChild(ripple);

      setTimeout(() => ripple.remove(), 700);
    });
  });

  // Inject ripple keyframe dynamically
  const style = document.createElement('style');
  style.textContent = `
    @keyframes rippleAnim {
      from { transform: scale(0); opacity: 1; }
      to   { transform: scale(1); opacity: 0; }
    }
  `;
  document.head.appendChild(style);
})();


/* ============================================================
   BONUS: Timeline item hover effect — year color change
   ============================================================ */
(function initTimelineHover() {
  const timelineItems = document.querySelectorAll('.timeline-item');

  timelineItems.forEach((item) => {
    const year = item.querySelector('.timeline-year');
    const dot  = item.querySelector('.timeline-dot');

    item.addEventListener('mouseenter', () => {
      if (year) year.style.color = 'var(--color-gold)';
    });

    item.addEventListener('mouseleave', () => {
      if (year) year.style.color = '';
    });
  });
})();


/* ============================================================
   PERFORMANCE: Lazy load images that are not in viewport
   using native loading="lazy" + IntersectionObserver fallback
   ============================================================ */
(function initLazyImages() {
  // Modern browsers handle loading="lazy" natively.
  // This is a fallback for older browsers.
  if ('loading' in HTMLImageElement.prototype) return;

  const lazyImages = document.querySelectorAll('img[loading="lazy"]');
  if (!lazyImages.length) return;

  const imgObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const img = entry.target;
        img.src   = img.dataset.src || img.src;
        imgObserver.unobserve(img);
      }
    });
  }, { rootMargin: '200px' });

  lazyImages.forEach((img) => imgObserver.observe(img));
})();


/* ============================================================
   14. WISHES & GUESTBOOK FORM HANDLER
   Sends wishes & RSVP to ngocquangqq25092003@gmail.com via FormSubmit AJAX
   ============================================================ */
(function initWishForm() {
  const form        = document.getElementById('wishForm');
  const statusBox   = document.getElementById('wishFormStatus');
  const submitBtn   = document.getElementById('btnSubmitWish');
  const cardsList   = document.getElementById('wishesCardsList');
  const radioLabels = document.querySelectorAll('.attendance-option');

  if (!form || !submitBtn) return;

  const RECIPIENT_EMAIL = 'ngocquangqq25092003@gmail.com';
  const FORMSUBMIT_TOKEN = '49647f5cbce7832f355bc32880e286b7';
  const FORMSUBMIT_URL  = `https://formsubmit.co/ajax/${FORMSUBMIT_TOKEN}`;

  // Interactive radio toggle highlight
  radioLabels.forEach((label) => {
    const radio = label.querySelector('input[type="radio"]');
    if (!radio) return;

    radio.addEventListener('change', () => {
      radioLabels.forEach(l => l.classList.remove('active'));
      if (radio.checked) {
        label.classList.add('active');
      }
    });
  });

  function showStatus(message, isSuccess) {
    if (!statusBox) return;
    statusBox.hidden = false;
    statusBox.className = `form-status ${isSuccess ? 'form-status--success' : 'form-status--error'}`;
    statusBox.innerHTML = message;
    statusBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function getInitials(name) {
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase() || 'QU';
  }

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function addNewWishCard(name, relationship, message, attendance) {
    if (!cardsList) return;

    const initials    = getInitials(name);
    const roleText    = relationship ? escapeHTML(relationship) : 'Người thân yêu';
    const cleanName   = escapeHTML(name);
    const cleanMsg    = escapeHTML(message);
    const isAttending = attendance !== 'Không tham gia';

    const attendanceBadgeHTML = isAttending
      ? `<span class="wish-attendance-tag wish-attendance-tag--yes"><i class="fas fa-check-circle"></i> Sẽ tham dự</span>`
      : `<span class="wish-attendance-tag wish-attendance-tag--no"><i class="far fa-heart"></i> Lời chúc từ xa</span>`;

    const newCard = document.createElement('div');
    newCard.className = 'wish-card wish-card--new';
    newCard.innerHTML = `
      <div class="wish-card-top">
        <div class="wish-author-info">
          <div class="wish-avatar wish-avatar--gold">${initials}</div>
          <div>
            <h4 class="wish-author-name">${cleanName}</h4>
            <span class="wish-author-role">${roleText}</span>
            <div>${attendanceBadgeHTML}</div>
          </div>
        </div>
        <span class="wish-quote-icon"><i class="fas fa-quote-right" aria-hidden="true"></i></span>
      </div>
      <p class="wish-message">"${cleanMsg}"</p>
      <div class="wish-card-footer">
        <span class="wish-date"><i class="far fa-clock" aria-hidden="true"></i> Vừa gửi xong</span>
        <span class="wish-heart"><i class="fas fa-heart" aria-hidden="true"></i> Mới</span>
      </div>
    `;

    // Insert at top of wishes list
    cardsList.insertBefore(newCard, cardsList.firstChild);
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const nameInput    = document.getElementById('wishName');
    const emailInput   = document.getElementById('wishEmail');
    const relationInput= document.getElementById('wishRelation');
    const messageInput = document.getElementById('wishMessage');
    const attendRadio  = document.querySelector('input[name="attendance"]:checked');

    const name         = nameInput ? nameInput.value.trim() : '';
    const email        = emailInput ? emailInput.value.trim() : '';
    const relationship = relationInput ? relationInput.value.trim() : '';
    const message      = messageInput ? messageInput.value.trim() : '';
    const attendance   = attendRadio ? attendRadio.value : 'Có tham gia';

    if (!name || !email || !message) {
      showStatus('⚠️ Vui lòng điền đầy đủ họ tên, email và lời chúc của bạn.', false);
      return;
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      showStatus('⚠️ Địa chỉ email không hợp lệ. Vui lòng kiểm tra lại.', false);
      return;
    }

    // Set loading state
    const originalBtnHTML = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = `
      <span class="btn-text"><i class="fas fa-spinner fa-spin" style="margin-right: 8px;"></i> ĐANG GỬI XÁC NHẬN...</span>
    `;

    try {
      const payload = {
        "Họ và tên người gửi": name,
        "Email liên hệ": email,
        "Mối quan hệ / Danh xưng": relationship || "Bạn bè / Người quen",
        "Xác nhận tham dự Lễ Tốt Nghiệp (25/09/2026 - ĐH Thủy Lợi)": attendance,
        "Lời chúc tốt nghiệp gửi đến Quang": message,
        "_subject": `🎓 [Tốt Nghiệp 2026] ${name} - ${attendance}`,
        "_template": "box",
        "_captcha": "false"
      };

      const response = await fetch(FORMSUBMIT_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        showStatus('🎉 <strong>Cảm ơn bạn rất nhiều!</strong> Lời chúc và xác nhận tham dự (' + attendance + ') của bạn đã được gửi thành công đến email của Quang (<strong>' + RECIPIENT_EMAIL + '</strong>) và được lưu vào sổ lưu bút.', true);
        addNewWishCard(name, relationship, message, attendance);
        form.reset();
        // Reset active radio back to Yes
        radioLabels.forEach(l => l.classList.remove('active'));
        const firstOption = document.getElementById('optionAttendYes');
        if (firstOption) {
          firstOption.classList.add('active');
          const firstRadio = firstOption.querySelector('input[type="radio"]');
          if (firstRadio) firstRadio.checked = true;
        }
      } else {
        throw new Error('FormSubmit response not ok');
      }
    } catch (err) {
      console.warn('Direct send notice / mailto fallback:', err);
      const mailtoSubject = encodeURIComponent(`[Tốt Nghiệp 2026] ${name} - ${attendance}`);
      const mailtoBody = encodeURIComponent(`Chào Quang,\n\nLời chúc: ${message}\n\nXác nhận tham dự: ${attendance}\nThời gian: 25/09/2026\nĐịa điểm: Đại học Thủy Lợi - 175 Tây Sơn, Đống Đa, Hà Nội\n\nTừ: ${name} (${relationship || 'Bạn bè'})\nEmail: ${email}`);
      const mailtoLink = `mailto:${RECIPIENT_EMAIL}?subject=${mailtoSubject}&body=${mailtoBody}`;

      showStatus(`
        🎉 <strong>Đã ghi nhận lời chúc &amp; xác nhận (${attendance}) của bạn vào sổ lưu bút!</strong><br>
        Để gửi trực tiếp qua ứng dụng email của bạn đến Quang, bạn có thể <a href="${mailtoLink}" style="color: var(--color-gold); text-decoration: underline; font-weight: 600;">bấm vào đây để mở Email</a>.
      `, true);

      addNewWishCard(name, relationship, message, attendance);
      form.reset();
      radioLabels.forEach(l => l.classList.remove('active'));
      const firstOption = document.getElementById('optionAttendYes');
      if (firstOption) {
        firstOption.classList.add('active');
        const firstRadio = firstOption.querySelector('input[type="radio"]');
        if (firstRadio) firstRadio.checked = true;
      }
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalBtnHTML;
    }
  });
})();


/* ============================================================
   15. BACKGROUND MUSIC CONTROLLER
   Autoplay handler with instant user gesture unlock & toggle widget
   ============================================================ */
(function initBackgroundMusic() {
  const audio   = document.getElementById('bgMusic');
  const widget  = document.getElementById('musicPlayerWidget');
  const btn     = document.getElementById('musicToggleBtn');
  const status  = document.getElementById('musicStatus');

  if (!audio || !btn || !widget) return;

  // Set pleasant background volume
  audio.volume = 0.5;

  let isManuallyPaused = false;

  function updateUI(isPlaying) {
    if (isPlaying) {
      widget.classList.add('is-playing');
      if (status) status.textContent = 'Đang phát';
      btn.setAttribute('aria-label', 'Tạm dừng nhạc');
    } else {
      widget.classList.remove('is-playing');
      if (status) status.textContent = 'Tạm dừng';
      btn.setAttribute('aria-label', 'Phát nhạc nền');
    }
  }

  // Ensure default UI is in PLAYING mode
  updateUI(true);

  function startAudio() {
    if (isManuallyPaused) return;
    const playPromise = audio.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          updateUI(true);
        })
        .catch(() => {
          // Keep UI in active state while waiting for user gesture
          if (!isManuallyPaused) {
            updateUI(true);
          }
        });
    }
  }

  function pauseAudio() {
    audio.pause();
    updateUI(false);
  }

  // Toggle button click
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (audio.paused) {
      isManuallyPaused = false;
      audio.play().then(() => updateUI(true)).catch(() => {});
    } else {
      isManuallyPaused = true;
      pauseAudio();
    }
  });

  // Attempt initial play on page load
  startAudio();

  // Unlock audio immediately on first interaction (scroll, touch, click, pointer)
  const unlockEvents = ['pointerdown', 'touchstart', 'click', 'scroll', 'keydown', 'wheel'];
  
  function unlockHandler() {
    if (!isManuallyPaused && audio.paused) {
      startAudio();
    }
    unlockEvents.forEach(evt => {
      window.removeEventListener(evt, unlockHandler, { capture: true });
      document.removeEventListener(evt, unlockHandler, { capture: true });
    });
  }

  unlockEvents.forEach(evt => {
    window.addEventListener(evt, unlockHandler, { capture: true, passive: true });
    document.addEventListener(evt, unlockHandler, { capture: true, passive: true });
  });

  // Handle audio state events
  audio.addEventListener('play', () => updateUI(true));
  audio.addEventListener('pause', () => {
    if (isManuallyPaused) {
      updateUI(false);
    }
  });
})();


/* ============================================================
   INIT: Log when page is fully interactive
   ============================================================ */
window.addEventListener('load', () => {
  console.log(
    '%c🎓 GRADUATION 2026 — Nguyễn Ngọc Quang',
    'font-family: serif; font-size: 16px; color: #B08D57; font-weight: bold;'
  );
  console.log(
    '%cA new chapter begins.',
    'font-family: serif; font-size: 12px; color: #6B6258;'
  );
});

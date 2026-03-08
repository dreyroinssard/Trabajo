/* ============================================
   VIDA ADULTA — Main JavaScript
   ============================================ */

(function () {
  'use strict';

  /* ---- Mobile Navigation Toggle ---- */
  function initNavToggle() {
    const toggle = document.querySelector('.nav-toggle');
    const nav = document.querySelector('.main-nav');
    if (!toggle || !nav) return;

    toggle.addEventListener('click', function () {
      const isOpen = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(isOpen));
      toggle.setAttribute('aria-label', isOpen ? 'Cerrar menú' : 'Abrir menú');
    });

    // Close on escape
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) {
        nav.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.focus();
      }
    });

    // Close on click outside
    document.addEventListener('click', function (e) {
      if (!nav.contains(e.target) && !toggle.contains(e.target) && nav.classList.contains('is-open')) {
        nav.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* ---- Accordion ---- */
  function initAccordions() {
    document.querySelectorAll('.accordion__trigger').forEach(function (trigger) {
      trigger.addEventListener('click', function () {
        var panel = document.getElementById(trigger.getAttribute('aria-controls'));
        if (!panel) return;
        var isExpanded = trigger.getAttribute('aria-expanded') === 'true';
        trigger.setAttribute('aria-expanded', String(!isExpanded));
        panel.classList.toggle('is-open', !isExpanded);
      });
    });
  }

  /* ---- Checklist (local storage) ---- */
  function initChecklists() {
    document.querySelectorAll('.checklist__check').forEach(function (check) {
      var key = 'va-check-' + check.dataset.id;
      // Restore state
      if (localStorage.getItem(key) === 'true') {
        check.classList.add('is-checked');
        check.setAttribute('aria-checked', 'true');
      }

      check.addEventListener('click', function () {
        var isChecked = check.classList.toggle('is-checked');
        check.setAttribute('aria-checked', String(isChecked));
        try {
          localStorage.setItem(key, String(isChecked));
        } catch (e) { /* Storage full or unavailable */ }
      });

      check.addEventListener('keydown', function (e) {
        if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault();
          check.click();
        }
      });
    });
  }

  /* ---- Search ---- */
  function initSearch() {
    var searchInput = document.querySelector('.search-box__input');
    var searchResults = document.querySelector('.search-results');
    if (!searchInput) return;

    // Simple client-side search index
    var searchIndex = [];
    document.querySelectorAll('[data-searchable]').forEach(function (el) {
      searchIndex.push({
        title: el.dataset.searchTitle || el.textContent.trim().substring(0, 100),
        text: el.textContent.toLowerCase(),
        href: el.dataset.searchHref || '#',
        type: el.dataset.searchType || 'Página'
      });
    });

    searchInput.addEventListener('input', function () {
      var query = searchInput.value.toLowerCase().trim();
      if (!searchResults) return;
      if (query.length < 2) {
        searchResults.innerHTML = '';
        searchResults.hidden = true;
        return;
      }

      var results = searchIndex.filter(function (item) {
        return item.text.indexOf(query) !== -1;
      }).slice(0, 8);

      if (results.length === 0) {
        searchResults.innerHTML = '<p class="search-results__empty">No se encontraron resultados para «' +
          escapeHTML(searchInput.value) + '».</p>';
      } else {
        searchResults.innerHTML = results.map(function (r) {
          return '<a href="' + escapeHTML(r.href) + '" class="search-results__item">' +
            '<span class="search-results__title">' + escapeHTML(r.title) + '</span>' +
            '<span class="search-results__type">' + escapeHTML(r.type) + '</span></a>';
        }).join('');
      }
      searchResults.hidden = false;
    });
  }

  function escapeHTML(str) {
    var div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  /* ---- Reading Progress ---- */
  function initReadingProgress() {
    var bar = document.querySelector('.reading-progress__bar');
    if (!bar) return;

    window.addEventListener('scroll', function () {
      var docHeight = document.documentElement.scrollHeight - window.innerHeight;
      var scrolled = window.scrollY;
      var percent = docHeight > 0 ? Math.min(100, (scrolled / docHeight) * 100) : 0;
      bar.style.width = percent + '%';
    }, { passive: true });
  }

  /* ---- Estimated Reading Time ---- */
  function initReadingTime() {
    document.querySelectorAll('[data-reading-time]').forEach(function (el) {
      var text = el.textContent || '';
      var words = text.trim().split(/\s+/).length;
      var minutes = Math.max(1, Math.ceil(words / 200));
      var target = document.querySelector('.reading-time-value');
      if (target) {
        target.textContent = minutes + ' min de lectura';
      }
    });
  }

  /* ---- Local Progress Tracking ---- */
  function initProgressTracking() {
    // Mark current lesson as visited
    var lessonId = document.body.dataset.lessonId;
    if (!lessonId) return;

    try {
      var progress = JSON.parse(localStorage.getItem('va-progress') || '{}');
      progress[lessonId] = { visited: true, timestamp: Date.now() };
      localStorage.setItem('va-progress', JSON.stringify(progress));
    } catch (e) { /* Storage unavailable */ }

    // Update visited indicators
    try {
      var progress = JSON.parse(localStorage.getItem('va-progress') || '{}');
      document.querySelectorAll('[data-lesson-ref]').forEach(function (el) {
        var refId = el.dataset.lessonRef;
        if (progress[refId] && progress[refId].visited) {
          el.classList.add('is-visited');
        }
      });
    } catch (e) { /* */ }
  }

  /* ---- Contact Form Validation ---- */
  function initFormValidation() {
    var form = document.querySelector('.contact-form');
    if (!form) return;

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var valid = true;

      form.querySelectorAll('[required]').forEach(function (field) {
        var errorEl = field.parentElement.querySelector('.form-error');
        if (!field.value.trim()) {
          valid = false;
          field.setAttribute('aria-invalid', 'true');
          if (errorEl) errorEl.textContent = 'Este campo es obligatorio.';
        } else if (field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value)) {
          valid = false;
          field.setAttribute('aria-invalid', 'true');
          if (errorEl) errorEl.textContent = 'Introduce una dirección de correo electrónico válida.';
        } else {
          field.removeAttribute('aria-invalid');
          if (errorEl) errorEl.textContent = '';
        }
      });

      if (valid) {
        // In a real deployment, this would submit to a form service
        var successMsg = document.querySelector('.form-success');
        if (successMsg) {
          form.hidden = true;
          successMsg.hidden = false;
        }
      }
    });
  }

  /* ---- Smooth scroll for anchor links ---- */
  function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(function (link) {
      link.addEventListener('click', function (e) {
        var target = document.querySelector(link.getAttribute('href'));
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          target.focus({ preventScroll: true });
        }
      });
    });
  }

  /* ---- Init ---- */
  function init() {
    initNavToggle();
    initAccordions();
    initChecklists();
    initSearch();
    initReadingProgress();
    initReadingTime();
    initProgressTracking();
    initFormValidation();
    initSmoothScroll();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

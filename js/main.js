/**
 * Billmat LLC — main.js
 * Shared behavior for all pages: mobile nav, dark mode, back-to-top,
 * table sorting, and lightweight form handling.
 * No external dependencies.
 */
(function () {
  'use strict';

  // ---------- Dark mode ----------
  var THEME_KEY = 'billmat-theme';
  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    var btn = document.getElementById('theme-toggle');
    if (btn) {
      btn.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
    }
  }

  function initTheme() {
    var saved = localStorage.getItem(THEME_KEY);
    var preferred = saved || (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    applyTheme(preferred);
    var btn = document.getElementById('theme-toggle');
    if (btn) {
      btn.addEventListener('click', function () {
        var current = document.documentElement.getAttribute('data-theme') || 'light';
        var next = current === 'dark' ? 'light' : 'dark';
        applyTheme(next);
        localStorage.setItem(THEME_KEY, next);
      });
    }
  }

  // ---------- Back to top ----------
  function initBackToTop() {
    var btn = document.getElementById('back-to-top');
    if (!btn) return;
    window.addEventListener('scroll', function () {
      if (window.scrollY > 500) {
        btn.classList.add('show');
      } else {
        btn.classList.remove('show');
      }
    });
    btn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // ---------- Sortable tables ----------
  function initSortableTables() {
    var tables = document.querySelectorAll('table[data-sortable]');
    tables.forEach(function (table) {
      var headers = table.querySelectorAll('thead th');
      headers.forEach(function (th, index) {
        th.classList.add('sortable');
        th.setAttribute('tabindex', '0');
        th.setAttribute('role', 'button');
        var sortDir = null;

        // Extract a representative number from a cell for sorting.
        function numericValue(text) {
          var matches = text.match(/-?\d+(\.\d+)?/g);
          if (!matches) return NaN;
          var nums = matches.map(parseFloat);
          var sum = nums.reduce(function (a, b) { return a + b; }, 0);
          return sum / nums.length;
        }

        function sort() {
          var tbody = table.querySelector('tbody');
          var rows = Array.prototype.slice.call(tbody.querySelectorAll('tr'));
          sortDir = sortDir === 'asc' ? 'desc' : 'asc';
          rows.sort(function (a, b) {
            var aText = a.children[index].textContent.trim().toLowerCase();
            var bText = b.children[index].textContent.trim().toLowerCase();
            var aNum = numericValue(aText);
            var bNum = numericValue(bText);
            var cmp;
            if (!isNaN(aNum) && !isNaN(bNum)) {
              cmp = aNum - bNum;
            } else {
              cmp = aText.localeCompare(bText);
            }
            return sortDir === 'asc' ? cmp : -cmp;
          });
          rows.forEach(function (row) { tbody.appendChild(row); });
        }
        th.addEventListener('click', sort);
        th.addEventListener('keypress', function (e) {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); sort(); }
        });
      });
    });
  }

  // ---------- Newsletter / contact forms (no backend — client-side confirmation only) ----------
  function initSimpleForms() {
    var forms = document.querySelectorAll('form[data-noop-form]');
    forms.forEach(function (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var success = form.querySelector('.form-success');
        if (success) {
          success.classList.add('show');
        }
        form.reset();
      });
    });
  }

  // ---------- Decision tree ----------
  function initDecisionTree() {
    var form = document.getElementById('decision-tree-form');
    if (!form) return;
    var resultBox = document.getElementById('decision-result');

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var data = new FormData(form);
      var speed = data.get('speed');
      var automation = data.get('automation');
      var discount = data.get('discount');
      var tech = data.get('tech');

      var body = document.createElement('p');
      var facts = [];
      if (speed === 'urgent') {
        facts.push('Online and automated phone payments post immediately. Mail payments use the postmark date.');
      } else {
        facts.push('Choose from the payment methods shown for your policy and keep the confirmation.');
      }
      if (automation === 'yes') {
        facts.push('Autopay is available through the portal, app, or by phone.');
      }
      if (discount === 'yes') {
        facts.push('Paid-in-full and paperless/autopay discounts may be available; verify eligibility and amount for your policy.');
      }
      if (tech === 'low') {
        facts.push('Automated phone payment is available at 1-800-776-4737, 24/7; live billing support is at (878) 255-0121.');
      }
      var heading = document.createElement('h3');
      heading.textContent = 'Payment information';
      body.textContent = facts.join(' ');
      resultBox.textContent = '';
      resultBox.appendChild(heading);
      resultBox.appendChild(body);
      resultBox.classList.add('show');
      resultBox.setAttribute('tabindex', '-1');
      resultBox.focus();
    });
  }

  // ---------- Init ----------
  document.addEventListener('DOMContentLoaded', function () {
    initTheme();
    initBackToTop();
    initSortableTables();
    initSimpleForms();
    initDecisionTree();

    // Footer year + last-updated auto stamp for elements requesting it
    document.querySelectorAll('[data-current-year]').forEach(function (el) {
      el.textContent = new Date().getFullYear();
    });
  });
})();

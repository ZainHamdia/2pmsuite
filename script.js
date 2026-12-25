/* ==========================================================================
   2PM Suite™ — Leadership & Organizational Performance
   Navigation, Program Pillar Tabs, Pre-fill & Inquiry Delivery
   ========================================================================== */

(function () {
  'use strict';

  const footerYear = document.getElementById('footerYear');
  if (footerYear) {
    footerYear.textContent = String(new Date().getFullYear());
  }

  /* ------------------------------------------------------------------------
     Mobile Navigation Toggle
     ------------------------------------------------------------------------ */
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const siteNav = document.getElementById('siteNav');

  if (mobileMenuBtn && siteNav) {
    mobileMenuBtn.addEventListener('click', () => {
      const isOpen = siteNav.classList.toggle('is-open');
      mobileMenuBtn.setAttribute('aria-expanded', String(isOpen));
    });

    siteNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        siteNav.classList.remove('is-open');
        mobileMenuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ------------------------------------------------------------------------
     Core Programs Pillar Tab Bar (Overview | Align Leaders | Empower Teams | Drive Results)
     ------------------------------------------------------------------------ */
  const pillarTabs = document.querySelectorAll('[data-pillar-tab]');
  const pillarCards = document.querySelectorAll('[data-pillar]');

  function activatePillarTab(target) {
    pillarTabs.forEach((btn) => {
      const isActive = btn.getAttribute('data-pillar-tab') === target;
      btn.classList.toggle('is-active', isActive);
      btn.setAttribute('aria-selected', String(isActive));
    });

    pillarCards.forEach((card) => {
      const pillar = card.getAttribute('data-pillar');
      if (target === 'all') {
        card.classList.remove('is-hidden', 'is-spotlight');
      } else if (pillar === target) {
        card.classList.remove('is-hidden');
        card.classList.add('is-spotlight');
      } else {
        card.classList.add('is-hidden');
        card.classList.remove('is-spotlight');
      }
    });
  }

  pillarTabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      activatePillarTab(btn.getAttribute('data-pillar-tab'));
    });
  });

  // Hero pillar links jump to #programs and focus that pillar
  document.querySelectorAll('[data-pillar-jump]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const target = link.getAttribute('data-pillar-jump');
      activatePillarTab(target);
      const programsEl = document.getElementById('programs');
      if (programsEl) {
        e.preventDefault();
        programsEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  /* ------------------------------------------------------------------------
     Inquiry Topic Pre-fill from Facilitation & Solutions Links
     ------------------------------------------------------------------------ */
  const topicSelect = document.getElementById('contactTopic');

  document.querySelectorAll('[data-prefill]').forEach((el) => {
    el.addEventListener('click', (e) => {
      const value = el.getAttribute('data-prefill');
      if (topicSelect && value) {
        const exists = Array.from(topicSelect.options).some((opt) => opt.value === value);
        if (exists) {
          topicSelect.value = value;
        }
      }
      const target = document.getElementById('inquire');
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  /* ------------------------------------------------------------------------
     Inquiry Form Submission (mailto: delivery to angie@2pmsuite.com)
     ------------------------------------------------------------------------ */
  const INQUIRY_EMAIL = 'angie@2pmsuite.com';
  const inquiryForm = document.getElementById('inquiryForm');
  const feedback = document.getElementById('inquiryFeedback');

  if (inquiryForm && feedback) {
    inquiryForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const name = (document.getElementById('contactName').value || '').trim();
      const email = (document.getElementById('contactEmail').value || '').trim();
      const org = (document.getElementById('contactOrg').value || '').trim();
      const topic = (document.getElementById('contactTopic').value || '').trim() || 'General 2PM Suite Inquiry';
      const message = (document.getElementById('contactMessage').value || '').trim();

      if (!name || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !message) {
        feedback.style.color = '#a33b4a';
        feedback.textContent = 'Please provide your name, a valid email address, and a brief message.';
        return;
      }

      const subject = `2PM Suite Inquiry: ${topic}`;
      const bodyLines = [
        `Name: ${name}`,
        `Email: ${email}`,
        ...(org ? [`Organization / Practice: ${org}`] : []),
        `Area of Interest: ${topic}`,
        '',
        'Message:',
        message
      ];
      const mailtoUrl = `mailto:${INQUIRY_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyLines.join('\r\n'))}`;

      window.location.href = mailtoUrl;

      feedback.style.color = 'var(--teal-700)';
      feedback.textContent = `Opening your email client to send your inquiry to ${INQUIRY_EMAIL}.`;
    });
  }
})();

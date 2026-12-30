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
     Inquiry Form Submission (delivered to angie@2pmsuite.com by FormSubmit)

     FormSubmit only delivers after the inbox owner clicks "Activate" in the
     one-time email it sends on the first submission. Until then every request
     returns success: "false", and the reason is logged to the console below.
     ------------------------------------------------------------------------ */
  const INQUIRY_EMAIL = 'angie@2pmsuite.com';
  const INQUIRY_ENDPOINT = `https://formsubmit.co/ajax/${INQUIRY_EMAIL}`;
  const inquiryForm = document.getElementById('inquiryForm');
  const feedback = document.getElementById('inquiryFeedback');

  if (inquiryForm && feedback) {
    const submitBtn = inquiryForm.querySelector('button[type="submit"]');
    const submitLabel = submitBtn.textContent;
    const fieldValue = (id) => (document.getElementById(id).value || '').trim();

    const showFeedback = (color, text) => {
      feedback.style.color = color;
      feedback.textContent = text;
    };

    inquiryForm.addEventListener('reset', () => showFeedback('', ''));

    inquiryForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (submitBtn.disabled) return;

      const name = fieldValue('contactName');
      const email = fieldValue('contactEmail');
      const org = fieldValue('contactOrg');
      const topic = fieldValue('contactTopic') || 'General 2PM Suite Inquiry';
      const message = fieldValue('contactMessage');

      if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !message) {
        showFeedback('#a33b4a', 'Please provide your name, a valid email address, and a brief message.');
        return;
      }

      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending...';
      showFeedback('var(--ink-muted)', 'Sending your inquiry...');

      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 20000);

      try {
        const response = await fetch(INQUIRY_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            name,
            email,
            organization: org || 'Not specified',
            topic,
            message,
            _subject: `2PM Suite Inquiry: ${topic}`,
            _replyto: email,
            _template: 'table',
            _honey: fieldValue('contactWebsite')
          }),
          signal: controller.signal
        });
        const result = await response.json().catch(() => null);

        if (!response.ok || !result || String(result.success) !== 'true') {
          throw new Error((result && result.message) || `HTTP ${response.status}`);
        }

        inquiryForm.reset();
        showFeedback('var(--teal-700)', `Thank you, ${name}. Your inquiry has been sent.`);
      } catch (err) {
        console.error('Inquiry form delivery failed:', err);
        showFeedback('#a33b4a', 'Your inquiry could not be sent. Please try again, or email ');
        const link = document.createElement('a');
        link.href = `mailto:${INQUIRY_EMAIL}?subject=${encodeURIComponent(`2PM Suite Inquiry: ${topic}`)}&body=${encodeURIComponent(message)}`;
        link.textContent = INQUIRY_EMAIL;
        link.style.textDecoration = 'underline';
        feedback.append(link, '.');
      } finally {
        clearTimeout(timer);
        submitBtn.disabled = false;
        submitBtn.textContent = submitLabel;
      }
    });
  }
})();

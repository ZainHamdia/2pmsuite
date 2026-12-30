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
     Inquiry Form Submission (delivered to angie@2pmsuite.com by Web3Forms)

     The access key is public by design: it only identifies the receiving inbox.
     ------------------------------------------------------------------------ */
  const INQUIRY_EMAIL = 'angie@2pmsuite.com';
  const WEB3FORMS_ACCESS_KEY = 'adb8a2d4-5af2-4564-83a7-71ee94081ed3';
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
        const response = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            access_key: WEB3FORMS_ACCESS_KEY,
            subject: `2PM Suite Inquiry: ${topic}`,
            from_name: '2PM Suite website',
            replyto: email,
            botcheck: Boolean(fieldValue('contactWebsite')),
            name,
            email,
            organization: org || 'Not specified',
            topic,
            message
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

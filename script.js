/* ==========================================================================
   2PM Suite™ — Leadership & Organizational Performance
   Navigation, Program Pillar Tabs, Email Topic Pre-fill & Clipboard Copy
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
     Direct Email Subject Pre-fill from Facilitation & Solutions Links
     ------------------------------------------------------------------------ */
  const DIRECT_EMAIL = 'angie@2pmsuite.com';
  const DEFAULT_SUBJECT = '2PM Suite Inquiry';
  const directEmailLink = document.getElementById('directEmailLink');
  const emailCtaBtn = document.getElementById('emailCtaBtn');
  const topicNote = document.getElementById('contactTopicNote');
  const topicLabel = document.getElementById('contactTopicLabel');
  const clearTopicBtn = document.getElementById('clearTopicBtn');

  function setEmailTopic(topic) {
    const subject = topic ? `2PM Suite Inquiry: ${topic}` : DEFAULT_SUBJECT;
    const mailtoHref = `mailto:${DIRECT_EMAIL}?subject=${encodeURIComponent(subject)}`;

    if (directEmailLink) {
      directEmailLink.setAttribute('href', mailtoHref);
    }
    if (emailCtaBtn) {
      emailCtaBtn.setAttribute('href', mailtoHref);
    }
    if (topicNote && topicLabel) {
      if (topic) {
        topicLabel.textContent = topic;
        topicNote.hidden = false;
      } else {
        topicLabel.textContent = '';
        topicNote.hidden = true;
      }
    }
  }

  document.querySelectorAll('[data-prefill]').forEach((el) => {
    el.addEventListener('click', (e) => {
      const value = el.getAttribute('data-prefill');
      if (value) {
        setEmailTopic(value);
      }
      const target = document.getElementById('inquire');
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  if (clearTopicBtn) {
    clearTopicBtn.addEventListener('click', () => {
      setEmailTopic('');
    });
  }

  /* ------------------------------------------------------------------------
     Copy Email Address to Clipboard
     ------------------------------------------------------------------------ */
  const copyEmailBtn = document.getElementById('copyEmailBtn');
  const copyFeedback = document.getElementById('copyFeedback');
  let copyTimer = null;

  if (copyEmailBtn && copyFeedback) {
    copyEmailBtn.addEventListener('click', async () => {
      const email = copyEmailBtn.getAttribute('data-email') || DIRECT_EMAIL;
      let copied = false;

      if (navigator.clipboard && navigator.clipboard.writeText) {
        try {
          await navigator.clipboard.writeText(email);
          copied = true;
        } catch (err) {
          copied = false;
        }
      }

      if (!copied) {
        const helper = document.createElement('textarea');
        helper.value = email;
        helper.setAttribute('readonly', '');
        helper.style.position = 'fixed';
        helper.style.opacity = '0';
        document.body.appendChild(helper);
        helper.select();
        try {
          copied = document.execCommand('copy');
        } catch (err) {
          copied = false;
        }
        document.body.removeChild(helper);
      }

      if (copyTimer) {
        clearTimeout(copyTimer);
      }

      if (copied) {
        copyFeedback.style.color = 'var(--teal-700)';
        copyFeedback.textContent = `${email} copied to clipboard.`;
        copyEmailBtn.textContent = 'Copied!';
        copyTimer = setTimeout(() => {
          copyEmailBtn.textContent = 'Copy email address';
        }, 2500);
      } else {
        copyFeedback.style.color = 'var(--ink-muted)';
        copyFeedback.textContent = `Email address: ${email}`;
      }
    });
  }
})();

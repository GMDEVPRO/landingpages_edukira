let lang = 'fr'; // Default language

/* ── LANGUAGE SWITCH ── */
function setLang(l, btn) {
  lang = l;
  document.querySelectorAll('.lt').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  document.querySelectorAll('[data-fr], [data-en], [data-pt]').forEach(el => {
    const val = el.getAttribute('data-' + l);
    if (val !== null) el.textContent = val;
  });
  document.querySelectorAll('[data-placeholder-fr], [data-placeholder-en], [data-placeholder-pt]').forEach(el => {
    el.placeholder = el.getAttribute('data-placeholder-' + l);
  });
}

/* ── MOBILE MENU ── */
function initMobileMenu() {
  const burger = document.getElementById('burger');
  const menu   = document.getElementById('mobile-menu');
  if (!burger || !menu) return;

  burger.addEventListener('click', () => {
    const open = menu.classList.toggle('open');
    burger.classList.toggle('open', open);
    document.body.style.overflow = open ? 'hidden' : '';
  });

  // Close on link click
  menu.querySelectorAll('a, button').forEach(el => {
    el.addEventListener('click', () => {
      menu.classList.remove('open');
      burger.classList.remove('open');
      document.body.style.overflow = '';
    });
  });

  // Close on outside click
  document.addEventListener('click', (e) => {
    if (!menu.contains(e.target) && !burger.contains(e.target)) {
      menu.classList.remove('open');
      burger.classList.remove('open');
      document.body.style.overflow = '';
    }
  });
}

/* ── NAV SCROLL EFFECT ── */
function initNavScroll() {
  const navbar = document.getElementById('navbar');
  if (!navbar) return;
  const onScroll = () => navbar.classList.toggle('scrolled', window.scrollY > 20);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

/* ── REVEAL ON SCROLL ── */
function initReveal() {
  const els = document.querySelectorAll('.reveal');
  if (!els.length) return;
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        observer.unobserve(e.target);
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });
  els.forEach(el => observer.observe(el));
}

/* ── SMOOTH SCROLL ── */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const href = a.getAttribute('href');
      if (href === '#') return;
      e.preventDefault();
      const target = document.querySelector(href);
      if (target) {
        const offset = 72;
        const top = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });
}

/* ── CONFIG ── */
const API_BASE_URL = window.EDUKIRA_API_URL || 'http://localhost:8080/api';

/* ── DEMO FORM SUBMIT ── */
function initForm() {
  const form = document.getElementById('demo-form');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const submitBtn = form.querySelector('.submit-btn');
    const originalText = submitBtn.textContent;
    const originalBackground = submitBtn.style.background;

    // Coleta dados + inclui o idioma atual
    const formData = new FormData(form);
    const data = {
      ...Object.fromEntries(formData.entries()),
      language: lang,
    };

    submitBtn.textContent = lang === 'fr' ? 'Envoi en cours...' : lang === 'en' ? 'Sending...' : 'Enviando...';
    submitBtn.style.background = '#F59E0B';
    submitBtn.disabled = true;

    try {
      const response = await fetch(`${API_BASE_URL}/v1/leads`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (response.ok && result.success) {
        submitBtn.textContent = lang === 'fr' ? '✅ Demande envoyée !' : lang === 'en' ? '✅ Request sent!' : '✅ Solicitação enviada!';
        submitBtn.style.background = '#059669';
        form.reset();
      } else {
        const msg = result.message || 'Erreur';
        throw new Error(msg);
      }
    } catch (err) {
      console.error('Erro ao enviar lead:', err);
      submitBtn.textContent = lang === 'fr' ? '❌ Erreur. Réessayez.' : lang === 'en' ? '❌ Error. Try again.' : '❌ Erro. Tente novamente.';
      submitBtn.style.background = '#DC2626';
    } finally {
      setTimeout(() => {
        submitBtn.textContent = originalText;
        submitBtn.style.background = originalBackground;
        submitBtn.disabled = false;
      }, 3500);
    }
  });
}

/* ── PLAN BUTTONS (for pricing section) ── */
function initPlanButtons() {
  document.querySelectorAll('.price-card .btn-primary').forEach(btn => {
    btn.addEventListener('click', () => {
      // For now, this just scrolls to the contact form.
      // In a real scenario, this might pre-fill the form or redirect to a checkout page.
      const target = document.querySelector('#contact');
      if (target) {
        const top = target.getBoundingClientRect().top + window.scrollY - 72;
        window.scrollTo({ top, behavior: 'smooth' });
        // Optionally, pre-fill a hidden field in the form to indicate the chosen plan
        // document.getElementById('chosen-plan').value = btn.textContent;
      }
    });
  });
}

/* ── INIT ── */
document.addEventListener('DOMContentLoaded', () => {
  initMobileMenu();
  initNavScroll();
  initReveal();
  initSmoothScroll();
  initForm();
  initPlanButtons();

  // Set initial language based on browser or default to French
  const browserLang = navigator.language.split('-')[0];
  if (['en', 'pt'].includes(browserLang)) {
    setLang(browserLang, document.querySelector(`.lt[onclick*='${browserLang}']`));
  } else {
    setLang('fr', document.querySelector('.lt.active'));
  }
});
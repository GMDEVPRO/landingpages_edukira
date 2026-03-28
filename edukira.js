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

/* ── DEMO FORM SUBMIT ── */
function initForm() {
  const form = document.getElementById('demo-form');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const submitBtn = form.querySelector('.submit-btn');
    const originalText = submitBtn.textContent;
    const originalBackground = submitBtn.style.background;

    // Coleta os dados do formulário
    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());

    submitBtn.textContent = lang === 'fr' ? 'Envoi en cours...' : lang === 'en' ? 'Sending...' : 'Enviando...';
    submitBtn.style.background = '#F59E0B'; // Gold color for sending state
    submitBtn.disabled = true;

    try {
      // Conecta com o seu Backend (Porta padrão Spring Boot: 8080)
      const response = await fetch('http://localhost:8080/api/v1/leads', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (response.ok) {
        submitBtn.textContent = lang === 'fr' ? '✅ Demande envoyée !' : lang === 'en' ? '✅ Request sent!' : '✅ Solicitação enviada!';
        submitBtn.style.background = '#059669'; // Green for success
        form.reset();
      } else {
        throw new Error('Erreur lors de l\'envoi');
      }
    } catch (err) {
      console.error('Erro ao enviar lead:', err);
      submitBtn.textContent = lang === 'fr' ? '❌ Erreur' : lang === 'en' ? '❌ Error' : '❌ Erro';
      submitBtn.style.background = '#DC2626'; // Red for error
    } finally {
      setTimeout(() => {
        submitBtn.textContent = originalText;
        submitBtn.style.background = originalBackground;
        submitBtn.disabled = false;
      }, 3000); // Reverte o botão após 3 segundos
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
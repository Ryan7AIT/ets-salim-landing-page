(() => {
  // Les images n'apparaissent qu'une fois chargées : tant que le fichier est absent, le libellé reste visible.
  document.querySelectorAll('.ph > img, .logo-slot > img, .hero-media > img').forEach((img) => {
    const show = () => img.parentElement.classList.add('has-img');
    if (img.complete && img.naturalWidth > 0) show();
    else img.addEventListener('load', show, { once: true });
  });

  const menuToggle = document.getElementById('menu-toggle');
  const mobileNav = document.getElementById('mobile-nav');

  const setMenu = (open) => {
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
    mobileNav.classList.toggle('hidden', !open);
  };

  menuToggle.addEventListener('click', () => {
    setMenu(menuToggle.getAttribute('aria-expanded') !== 'true');
  });
  mobileNav.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') setMenu(false);
  });

  document.getElementById('year').textContent = new Date().getFullYear();

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Apparitions au défilement
  document.querySelectorAll('.section .eyebrow, .section-title, .section-title + p').forEach((el) => {
    el.classList.add('reveal');
  });
  document.querySelectorAll('[data-stagger]').forEach((group) => {
    const step = group.dataset.stagger === 'hero' ? 0.1 : 0.07;
    [...group.children].forEach((child, i) => {
      child.classList.add('reveal');
      child.style.setProperty('--d', `${(i * step).toFixed(2)}s`);
    });
  });

  const revealables = document.querySelectorAll('.reveal, .reveal-img');
  if ('IntersectionObserver' in window) {
    // Un élément entièrement masqué par clip-path n'est jamais « visible » : on observe son parent.
    const targets = new Map();
    revealables.forEach((el) => {
      const target = el.classList.contains('reveal-img') ? el.parentElement : el;
      targets.set(target, [...(targets.get(target) || []), el]);
    });
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        targets.get(entry.target).forEach((el) => el.classList.add('is-in'));
        revealObserver.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    targets.forEach((_, target) => revealObserver.observe(target));
  } else {
    revealables.forEach((el) => el.classList.add('is-in'));
  }

  // Compteurs des chiffres clés
  const runCount = (el) => {
    const target = Number(el.dataset.count);
    const suffix = el.dataset.suffix || '';
    const duration = 1400;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = Math.round(target * eased) + suffix;
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  if (!reduceMotion && 'IntersectionObserver' in window) {
    const countObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        runCount(entry.target);
        countObserver.unobserve(entry.target);
      });
    }, { threshold: 0.6 });
    document.querySelectorAll('[data-count]').forEach((el) => countObserver.observe(el));
  }

  // En-tête, barre de progression et barre d'appel mobile
  const header = document.querySelector('.site-header');
  const progress = document.querySelector('.scroll-progress');
  const callbar = document.getElementById('callbar');
  const contact = document.getElementById('contact');
  const heroMedia = document.querySelector('.hero-media');
  let ticking = false;

  const onScroll = () => {
    const y = window.scrollY;
    if (!reduceMotion && y < window.innerHeight * 1.2) {
      heroMedia.style.setProperty('--parallax', `${(y * 0.18).toFixed(1)}px`);
    }
    const max = document.documentElement.scrollHeight - window.innerHeight;
    header.classList.toggle('is-scrolled', y > 8);
    progress.style.setProperty('--progress', max > 0 ? (y / max).toFixed(4) : 0);
    const nearContact = contact.getBoundingClientRect().top < window.innerHeight * 0.6;
    callbar.classList.toggle('is-visible', y > window.innerHeight * 0.6 && !nearContact);
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(onScroll);
      ticking = true;
    }
  }, { passive: true });
  onScroll();

  // Lien actif dans la navigation
  const navLinks = [...document.querySelectorAll('.nav-link')];
  if ('IntersectionObserver' in window) {
    const navObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((link) => {
          link.classList.toggle('is-active', link.getAttribute('href') === `#${entry.target.id}`);
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('main section[id]').forEach((section) => navObserver.observe(section));
  }

  const form = document.getElementById('contact-form');
  const status = document.getElementById('form-status');
  const submitBtn = form.querySelector('button[type="submit"]');
  const fallback = 'Contactez-nous au +213 550 48 33 53 ou à omni.contact.dz@gmail.com.';

  const setStatus = (message, type) => {
    status.textContent = message;
    status.className = `text-sm ${type ? `is-${type}` : ''}`;
  };

  form.querySelectorAll('.field').forEach((field) => {
    field.addEventListener('input', () => field.removeAttribute('aria-invalid'));
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const invalid = [...form.querySelectorAll('[required], [type="email"]')].filter((f) => !f.checkValidity());
    form.querySelectorAll('.field').forEach((f) => f.removeAttribute('aria-invalid'));
    if (invalid.length) {
      invalid.forEach((f) => f.setAttribute('aria-invalid', 'true'));
      invalid[0].focus();
      setStatus('Merci de remplir correctement les champs obligatoires (*).', 'error');
      return;
    }

    if (form.action.includes('VOTRE_ID')) {
      setStatus(`Le formulaire n'est pas encore activé. ${fallback}`, 'error');
      return;
    }

    const label = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.textContent = 'Envoi en cours…';
    setStatus('', null);

    try {
      const res = await fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' },
      });
      if (!res.ok) throw new Error(res.statusText);
      form.reset();
      setStatus('Merci, votre demande a bien été envoyée. Nous vous recontactons rapidement.', 'success');
    } catch {
      setStatus(`L'envoi a échoué. ${fallback}`, 'error');
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = label;
    }
  });
})();

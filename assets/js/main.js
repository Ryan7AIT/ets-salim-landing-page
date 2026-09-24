(() => {
  // Les images n'apparaissent qu'une fois chargées : tant que le fichier est absent, le libellé reste visible.
  document.querySelectorAll('.ph > img, .logo-slot > img').forEach((img) => {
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

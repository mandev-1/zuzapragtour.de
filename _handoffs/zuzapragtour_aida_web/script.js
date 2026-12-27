(() => {
  'use strict';
  const menuBtn = document.querySelector('.menu-toggle');
  const nav = document.getElementById('primary-nav');
  const header = document.querySelector('.site-header');
  const closeMenu = () => { menuBtn.setAttribute('aria-expanded', 'false'); menuBtn.setAttribute('aria-label', 'Menü öffnen'); nav.classList.remove('open'); document.body.classList.remove('menu-open'); };
  menuBtn.addEventListener('click', () => { const open = menuBtn.getAttribute('aria-expanded') !== 'true'; menuBtn.setAttribute('aria-expanded', String(open)); menuBtn.setAttribute('aria-label', open ? 'Menü schließen' : 'Menü öffnen'); nav.classList.toggle('open', open); document.body.classList.toggle('menu-open', open); });
  nav.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
  document.addEventListener('click', e => { if (nav.classList.contains('open') && !header.contains(e.target)) closeMenu(); });
  window.matchMedia('(min-width: 961px)').addEventListener('change', e => { if (e.matches) closeMenu(); });
  const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 18);
  window.addEventListener('scroll', onScroll, {passive:true}); onScroll();
  document.getElementById('year').textContent = new Date().getFullYear();
  const form = document.getElementById('inquiry-form');
  const tourField = document.getElementById('tour');
  document.querySelectorAll('.choose-tour').forEach(btn => btn.addEventListener('click', () => { tourField.value = btn.dataset.tour; document.getElementById('kontakt').scrollIntoView({behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'}); setTimeout(() => tourField.focus({preventScroll:true}), 500); }));
  const params = new URLSearchParams(location.search);
  if (params.has('tour')) { const slug = params.get('tour').toLowerCase(); const match = [...tourField.options].find(x => x.value.toLowerCase() === slug); if (match) tourField.value = match.value; }
  function error(field, msg) { const input = document.getElementById(field); const output = document.getElementById(field + '-error'); output.textContent = msg || ''; input.setAttribute('aria-invalid', String(!!msg)); if (msg) input.setAttribute('aria-describedby', field + '-error'); else input.removeAttribute('aria-describedby'); return !!msg; }
  ['tour','name','email','privacy'].forEach(id => document.getElementById(id).addEventListener('change', () => error(id, '')));
  form.addEventListener('submit', e => {
    e.preventDefault();
    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();
    const tour = tourField.value;
    const privacy = document.getElementById('privacy').checked;
    const invalid = [error('tour', !tour ? 'Bitte wählen Sie eine Tour.' : ''), error('name', !name ? 'Bitte geben Sie Ihren Namen ein.' : ''), error('email', !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? 'Bitte geben Sie eine gültige E-Mail-Adresse ein.' : ''), error('privacy', !privacy ? 'Bitte lesen und bestätigen Sie den Datenschutzhinweis.' : '')].some(Boolean);
    if (invalid) { form.querySelector('[aria-invalid="true"]').focus(); return; }
    const date = document.getElementById('date').value;
    const guests = document.getElementById('guests').value;
    const message = document.getElementById('message').value.trim();
    const subject = 'Unverbindliche Anfrage – ' + tour;
    const body = [`Guten Tag Frau Manová,`, '', `ich interessiere mich für eine private Stadtführung in Prag.`, '', `Gewünschte Tour: ${tour}`, `Wunschtermin: ${date ? new Date(date + 'T12:00:00').toLocaleDateString('de-DE') : 'Noch offen'}`, `Anzahl Personen: ${guests || 'Noch offen'}`, `Name: ${name}`, `E-Mail: ${email}`, '', `Meine Wünsche:`, message || '(keine zusätzlichen Angaben)', '', 'Ich freue mich auf Ihre Rückmeldung.', '', `Freundliche Grüße`, name].join('\n');
    const uri = `mailto:zuzanamanova@email.cz?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    const feedback = document.getElementById('form-feedback');
    feedback.hidden = false;
    feedback.innerHTML = '<strong>Ihre Anfrage ist vorbereitet.</strong> Bitte senden Sie die E-Mail in Ihrem E-Mail-Programm ab. <a href="' + uri.replaceAll('&','&amp;').replaceAll('"','&quot;') + '">E-Mail erneut öffnen ↗</a>';
    window.location.href = uri;
  });
})();

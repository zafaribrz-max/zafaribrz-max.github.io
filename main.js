// Mobile menu
const menuBtn = document.querySelector('.menu-btn');
const nav = document.getElementById('site-nav');
if (menuBtn && nav) {
  menuBtn.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', open);
    menuBtn.textContent = open ? 'Close' : 'Menu';
  });
}

// Dropdown menus
const dds = document.querySelectorAll('.dd');
const closeAll = except => dds.forEach(d => { if (d !== except) { d.classList.remove('open'); d.querySelector('.dd-btn').setAttribute('aria-expanded', 'false'); } });
dds.forEach(dd => {
  const btn = dd.querySelector('.dd-btn');
  btn.addEventListener('click', e => {
    e.stopPropagation();
    const open = !dd.classList.contains('open');
    closeAll(dd);
    dd.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', open);
  });
  dd.querySelectorAll('.dd-menu a').forEach(a => a.addEventListener('click', () => {
    closeAll();
    if (nav && nav.classList.contains('open') && menuBtn) { nav.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); menuBtn.textContent = 'Menu'; }
  }));
});
document.addEventListener('click', e => { if (!e.target.closest('.dd')) closeAll(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeAll(); });

// Highlight the section you're looking at (and the one you clicked) in the dropdown
const page = location.pathname.split('/').pop() || 'index.html';
const subLinks = [...document.querySelectorAll('.dd-menu a')].filter(a => a.getAttribute('href').split('#')[0] === page);
const markCurrent = id => subLinks.forEach(a => a.classList.toggle('is-current', a.dataset.sec === id));
if (subLinks.length && 'IntersectionObserver' in window) {
  const spy = new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) markCurrent(en.target.id === 'leadership' ? 'founder' : en.target.id); });
  }, { rootMargin: '-35% 0px -55% 0px' });
  subLinks.forEach(a => { const s = document.getElementById(a.dataset.sec === 'founder' ? 'leadership' : a.dataset.sec); if (s) spy.observe(s); });
}
if (location.hash) markCurrent(location.hash.slice(1));
window.addEventListener('hashchange', () => markCurrent(location.hash.slice(1)));

// Current year in footer
document.querySelectorAll('.year').forEach(el => { el.textContent = new Date().getFullYear(); });

// Founder pop-up (About page)
const dlg = document.getElementById('founder');
const openBtn = document.getElementById('openFounder');
if (dlg && openBtn) {
  openBtn.addEventListener('click', () => dlg.showModal());
  const openFromHash = () => {
    if (location.hash === '#founder') {
      const sec = document.getElementById('leadership');
      if (sec) sec.scrollIntoView();
      if (!dlg.open) dlg.showModal();
    }
  };
  openFromHash();
  window.addEventListener('hashchange', openFromHash);
  dlg.querySelector('.close').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
}

// Contact form: sends the message straight to the inbox through Web3Forms
const form = document.getElementById('contactForm');
if (form) {
  const note = document.getElementById('formNote');
  const btn = document.getElementById('sendBtn');
  const ACCESS_KEY = '65ed5285-5fdb-4423-a7e2-ac114d2b2775';

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const f = form.elements;
    if (f.botcheck && f.botcheck.checked) return; // spam bot

    let ok = true;
    [f.name, f.email, f.message].forEach(el => {
      const bad = !el.value.trim() || (el.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value));
      el.classList.toggle('err', bad);
      if (bad) ok = false;
    });
    if (!ok) { note.textContent = 'Please fill in your name, a valid email and your project details.'; note.className = 'form-note'; return; }

    btn.disabled = true;
    btn.textContent = 'Sending…';
    note.textContent = '';

    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({
          access_key: ACCESS_KEY,
          subject: `New project inquiry: ${f.service.value} (${f.language.value})`,
          from_name: 'Silkroute AI website',
          name: f.name.value,
          email: f.email.value,
          replyto: f.email.value,
          organization: f.org.value || '-',
          service: f.service.value,
          language: f.language.value,
          message: f.message.value
        })
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.message || 'failed');
      form.reset();
      note.className = 'form-note sent';
      note.textContent = 'Message received. Meaning delivered. Now we just need to reply.';
      btn.textContent = 'Sent ✓';
    } catch (err) {
      note.className = 'form-note';
      note.textContent = 'Something went wrong sending your message. Please email us directly at hello@silkroute-ai.com.';
      btn.disabled = false;
      btn.textContent = 'Send message →';
    }
  });

  // let them send another message after editing
  form.addEventListener('input', () => {
    if (btn.textContent === 'Sent ✓') { btn.disabled = false; btn.textContent = 'Send message →'; }
  });
}

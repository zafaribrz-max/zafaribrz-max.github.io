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

// Current year in footer
document.querySelectorAll('.year').forEach(el => { el.textContent = new Date().getFullYear(); });

// Founder pop-up (About page)
const dlg = document.getElementById('founder');
const openBtn = document.getElementById('openFounder');
if (dlg && openBtn) {
  openBtn.addEventListener('click', () => dlg.showModal());
  dlg.querySelector('.close').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
}

// Contact form: checks the fields, then opens the visitor's email app with the message filled in
const form = document.getElementById('contactForm');
if (form) {
  const note = document.getElementById('formNote');
  form.addEventListener('submit', e => {
    e.preventDefault();
    const f = form.elements;
    const required = [f.name, f.email, f.message];
    let ok = true;
    required.forEach(el => {
      const bad = !el.value.trim() || (el.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value));
      el.classList.toggle('err', bad);
      if (bad) ok = false;
    });
    if (!ok) { note.textContent = 'Please fill in your name, a valid email and your project details.'; return; }

    const subject = `Project inquiry: ${f.service.value} (${f.language.value})`;
    const body =
`Name: ${f.name.value}
Email: ${f.email.value}
Organization: ${f.org.value || '-'}
Service: ${f.service.value}
Language: ${f.language.value}

${f.message.value}`;
    window.location.href = `mailto:hello@silkroute-ai.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    note.textContent = 'Message received. Meaning delivered. Now we just need to reply. (Your email app should open with your message ready to send. If it doesn\'t, email us at hello@silkroute-ai.com.)';
  });
}

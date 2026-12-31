// Gemensamt för alla sidor: meny, årtal, kontaktformulär, öppet just nu, tvättbokning.
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

const year = $('#year');
if (year) year.textContent = new Date().getFullYear();

const toggle = $('#navToggle');
if (toggle) {
  const setMenu = (open) => {
    document.body.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', open);
    toggle.textContent = open ? 'Stäng' : 'Meny';
  };
  toggle.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && document.body.classList.contains('menu-open')) { setMenu(false); toggle.focus(); }
  });
}
// Startsidan: menyn ligger över filmen och får ljus botten när filmen är slut
const topp = $('.topp'), forst = $('.film');
if (topp && forst) {
  const satt = () => topp.classList.toggle('fast', forst.getBoundingClientRect().bottom < topp.offsetHeight + 60);
  addEventListener('scroll', satt, { passive: true }); addEventListener('resize', satt, { passive: true }); satt();
}
const here = location.pathname.replace(/(index)?(\.html)?\/?$/, '') || '/';
$$('.nav-links a').forEach((a) => {
  const h = a.getAttribute('href');
  if (h === here) a.setAttribute('aria-current', 'page');
  else if (here.startsWith(h + '/')) a.setAttribute('aria-current', 'true');
});

// Förvaltaren svarar vardagar 08–16, annars jouren.
const kontorstid = (d) => d.getDay() > 0 && d.getDay() < 6 && d.getHours() >= 8 && d.getHours() < 16;
const nummer = $('.nummer');
if (nummer) {
  const oppet = kontorstid(new Date());
  const vald = $(oppet ? '[data-nr="kontor"]' : '[data-nr="jour"]', nummer);
  vald.classList.add('nu');
  $('.lage', vald).textContent = 'Ring hit just nu';
}

// Tvättbokning (demo: inget sparas)
const bok = $('#tvattschema');
if (bok) {
  const PASS = [['07–11', 7], ['11–15', 11], ['15–19', 15], ['19–22', 19]];
  const dag = new Intl.DateTimeFormat('sv-SE', { weekday: 'short' });
  const datum = new Intl.DateTimeFormat('sv-SE', { day: 'numeric', month: 'short' });
  const lang = new Intl.DateTimeFormat('sv-SE', { weekday: 'long', day: 'numeric', month: 'long' });
  const nu = new Date();
  const dagar = Array.from({ length: 7 }, (_, i) => new Date(nu.getFullYear(), nu.getMonth(), nu.getDate() + i));
  const besked = $('#tvattbesked');
  const hr = $('thead tr', bok);
  dagar.forEach((d) => {
    const th = document.createElement('th');
    th.scope = 'col';
    th.append(dag.format(d), document.createElement('br'), datum.format(d));
    hr.append(th);
  });
  let vald = null;
  PASS.forEach(([namn, start], pi) => {
    const tr = document.createElement('tr');
    const th = document.createElement('th');
    th.scope = 'row'; th.textContent = namn; tr.append(th);
    dagar.forEach((d, di) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'pass';
      const passerat = di === 0 && nu.getHours() >= start;
      const upptaget = (d.getDate() * 7 + pi * 5 + d.getDay()) % 3 === 0;
      b.disabled = passerat || upptaget;
      b.textContent = passerat ? 'Passerat' : upptaget ? 'Upptaget' : 'Ledigt';
      if (!b.disabled) {
        b.setAttribute('aria-pressed', 'false');
        b.setAttribute('aria-label', `Boka ${lang.format(d)}, ${namn}`);
        b.addEventListener('click', () => {
          const samma = vald === b;
          if (vald) { vald.setAttribute('aria-pressed', 'false'); vald.textContent = 'Ledigt'; }
          vald = samma ? null : b;
          if (vald) { b.setAttribute('aria-pressed', 'true'); b.textContent = 'Din tid'; }
          besked.textContent = vald
            ? `Du har valt ${lang.format(d)}, ${namn}. Tryck en gång till för att avboka. Det här är en demo, så tiden sparas inte.`
            : 'Tiden är avbokad. Välj ett ledigt pass för att boka ett nytt.';
        });
      }
      const td = document.createElement('td');
      td.append(b); tr.append(td);
    });
    $('tbody', bok).append(tr);
  });
}

// Kontaktformulär (demo: inget skickas)
const form = $('#contactForm');
if (form) {
  const regler = {
    name: (v) => v.trim().length < 2 && 'Skriv ditt namn.',
    email: (v) => !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) && 'E-postadressen ser inte rätt ut. Exempel: namn@exempel.se',
    subject: (v) => v.trim().length < 2 && 'Skriv vad det gäller.',
    message: (v) => v.trim().length < 10 && 'Skriv lite mer, minst 10 tecken.',
  };
  const kolla = (n) => {
    const input = form.elements[n];
    const msg = regler[n](input.value) || '';
    const field = input.closest('.field');
    field.classList.toggle('invalid', !!msg);
    input.setAttribute('aria-invalid', !!msg);
    $('.err', field).textContent = msg;
    return !msg;
  };
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const fel = Object.keys(regler).filter((n) => !kolla(n));
    $('#formSuccess').hidden = fel.length > 0;
    if (fel.length) form.elements[fel[0]].focus();
    else form.reset();
  });
  Object.keys(regler).forEach((n) => form.elements[n].addEventListener('input', () => {
    if (form.elements[n].closest('.field').classList.contains('invalid')) kolla(n);
  }));
}

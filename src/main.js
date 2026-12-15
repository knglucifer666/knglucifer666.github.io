import './style.css';
import menuData from './menu.json';
import enI18n from './i18n-en.json';

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const isEN = document.documentElement.lang.startsWith('en');
const ui = isEN
  ? enI18n.ui
  : {
      themeLight: 'Activer le thème clair',
      themeDark: 'Activer le mode sombre',
      enlarge: 'Agrandir la photo : ',
      reserveIntro: 'Bonjour Le carré, je souhaite réserver une table.',
      guests: 'Couverts : ',
      date: 'Date : ',
      time: 'Heure : ',
      name: 'Nom : ',
      email: 'E-mail : ',
      sending: 'Envoi en cours…',
      sent: 'Merci ! Votre demande a bien été envoyée. Le restaurant vous répondra rapidement.',
      sentPending:
        'Merci ! Votre demande est enregistrée. Le restaurant la recevra dès que l’adresse de réception sera confirmée.',
      error: 'L’envoi a échoué. Réessayez ou écrivez-nous sur WhatsApp.',
    };

/* --------------------------------------------------------------------------
   THEME — light (default) / dark (original) toggle, stored in localStorage
   -------------------------------------------------------------------------- */
const themeToggle = $('#themeToggle');
const docEl = document.documentElement;

function applyTheme(theme) {
  const dark = theme === 'dark';
  docEl.dataset.theme = dark ? 'dark' : 'light';
  if (themeToggle) {
    themeToggle.textContent = dark ? '☀' : '☾';
    themeToggle.setAttribute('aria-label', dark ? ui.themeLight : ui.themeDark);
    themeToggle.setAttribute('aria-pressed', String(dark));
  }
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', dark ? '#07120f' : '#fffdf7');
}

let savedTheme = 'light';
try {
  savedTheme = localStorage.getItem('lecarre-theme') === 'dark' ? 'dark' : 'light';
} catch {
  /* localStorage indisponible (mode privé) : on reste sur le thème clair */
}
applyTheme(savedTheme);

if (themeToggle)
  themeToggle.addEventListener('click', () => {
    const next = docEl.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    try {
      localStorage.setItem('lecarre-theme', next);
    } catch {
      /* localStorage indisponible : le choix ne sera pas mémorisé */
    }
  });

/* --------------------------------------------------------------------------
   NAV — scrolled state, mobile menu, scroll progress
   -------------------------------------------------------------------------- */
const nav = $('#siteNav');
const progress = $('#scrollProgress');
let docScrollMax = 0;

const measure = () => {
  docScrollMax = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
};
measure();
window.addEventListener('resize', measure, { passive: true });
window.addEventListener('load', measure);

const onScroll = () => {
  nav.classList.toggle('is-scrolled', window.scrollY > 40);
  progress.style.width = (docScrollMax > 0 ? Math.min(100, (window.scrollY / docScrollMax) * 100) : 0) + '%';
};
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

const menuToggle = $('#menuToggle');
menuToggle.addEventListener('click', () => {
  const open = document.documentElement.classList.toggle('nav-open');
  document.documentElement.style.overflowY = open ? 'hidden' : '';
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
});
$$('.nav-links a').forEach((a) =>
  a.addEventListener('click', () => {
    document.documentElement.classList.remove('nav-open');
    document.documentElement.style.overflowY = '';
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Ouvrir le menu');
  }),
);

/* --------------------------------------------------------------------------
   MENU — tabs + panel (9 categories)
   -------------------------------------------------------------------------- */
const tabsEl = $('#menuTabs');
const panelEl = $('#menuPanel');
if (tabsEl && panelEl) {
  const categories = Object.keys(menuData);

  function renderMenu(cat, animate) {
    panelEl.innerHTML =
      '<ul class="menu-grid">' +
      menuData[cat]
        .map(
          (it, i) =>
            '<li class="menu-item" style="--i:' +
            i +
            '"><div><h3>' +
            esc(it.name) +
            '</h3><p>' +
            esc(isEN ? it.desc_en || it.desc_fr : it.desc_fr) +
            '</p></div><span class="price">' +
            esc(it.price) +
            '</span></li>',
        )
        .join('') +
      '</ul>';
    if (animate && !reduce) {
      panelEl.classList.remove('menu-anim');
      void panelEl.offsetWidth;
      panelEl.classList.add('menu-anim');
    }
  }

  categories.forEach((cat, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'menu-tab';
    b.id = 'mtab-' + i;
    b.setAttribute('role', 'tab');
    b.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
    b.setAttribute('aria-controls', 'menuPanel');
    b.textContent = isEN ? enI18n.menuCats[cat] || cat : cat;
    b.addEventListener('click', () => selectTab(i));
    tabsEl.appendChild(b);
  });

  function selectTab(i) {
    $$('.menu-tab').forEach((t, idx) => t.setAttribute('aria-selected', String(idx === i)));
    panelEl.setAttribute('aria-labelledby', 'mtab-' + i);
    renderMenu(categories[i], true);
  }
  renderMenu(categories[0], false);
  panelEl.setAttribute('aria-labelledby', 'mtab-0');
}

/* --------------------------------------------------------------------------
   GALLERY — grid + native dialog lightbox
   -------------------------------------------------------------------------- */
const gallery = [
  { src: '11.webp', alt: 'Déjeuner face à l’océan', cat: 'plats' },
  { src: '2.webp', alt: 'Assiette de fruits frais du brunch', cat: 'plats' },
  { src: 'scraped-1.webp', alt: 'Thiof grillé et riz parfumé', cat: 'plats' },
  { src: 'scraped-3.webp', alt: 'Poisson grillé et riz, façon Le carré', cat: 'plats' },
  { src: 'scraped-8.webp', alt: 'Assiette du Carré : poisson, riz, sauce', cat: 'plats' },
  { src: 'ext-dp-2.webp', alt: 'Assiettes à partager', cat: 'plats' },
  { src: 'ext-wl.webp', alt: 'Poisson grillé et salade', cat: 'plats' },
  { src: '1.webp', alt: 'Terrasse face à l’océan', cat: 'ambiance' },
  { src: '4.webp', alt: 'Vue sur l’océan depuis la terrasse', cat: 'ambiance' },
  { src: '9.webp', alt: 'Salle intérieure du restaurant', cat: 'ambiance' },
  { src: '10.webp', alt: 'Terrasse couverte', cat: 'ambiance' },
  { src: 'scraped-2.webp', alt: 'Chicha au lounge', cat: 'ambiance' },
  { src: 'scraped-6.webp', alt: 'Coin salon', cat: 'ambiance' },
  { src: 'scraped-7.webp', alt: 'Salon terrasse', cat: 'ambiance' },
  { src: 'ext-dp-0.webp', alt: 'Salon intérieur', cat: 'ambiance' },
  { src: 'ext-dp-3.webp', alt: 'Terrasse en bord de mer', cat: 'ambiance' },
  { src: 'ext-sg-dakar.webp', alt: 'Coin salon terrasse', cat: 'ambiance' },
  { src: 'ext-sg-terrasse.webp', alt: 'La terrasse sur la Corniche', cat: 'ambiance' },
  { src: 'scraped-4.webp', alt: 'Lounge de nuit', cat: 'evenements' },
  { src: 'scraped-5.webp', alt: 'Salle de réception', cat: 'evenements' },
  { src: 'ev-last-dance.webp', alt: 'Affiche The Last Dance — 4 septembre 2026', cat: 'evenements' },
];

const grid = $('#galleryGrid');
if (grid) {
  const galleryButtons = [];
  gallery.forEach((item, i) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'gallery-item';
    btn.dataset.cat = item.cat;
    const alt = isEN ? enI18n.galleryAlt[item.src] || item.alt : item.alt;
    btn.setAttribute('aria-label', ui.enlarge + alt);
    btn.innerHTML =
      '<img src="/img/' +
      item.src +
      '" alt="' +
      esc(alt) +
      '" loading="lazy" decoding="async" /><span class="gallery-cap" aria-hidden="true">' +
      esc(alt) +
      '</span>';
    btn.addEventListener('click', () => openLB(i));
    grid.appendChild(btn);
    galleryButtons.push(btn);
  });

  const filterBtns = $$('#galleryFilters .gallery-filter');
  filterBtns.forEach((btn) =>
    btn.addEventListener('click', () => {
      const cat = btn.dataset.cat;
      filterBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      galleryButtons.forEach((g) => {
        g.hidden = cat !== 'all' && g.dataset.cat !== cat;
      });
    }),
  );

  const lb = $('#lightbox');
  const lbImg = $('#lbImg');
  let lbIndex = 0;

  function setLB() {
    lbImg.src = '/img/' + gallery[lbIndex].src;
    lbImg.alt = isEN ? enI18n.galleryAlt[gallery[lbIndex].src] || gallery[lbIndex].alt : gallery[lbIndex].alt;
  }
  function openLB(i) {
    lbIndex = i;
    setLB();
    lb.showModal();
    document.body.style.overflow = 'hidden';
  }
  $('#lbClose').addEventListener('click', () => lb.close());
  $('#lbPrev').addEventListener('click', () => {
    lbIndex = (lbIndex - 1 + gallery.length) % gallery.length;
    setLB();
  });
  $('#lbNext').addEventListener('click', () => {
    lbIndex = (lbIndex + 1) % gallery.length;
    setLB();
  });
  lb.addEventListener('close', () => {
    document.body.style.overflow = '';
  });
  lb.addEventListener('click', (e) => {
    if (e.target === lb) lb.close();
  });
  window.addEventListener('keydown', (e) => {
    if (!lb.open) return;
    if (e.key === 'ArrowRight') $('#lbNext').click();
    if (e.key === 'ArrowLeft') $('#lbPrev').click();
  });
}

/* --------------------------------------------------------------------------
   RESERVATION — compose a WhatsApp message
   -------------------------------------------------------------------------- */
const rDate = $('#rDate');
const rTime = $('#rTime');
const rGuests = $('#rGuests');
const rName = $('#rName');
const rEmail = $('#rEmail');
const rSend = $('#reserveSend');
const rForm = $('#reserveForm');
const rStatus = $('#reserveStatus');

if (rForm) {
  function updateReservation() {
    const parts = [ui.reserveIntro];
    if (rGuests.value) parts.push(ui.guests + rGuests.value + '.');
    if (rDate.value) parts.push(ui.date + rDate.value + '.');
    if (rTime.value) parts.push(ui.time + rTime.value + '.');
    if (rName.value.trim()) parts.push(ui.name + rName.value.trim() + '.');
    if (rEmail && rEmail.value.trim()) parts.push(ui.email + rEmail.value.trim() + '.');
    rSend.href = 'https://wa.me/221338233326?text=' + encodeURIComponent(parts.join(' '));
  }
  [rDate, rTime, rGuests, rName, rEmail].forEach((el) => el && el.addEventListener('input', updateReservation));
  rForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    updateReservation();
    if (rStatus) {
      rStatus.textContent = ui.sending;
      rStatus.dataset.state = 'sending';
    }
    try {
      const res = await fetch(rForm.action, {
        method: 'POST',
        body: new FormData(rForm),
        headers: { Accept: 'application/json' },
      });
      const result = await res.json();
      if (result.ok) {
        if (rStatus) {
          rStatus.textContent = result.pending === 'confirmation' ? ui.sentPending : ui.sent;
          rStatus.dataset.state = 'success';
        }
        rForm.reset();
        updateReservation();
      } else {
        if (rStatus) {
          rStatus.textContent = result.error?.message || ui.error;
          rStatus.dataset.state = 'error';
        }
      }
    } catch {
      if (rStatus) {
        rStatus.textContent = ui.error;
        rStatus.dataset.state = 'error';
      }
    }
  });
  updateReservation();
}

/* --------------------------------------------------------------------------
   THREE.JS — embers over the hero (lazy, after first interaction)
   -------------------------------------------------------------------------- */
let embersStarted = false;
const startEmbers = () => {
  if (embersStarted) return;
  embersStarted = true;
  import('./embers.js').then((m) => m.initEmbers($('#embers'))).catch(() => {});
};
if ($('#embers')) {
  ['pointermove', 'scroll', 'touchstart', 'keydown'].forEach((ev) =>
    window.addEventListener(ev, startEmbers, { once: true, passive: true }),
  );
  setTimeout(startEmbers, 6000);
}

/* --------------------------------------------------------------------------
   VIDEOS — click-to-load YouTube facade
   -------------------------------------------------------------------------- */
$$('.video-card').forEach((card) => {
  card.addEventListener('click', () => {
    if (card.classList.contains('is-playing')) return;
    const frame = document.createElement('iframe');
    frame.src = 'https://www.youtube-nocookie.com/embed/' + card.dataset.video + '?autoplay=1&rel=0';
    frame.title = card.dataset.title || 'Vidéo Le carré';
    frame.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
    frame.allowFullscreen = true;
    frame.loading = 'lazy';
    card.innerHTML = '';
    card.appendChild(frame);
    card.classList.add('is-playing');
  });
});

/* --------------------------------------------------------------------------
   SCROLL REVEALS — IntersectionObserver + CSS (replaces GSAP ScrollTrigger)
   -------------------------------------------------------------------------- */
const revealEls = $$('.reveal, .section-head, .menu-tabs, .menu-panel, .private-band, .gallery-item');
if (!reduce && 'IntersectionObserver' in window) {
  revealEls.forEach((el) => el.classList.add('pre-reveal'));
  const revealIO = new IntersectionObserver(
    (entries, obs) => {
      for (const en of entries) {
        if (en.isIntersecting) {
          en.target.classList.add('is-in');
          obs.unobserve(en.target);
        }
      }
    },
    { rootMargin: '0px 0px -10% 0px' },
  );
  revealEls.forEach((el) => revealIO.observe(el));
}

/* --------------------------------------------------------------------------
   MOTION — lightweight pointer tilt + scroll parallax (no libraries)
   -------------------------------------------------------------------------- */
if (!reduce) {
  const arch = $('#heroArch');
  const hero = $('#accueil');
  const heroContent = $('.hero-content');
  const aboutA = $('.about-img-a');
  const aboutB = $('.about-img-b');
  const histoire = $('#histoire');
  const finePointer = window.matchMedia('(pointer: fine)').matches;

  let heroH = hero ? hero.offsetHeight : window.innerHeight;
  let tx = 0,
    ty = 0; // pointer target (-0.5 … 0.5)
  let px = 0,
    py = 0; // eased pointer
  let pointerRaf = 0;

  const applyHero = () => {
    if (!arch) return;
    const p = Math.min(1, Math.max(0, window.scrollY / (heroH || window.innerHeight)));
    arch.style.transform =
      'translate(' +
      (px * 18).toFixed(2) +
      'px,' +
      (py * 9).toFixed(2) +
      'px) translateY(' +
      (p * 5).toFixed(2) +
      '%) rotateY(' +
      (px * 8).toFixed(2) +
      'deg) rotateX(' +
      (-py * 5).toFixed(2) +
      'deg) scale(' +
      (1 + 0.14 * p).toFixed(4) +
      ')';
    if (heroContent) {
      heroContent.style.transform = 'translate3d(0,' + (-70 * p).toFixed(1) + 'px,0)';
      heroContent.style.opacity = String(1 - 0.75 * p);
    }
  };

  const applyAbout = () => {
    if (!histoire) return;
    const r = histoire.getBoundingClientRect();
    const q = Math.min(1, Math.max(0, (window.innerHeight - r.top) / (window.innerHeight + r.height)));
    if (aboutA) aboutA.style.transform = 'translateY(' + (-8 * q).toFixed(2) + '%)';
    if (aboutB) aboutB.style.transform = 'translateY(' + (-18 * q).toFixed(2) + '%)';
  };

  let scrollRaf = 0;
  const tickScroll = () => {
    scrollRaf = 0;
    applyHero();
    applyAbout();
  };
  window.addEventListener(
    'scroll',
    () => {
      if (!scrollRaf) scrollRaf = requestAnimationFrame(tickScroll);
    },
    { passive: true },
  );
  window.addEventListener(
    'resize',
    () => {
      heroH = hero ? hero.offsetHeight : window.innerHeight;
      tickScroll();
    },
    { passive: true },
  );

  if (finePointer) {
    window.addEventListener(
      'pointermove',
      (e) => {
        tx = e.clientX / window.innerWidth - 0.5;
        ty = e.clientY / window.innerHeight - 0.5;
        if (!pointerRaf) pointerRaf = requestAnimationFrame(stepPointer);
      },
      { passive: true },
    );
  }
  function stepPointer() {
    pointerRaf = 0;
    px += (tx - px) * 0.12;
    py += (ty - py) * 0.12;
    applyHero();
    if (Math.abs(tx - px) > 0.0005 || Math.abs(ty - py) > 0.0005) pointerRaf = requestAnimationFrame(stepPointer);
  }

  applyHero();
  applyAbout();

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      measure();
      tickScroll();
    });
  }
}

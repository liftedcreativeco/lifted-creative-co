const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

function showError(input, message) {
  const wrap = input.closest('.field') || input.parentElement;
  let error = wrap.querySelector('.error');
  if (!error) {
    error = document.createElement('div');
    error.className = 'error';
    wrap.appendChild(error);
  }
  error.textContent = message;
  error.style.display = 'block';
  input.setAttribute('aria-invalid', 'true');
}

function clearError(input) {
  const wrap = input.closest('.field') || input.parentElement;
  const error = wrap.querySelector('.error');
  if (error) error.style.display = 'none';
  input.removeAttribute('aria-invalid');
}

function validEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

function validateForm(form) {
  let valid = true;
  const name = form.querySelector('[name="name"]');
  const email = form.querySelector('[name="email"]');
  const phone = form.querySelector('[name="phone"]');
  if (name) {
    clearError(name);
    if (!name.value.trim()) { showError(name, 'Please enter your name.'); valid = false; }
  }
  if (email) {
    clearError(email);
    if (!validEmail(email.value)) { showError(email, 'Please enter a valid email address.'); valid = false; }
  }
  if (phone) {
    clearError(phone);
    if (!phone.value.trim()) { showError(phone, 'Please enter your phone number.'); valid = false; }
  }
  const serviceBoxes = form.querySelectorAll('input[name="services"]');
  if (serviceBoxes.length) {
    const first = serviceBoxes[0];
    clearError(first);
    if (![...serviceBoxes].some(box => box.checked)) {
      showError(first, 'Please select a service or choose Not Sure Yet.');
      valid = false;
    }
  }
  return valid;
}

function handlePreviewForm(form) {
  form.addEventListener('submit', event => {
    event.preventDefault();
    const message = form.querySelector('.form-message');
    if (!validateForm(form)) {
      if (message) {
        message.className = 'form-message failure';
        message.textContent = "Your inquiry couldn't be sent. Please try again or reach out to me directly by email or text.";
      }
      return;
    }
    if (message) {
      message.className = 'form-message failure';
      message.textContent = 'Preview note: the form backend still needs to be connected and tested before launch. Please use the email or text options on this page for now.';
    }
  });
}

document.querySelectorAll('form[data-inquiry-form]').forEach(handlePreviewForm);

function initReviewCarousel() {
  const carousel = document.querySelector('[data-review-carousel]');
  if (!carousel) return;
  const viewport = carousel.querySelector('[data-review-viewport]');
  const track = carousel.querySelector('[data-review-track]');
  const cards = [...carousel.querySelectorAll('.review-card')];
  const dotsWrap = carousel.querySelector('[data-review-dots]');
  const prev = carousel.querySelector('[data-review-prev]');
  const next = carousel.querySelector('[data-review-next]');
  let index = 0;
  let startX = null;

  const dots = cards.map((_, i) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'review-dot';
    dot.setAttribute('aria-label', `Show review ${i + 1}`);
    dot.addEventListener('click', () => goTo(i));
    dotsWrap.appendChild(dot);
    return dot;
  });

  function setHeight() {
    if (cards[index]) viewport.style.height = `${cards[index].offsetHeight}px`;
  }

  function goTo(nextIndex) {
    index = (nextIndex + cards.length) % cards.length;
    track.style.transform = `translateX(-${index * 100}%)`;
    dots.forEach((dot, i) => dot.classList.toggle('active', i === index));
    requestAnimationFrame(setHeight);
  }

  window.addEventListener('resize', setHeight);

  prev.addEventListener('click', () => goTo(index - 1));
  next.addEventListener('click', () => goTo(index + 1));
  viewport.addEventListener('pointerdown', event => { startX = event.clientX; });
  viewport.addEventListener('pointerup', event => {
    if (event.target.closest('button')) { startX = null; return; }
    if (startX === null) return;
    const delta = event.clientX - startX;
    startX = null;
    if (Math.abs(delta) > 45) goTo(index + (delta < 0 ? 1 : -1));
  });
  viewport.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight') goTo(index + 1);
    if (event.key === 'ArrowLeft') goTo(index - 1);
  });
  viewport.tabIndex = 0;
  goTo(0);
}

initReviewCarousel();

const services = {
  root: { name: 'ROOT', price: 1550, type: 'recurring', flower: 'Dahlia', photo: 'assets/flowers/dahlia.png', petal: '#F7F4EA', petal2: '#E7EFE0', center: '#C7A86A', management: true, flowers: 2, x: 50, y: 34 },
  blossom: { name: 'BLOSSOM', price: 2300, type: 'recurring', flower: 'Lily', photo: 'assets/flowers/lily.png', petal: '#E9B7C8', petal2: '#F4D7DF', center: '#B76E79', management: true, flowers: 3, x: 50, y: 30 },
  bloom: { name: 'BLOOM', price: 3800, type: 'recurring', flower: 'China aster', photo: 'assets/flowers/china-aster.png', petal: '#D98CA6', petal2: '#EFB7C7', center: '#A64D6B', management: true, flowers: 5, x: 50, y: 28 },
  content: { name: 'Content Capture & Creation', price: 1350, type: 'oneTime', flower: 'Dahlia + Lily', photo: 'assets/flowers/dahlia.png', bouquetCount: 2, petal: '#C9A7D8', petal2: '#E4D2EE', center: '#8E6BA8', x: 34, y: 42 },
  meta: { name: 'Meta Ads Management', price: 950, type: 'recurring', flower: 'Snapdragon', photo: 'assets/flowers/snapdragon.png', petal: '#B85C70', petal2: '#D98A99', center: '#7E3547', x: 66, y: 40, proposed: true },
  organic: { name: 'Organic Content Amplification', price: 300, type: 'recurring', flower: 'Amaranthus', photo: 'assets/flowers/babys-breath.png', petal: '#E4A15A', petal2: '#F2C48B', center: '#A8662A', x: 42, y: 55, proposed: true },
  dm: { name: 'Custom DM Automation', price: 485, type: 'oneTime', flower: 'Scabiosa', photo: 'assets/flowers/babys-breath.png', petal: '#A98BD4', petal2: '#CDBBEA', center: '#6F55A3', x: 61, y: 56 },
  highlights: { name: 'Custom Highlights Funnel', price: 350, type: 'oneTime', flower: 'Feverfew', photo: 'assets/flowers/babys-breath.png', petal: '#E8A0B4', petal2: '#F6CBD6', center: '#B76E79', x: 28, y: 62 },
  linkbio: { name: 'Link-in-Bio Optimization', price: 150, type: 'oneTime', flower: 'Frosted grass', photo: 'assets/flowers/eucalyptus.png', petal: '#F4E7A1', petal2: '#FFF6C9', center: '#C7A86A', x: 74, y: 62 }
};

function petalRing(count, rx, ry, fill, stroke, opacity = 1) {
  return Array.from({ length: count }, (_, i) => `<ellipse cx="40" cy="24" rx="${rx}" ry="${ry}" fill="${fill}" fill-opacity="${opacity}" stroke="${stroke}" stroke-width="1.6" transform="rotate(${(360 / count) * i} 40 34)"/>`).join('');
}

function bloomSvg(service) {
  const layered = (outer, inner) => `${petalRing(outer, 10, 19, service.petal, service.center, .96)}${petalRing(inner, 7, 13, service.petal2, service.center, .96)}<circle cx="40" cy="34" r="7" fill="${service.center}"/><circle cx="37" cy="31" r="2" fill="#FFF7D6" opacity=".8"/><circle cx="43" cy="36" r="1.6" fill="#FFF7D6" opacity=".65"/>`;
  if (service.flower === 'Tulip') {
    return `<path d="M40 8 C46 16 52 13 56 6 C59 24 54 40 40 48 C26 40 21 24 24 6 C28 13 34 16 40 8Z" fill="${service.petal}" stroke="${service.center}" stroke-width="2" stroke-linejoin="round"/><path d="M40 12 C36 24 36 34 40 44 M30 12 C34 22 36 32 38 41 M50 12 C46 22 44 32 42 41" fill="none" stroke="${service.petal2}" stroke-width="2" stroke-linecap="round"/><path d="M31 18 C36 14 44 14 49 18" fill="none" stroke="#FFF7D6" stroke-width="2" opacity=".7" stroke-linecap="round"/>`;
  }
  if (service.flower === 'Rose') {
    return `<circle cx="40" cy="30" r="21" fill="${service.petal}" stroke="${service.center}" stroke-width="2"/><circle cx="40" cy="30" r="14" fill="${service.petal2}" stroke="${service.center}" stroke-width="1.6"/><path d="M29 31 C33 23 45 23 47 31 C49 39 40 43 35 38 C31 34 35 29 40 30" fill="none" stroke="${service.center}" stroke-width="2" stroke-linecap="round"/><path d="M25 24 C31 18 49 18 55 24" fill="none" stroke="#FFF7D6" stroke-width="2" opacity=".55" stroke-linecap="round"/>`;
  }
  if (service.flower === 'Ranunculus' || service.flower === 'Peony' || service.flower === 'Camellia') return layered(10, 7);
  if (service.flower === 'Orchid') {
    return `<path d="M40 8 C48 18 48 30 40 42 C32 30 32 18 40 8Z" fill="${service.petal}" stroke="${service.center}" stroke-width="2"/><path d="M16 24 C28 24 36 30 40 42 C28 44 19 38 16 24Z M64 24 C52 24 44 30 40 42 C52 44 61 38 64 24Z" fill="${service.petal2}" stroke="${service.center}" stroke-width="2"/><circle cx="40" cy="38" r="5" fill="${service.center}"/><circle cx="38" cy="36" r="1.5" fill="#FFF7D6"/>`;
  }
  if (service.flower === 'Daisy') return `${petalRing(14, 5, 19, service.petal2, service.center, 1)}<circle cx="40" cy="34" r="8" fill="${service.center}"/><circle cx="37" cy="31" r="2" fill="#FFF7D6" opacity=".8"/>`;
  if (service.flower === 'Cosmos') return layered(8, 5);
  return layered(6, 4);
}

function fillerSvg(x, y, scale = 1) {
  const dots = [[0,-8],[-8,-2],[8,-3],[-4,4],[5,5],[0,9],[-11,7],[11,8]].map(([dx,dy]) => `<circle cx="${dx}" cy="${dy}" r="2.4" fill="#FFFFFF" stroke="#D8D2C4" stroke-width=".6"/>`).join('');
  return `<g transform="translate(${x} ${y}) scale(${scale})"><path d="M0 18 C-4 8 -8 2 -12 -4 M0 18 C0 8 0 0 0 -10 M0 18 C4 8 8 2 12 -4" fill="none" stroke="#8A9A82" stroke-width="1.4" stroke-linecap="round"/>${dots}</g>`;
}

function foliageSvg(x, y, rotate = 0, scale = 1) {
  const leaves = [[-8,-16],[7,-10],[-9,2],[8,8],[-6,18]].map(([dx,dy], i) => `<ellipse cx="${dx}" cy="${dy}" rx="8" ry="11" fill="${i % 2 ? '#B9C8AE' : '#DCE5D2'}" stroke="#7A8B6F" stroke-width="1.3" transform="rotate(${i % 2 ? 24 : -24} ${dx} ${dy})"/>`).join('');
  return `<g transform="translate(${x} ${y}) rotate(${rotate}) scale(${scale})"><path d="M0 34 C-2 14 -2 -8 0 -28" fill="none" stroke="#7A8B6F" stroke-width="2" stroke-linecap="round"/>${leaves}</g>`;
}

function flowerSvg(service, size = 54) {
  const art = service.id === 'content' ? `<path d="M18 70 L62 24" stroke="#8A6D4F" stroke-width="4" stroke-linecap="round"/><circle cx="32" cy="56" r="10" fill="#E98AA5" stroke="#A64D6B"/><circle cx="46" cy="42" r="9" fill="#F7D6A8" stroke="#C7A86A"/><circle cx="58" cy="30" r="8" fill="#B85C70" stroke="#7E3547"/>`
    : service.id === 'meta' ? `<path d="M40 14 C52 30 58 42 58 54 C58 68 50 76 40 76 C30 76 22 68 22 54 C22 42 28 30 40 14Z" fill="#B85C70" stroke="#7E3547" stroke-width="2"/><path d="M30 58 C36 50 44 50 50 58" fill="none" stroke="#FFF3D6" stroke-width="3" stroke-linecap="round"/>`
    : service.id === 'organic' ? `<circle cx="30" cy="62" r="8" fill="#FFFFFF" stroke="#B9C8AE" stroke-width="2"/><circle cx="48" cy="48" r="11" fill="#FFFFFF" stroke="#B9C8AE" stroke-width="2"/><circle cx="36" cy="30" r="6" fill="#FFFFFF" stroke="#B9C8AE" stroke-width="2"/><circle cx="56" cy="70" r="5" fill="#FFFFFF" stroke="#B9C8AE" stroke-width="2"/>`
    : service.id === 'dm' ? `<path d="M56 12 L34 80" stroke="#7A8B6F" stroke-width="9" stroke-linecap="round"/><path d="M56 12 L34 80" stroke="#FFFFFF" stroke-width="3" stroke-dasharray="8 8" stroke-linecap="round"/>`
    : service.id === 'highlights' ? `<path d="M22 24 L58 24 L52 82 Q40 88 28 82 Z" fill="#FFFFFF" stroke="#7A8B6F" stroke-width="2.4"/><path d="M25 42 L55 42 L53 58 L27 58Z" fill="#F3B7C6"/><path d="M27 58 L53 58 L52 80 Q40 85 28 80Z" fill="#E98AA5"/>`
    : `<rect x="20" y="30" width="40" height="34" rx="8" fill="#FFFFFF" stroke="#C9BFA9" stroke-width="2"/><circle cx="40" cy="47" r="7" fill="#536B55"/><path d="M28 74 L52 74" stroke="#B9C8AE" stroke-width="4" stroke-linecap="round"/>`;
  return `<svg viewBox="0 0 80 96" width="${size}" height="${Math.round(size * 1.2)}" aria-hidden="true" focusable="false">${art}</svg>`;
}

function illustratedBloom(service, kind = service.flower) {
  if (kind === 'Lily') return `<g><path d="M40 8 C46 22 46 34 40 46 C34 34 34 22 40 8Z" fill="#FFFFFF" stroke="#C9BFA9" stroke-width="2"/><path d="M14 22 C26 24 35 31 40 44 C28 44 19 36 14 22Z M66 22 C54 24 45 31 40 44 C52 44 61 36 66 22Z" fill="#FBF7EF" stroke="#C9BFA9" stroke-width="2"/><path d="M24 42 C31 36 36 31 40 24 M56 42 C49 36 44 31 40 24" fill="none" stroke="#D8D2C4" stroke-width="1.6"/><path d="M40 42 C39 34 38 29 35 24 M40 42 C41 34 43 29 46 25" fill="none" stroke="#C7A86A" stroke-width="1.6"/><circle cx="34" cy="23" r="2" fill="#C7A86A"/><circle cx="47" cy="24" r="2" fill="#C7A86A"/></g>`;
  if (kind === 'China aster') return `${petalRing(16, 4.5, 20, '#F3C6D3', '#B76E79', .95)}${petalRing(10, 4, 13, '#FBE7EE', '#B76E79', .95)}<circle cx="40" cy="34" r="6" fill="#C7A86A"/>`;
  if (kind === 'Dahlia') return `${petalRing(12, 7, 17, '#D98CA6', '#8A5A64', .96)}${petalRing(8, 5, 11, '#F0B7C8', '#8A5A64', .96)}<circle cx="40" cy="34" r="5" fill="#8A5A64"/>`;
  if (kind === 'Rose') return `<circle cx="40" cy="32" r="17" fill="#B85C70" stroke="#7E3547" stroke-width="2"/><circle cx="40" cy="32" r="10" fill="#D98A99" stroke="#7E3547" stroke-width="1.5"/><path d="M32 32 C36 26 45 26 46 32 C47 38 40 41 36 37" fill="none" stroke="#7E3547" stroke-width="1.8" stroke-linecap="round"/>`;
  if (kind === 'Snapdragon') return `<path d="M40 54 C40 38 40 22 40 8" fill="none" stroke="#7A8B6F" stroke-width="2.4"/><circle cx="34" cy="18" r="7" fill="#F4E7A1" stroke="#C7A86A"/><circle cx="47" cy="27" r="7" fill="#FFF6C9" stroke="#C7A86A"/><circle cx="34" cy="37" r="7" fill="#F4E7A1" stroke="#C7A86A"/><circle cx="47" cy="46" r="6" fill="#FFF6C9" stroke="#C7A86A"/>`;
  if (kind === 'Amaranthus' || kind === 'Scabiosa' || kind === 'Feverfew' || kind === 'Frosted grass') return fillerSvg(40, 34, 1.15);
  return bloomSvg(service);
}

function bouquetSvg(items) {
  const ids = new Set(items.map(service => service.id));
  const pkg = items.find(service => service.management)?.id;
  const cfg = {
    root: { x: 104, w: 72, top: 82, level: 136, liquid: '#F7E7A1', ice: 3, label: 'small' },
    blossom: { x: 96, w: 88, top: 68, level: 110, liquid: '#F3B7C6', ice: 5, label: 'medium' },
    bloom: { x: 88, w: 104, top: 56, level: 82, liquid: '#E98AA5', ice: 7, label: 'large' },
    none: { x: 100, w: 80, top: 74, level: 120, liquid: '#F7E7A1', ice: 4, label: 'base' }
  }[pkg || 'none'];
  const bottom = 208;
  const cupPath = `M${cfg.x} ${cfg.top} L${cfg.x + cfg.w} ${cfg.top} L${cfg.x + cfg.w - 10} ${bottom} Q140 ${bottom + 10} ${cfg.x + 10} ${bottom} Z`;
  const icePts = [[122,150],[146,142],[164,156],[132,170],[156,176],[118,184],[168,188]].slice(0, cfg.ice);
  const ice = items.length ? icePts.map(([x,y], i) => `<rect x="${x}" y="${y}" width="16" height="16" rx="4" fill="#FFFFFF" fill-opacity=".78" stroke="#D8E4EA" transform="rotate(${i % 2 ? 14 : -12} ${x + 8} ${y + 8})"/>`).join('') : '';
  const bubbles = ids.has('organic') ? [[122,128],[148,114],[168,134],[134,94],[160,102],[142,150]].map(([x,y], i) => `<circle cx="${x}" cy="${y}" r="${5 + (i % 3)}" fill="#FFFFFF" fill-opacity=".9" stroke="#FFFFFF" stroke-width="1.4"/>`).join('') : '';
  const layers = ids.has('highlights') ? `<rect x="${cfg.x}" y="${cfg.level + 16}" width="${cfg.w}" height="20" fill="#FFFFFF" fill-opacity=".48"/><rect x="${cfg.x}" y="${cfg.level + 44}" width="${cfg.w}" height="18" fill="#B85C70" fill-opacity=".38"/>` : '';
  const swirl = ids.has('meta') ? `<path d="M112 ${cfg.level + 24} C130 ${cfg.level + 6} 150 ${cfg.level + 40} 168 ${cfg.level + 20}" fill="none" stroke="#A64D6B" stroke-width="8" stroke-linecap="round" opacity=".88"/><path d="M118 ${cfg.level + 44} C134 ${cfg.level + 30} 148 ${cfg.level + 54} 164 ${cfg.level + 40}" fill="none" stroke="#B85C70" stroke-width="6" stroke-linecap="round" opacity=".75"/>` : '';
  const skewer = (ids.has('content') || pkg === 'bloom') ? `<path d="M104 92 L178 42" stroke="#8A6D4F" stroke-width="3" stroke-linecap="round"/><circle cx="126" cy="78" r="9" fill="#E98AA5" stroke="#A64D6B"/><circle cx="146" cy="66" r="8" fill="#F7D6A8" stroke="#C7A86A"/><circle cx="164" cy="54" r="7" fill="#B85C70" stroke="#7E3547"/>` : '';
  const lemon = `<g transform="translate(${cfg.x + 4} ${cfg.top + 2})"><circle r="15" fill="#FFF3A6" stroke="#C7A86A" stroke-width="2"/><path d="M0 0 L0-13 M0 0 L11 7 M0 0 L-11 7" stroke="#C7A86A" stroke-width="1.6"/></g>`;
  const mint = (pkg === 'blossom' || pkg === 'bloom') ? `<path d="M176 ${cfg.top + 8} C188 ${cfg.top - 8} 202 ${cfg.top - 4} 204 ${cfg.top + 8} C192 ${cfg.top + 14} 182 ${cfg.top + 14} 176 ${cfg.top + 8}Z" fill="#B9C8AE" stroke="#7A8B6F" stroke-width="1.6"/>` : '';
  const straw = items.length ? `<path d="M174 30 L152 132" stroke="#7A8B6F" stroke-width="8" stroke-linecap="round"/><path d="M174 30 L152 132" stroke="#FFFFFF" stroke-width="2" stroke-dasharray="${ids.has('dm') ? '7 7' : '0'}" stroke-linecap="round"/>` : '';
  const label = ids.has('link') ? `<g><rect x="112" y="154" width="56" height="34" rx="8" fill="#FFFFFF" stroke="#7A8B6F" stroke-width="2"/><circle cx="140" cy="171" r="7" fill="#536B55"/></g>` : '';
  const empty = items.length ? '' : `<text x="140" y="104" text-anchor="middle" font-family="Playfair Display, Georgia, serif" font-size="17" fill="#617064">Your drink will build here</text>`;
  return `<svg viewBox="0 0 280 230" role="img" aria-label="Your selected social media drink estimate" focusable="false"><defs><clipPath id="cupClip"><path d="${cupPath}"/></clipPath></defs>${straw}<path d="${cupPath}" fill="#FFFFFF" fill-opacity=".55" stroke="#B9C8AE" stroke-width="2.5" stroke-linejoin="round"/>${items.length ? `<g clip-path="url(#cupClip)"><rect x="${cfg.x}" y="${cfg.level}" width="${cfg.w}" height="${bottom - cfg.level + 12}" fill="${cfg.liquid}"/>${layers}${swirl}${ice}${bubbles}</g>` : ''}<path d="M${cfg.x} ${cfg.top} L${cfg.x + cfg.w} ${cfg.top}" stroke="#7A8B6F" stroke-width="3" stroke-linecap="round"/>${items.length ? lemon : ''}${mint}${skewer}${label}${empty}</svg>`;
}

function packageIconSvg(service) {
  const cfg = service.id === 'root' ? { level: 54, liquid: '#F7E7A1' } : service.id === 'blossom' ? { level: 42, liquid: '#F3B7C6' } : { level: 30, liquid: '#E98AA5' };
  return `<svg viewBox="0 0 80 96" width="58" height="70" aria-hidden="true" focusable="false"><path d="M54 8 L44 44" stroke="#7A8B6F" stroke-width="5" stroke-linecap="round"/><path d="M22 26 L58 26 L52 86 Q40 92 28 86 Z" fill="#FFFFFF" fill-opacity=".6" stroke="#7A8B6F" stroke-width="2.4" stroke-linejoin="round"/><path d="M25 ${cfg.level} L55 ${cfg.level} L52 84 Q40 89 28 84 Z" fill="${cfg.liquid}"/><rect x="32" y="${cfg.level + 10}" width="10" height="10" rx="3" fill="#FFFFFF" fill-opacity=".8"/><rect x="44" y="${cfg.level + 18}" width="9" height="9" rx="3" fill="#FFFFFF" fill-opacity=".8"/></svg>`;
}

function initServiceIcons() {
  document.querySelectorAll('[data-service-card]').forEach(card => {
    const service = services[card.getAttribute('data-service-card')];
    if (!service || card.querySelector('.service-flower')) return;
    const icon = document.createElement('div');
    icon.className = 'service-flower';
    icon.setAttribute('aria-hidden', 'true');
    icon.innerHTML = service.management ? packageIconSvg(service) : flowerSvg(service);
    card.prepend(icon);
  });
}

const selected = new Set();
const customQuotes = new Set();

function formatStarting(value) {
  return value > 0 ? `Starting at ${money.format(value)}` : money.format(0);
}

function updateBouquet() {
  const visual = document.querySelector('[data-bouquet-visual]');
  const list = document.querySelector('[data-summary-list]');
  const recurringEl = document.querySelector('[data-recurring]');
  const oneTimeEl = document.querySelector('[data-one-time]');
  const initialEl = document.querySelector('[data-initial]');
  const commitmentEl = document.querySelector('[data-commitment]');
  const flag = document.querySelector('[data-overlap-flag]');
  const panel = document.querySelector('.bouquet-panel');
  const hiddenSummary = document.querySelector('[name="bouquet_summary"]');
  if (!list) return;

  list.innerHTML = '';

  let recurring = 0;
  let oneTime = 0;
  let management = null;
  const bouquetItems = [];

  selected.forEach(id => {
    const service = services[id];
    if (!service) return;
    if (service.type === 'recurring') recurring += service.price;
    if (service.type === 'oneTime') oneTime += service.price;
    if (service.management) {
      management = service;
      for (let i = 0; i < (service.flowers || 1); i += 1) bouquetItems.push(service);
    } else {
      for (let i = 0; i < (service.bouquetCount || 1); i += 1) bouquetItems.push(service);
    }

    const row = document.createElement('div');
    row.className = 'summary-row';
    row.innerHTML = `<span>${service.name}${service.proposed ? ' *' : ''}</span><strong>${money.format(service.price)}${service.type === 'recurring' ? ' / 4 weeks' : ''}</strong>`;
    list.appendChild(row);
  });

  customQuotes.forEach(name => {
    const row = document.createElement('div');
    row.className = 'summary-row';
    row.innerHTML = `<span>${name}</span><strong>Custom quote</strong>`;
    list.appendChild(row);
  });

  if (visual) visual.innerHTML = bouquetSvg(bouquetItems);

  if (!selected.size && !customQuotes.size) {
    list.innerHTML = '<p class="note">Select a service to begin building your estimate.</p>';
  }
  if (panel) panel.classList.toggle('is-empty', !selected.size && !customQuotes.size);

  const initial = recurring + oneTime;
  if (recurringEl) recurringEl.textContent = money.format(recurring);
  if (oneTimeEl) oneTimeEl.textContent = money.format(oneTime);
  if (initialEl) initialEl.textContent = `${formatStarting(initial)}${customQuotes.size ? ' + custom quote' : ''}`;
  if (commitmentEl) commitmentEl.textContent = management ? `${management.name}: ${money.format(management.price * 3)} over three months` : 'No management package selected';
  if (flag) flag.classList.toggle('show', selected.has('meta') && selected.has('organic'));

  document.querySelectorAll('[data-service-card]').forEach(card => {
    const id = card.getAttribute('data-service-card');
    const isSelected = selected.has(id);
    card.classList.toggle('selected', isSelected);
    const button = card.querySelector('[data-toggle-service]');
    if (button) {
      button.textContent = isSelected ? 'Remove from My Estimate' : 'Add to My Estimate';
      button.setAttribute('aria-pressed', String(isSelected));
    }
  });

  if (hiddenSummary) {
    const lines = [...selected].map(id => {
      const s = services[id];
      return `${s.name}: ${money.format(s.price)} ${s.type === 'recurring' ? 'per 4 weeks' : 'one-time'}${s.proposed ? ' (proposed pricing pending final approval)' : ''}`;
    });
    customQuotes.forEach(name => lines.push(`${name}: custom quote requested`));
    lines.push(`Estimated recurring / 4 weeks: ${money.format(recurring)}`);
    lines.push(`Estimated one-time: ${money.format(oneTime)}`);
    lines.push(`Estimated initial (first 4 weeks + one-time selections): ${formatStarting(initial)}${customQuotes.size ? ' + custom quote' : ''}`);
    lines.push('Advertising spend and third-party software costs are excluded. Totals are preliminary estimates, not binding quotes.');
    hiddenSummary.value = lines.join('\n');
  }
}

document.querySelectorAll('[data-toggle-service]').forEach(button => {
  button.addEventListener('click', () => {
    const id = button.getAttribute('data-toggle-service');
    const service = services[id];
    if (!service) return;
    if (service.management) {
      ['root', 'blossom', 'bloom'].forEach(other => { if (other !== id) selected.delete(other); });
    }
    const wasSelected = selected.has(id);
    if (wasSelected) selected.delete(id); else selected.add(id);
    
    updateBouquet();
  });
});

document.querySelectorAll('[data-custom-quote]').forEach(box => {
  box.addEventListener('change', () => {
    if (box.checked) { customQuotes.add(box.value); } else { customQuotes.delete(box.value); }
    updateBouquet();
  });
});



initServiceIcons();
updateBouquet();


const revealTargets = document.querySelectorAll('.section, .card, .service-card, .bouquet-panel, form');
revealTargets.forEach(el => el.classList.add('reveal'));
const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
revealTargets.forEach(el => revealObserver.observe(el));

function initWorkCarousel() {
  const carousel = document.querySelector('[data-work-carousel]');
  if (!carousel) return;
  const cards = [...carousel.querySelectorAll('.card')];
  const dotsWrap = document.querySelector('[data-work-dots]');
  const prev = document.querySelector('[data-work-prev]');
  const next = document.querySelector('[data-work-next]');
  let index = 0;
  const dots = cards.map((_, i) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'review-dot';
    dot.setAttribute('aria-label', `Show selected work ${i + 1}`);
    dot.addEventListener('click', () => goTo(i));
    dotsWrap.appendChild(dot);
    return dot;
  });
  function goTo(nextIndex) {
    index = (nextIndex + cards.length) % cards.length;
    cards.forEach((card, i) => card.classList.toggle('active', i === index));
    dots.forEach((dot, i) => dot.classList.toggle('active', i === index));
  }
  prev.addEventListener('click', () => goTo(index - 1));
  next.addEventListener('click', () => goTo(index + 1));
  goTo(0);
}
initWorkCarousel();

// Modern UX polish: reveal, header state, work swipe/counter
(function initModernUx() {
  const header = document.querySelector('.site-header');
  const onScroll = () => header && header.classList.toggle('scrolled', window.scrollY > 24);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  const revealEls = document.querySelectorAll('.section .inner, .philosophy-grid, .hero h1, .hero-logo, .button-row, .cta-band');
  revealEls.forEach(el => el.classList.add('reveal'));
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: .12 });
    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('visible'));
  }

  const work = document.querySelector('[data-work-carousel]');
  const controls = document.querySelector('.work-controls');
  if (work && controls) {
    const cards = [...work.querySelectorAll('.card')];
    const counter = document.createElement('span');
    counter.className = 'work-counter';
    counter.setAttribute('aria-live', 'polite');
    controls.appendChild(counter);
    const update = () => {
      const i = cards.findIndex(card => card.classList.contains('active'));
      counter.textContent = `${i + 1} / ${cards.length}`;
    };
    new MutationObserver(update).observe(work, { attributes: true, subtree: true, attributeFilter: ['class'] });
    update();
    let startX = null;
    work.addEventListener('pointerdown', e => { startX = e.clientX; });
    work.addEventListener('pointerup', e => {
      if (startX === null) return;
      const delta = e.clientX - startX;
      startX = null;
      if (Math.abs(delta) > 45) document.querySelector(delta < 0 ? '[data-work-next]' : '[data-work-prev]')?.click();
    });
  }
})();

// Mobile package carousel: ROOT → BLOSSOM → BLOOM
(function initPackageCarousel() {
  const carousel = document.querySelector('[data-package-carousel]');
  if (!carousel) return;
  const track = carousel.querySelector('[data-package-track]');
  const cards = [...carousel.querySelectorAll('.package-card')];
  const prev = carousel.querySelector('[data-package-prev]');
  const next = carousel.querySelector('[data-package-next]');
  const dotsWrap = carousel.querySelector('[data-package-dots]');
  const mq = window.matchMedia('(max-width: 900px)');
  let index = 0;
  const dots = cards.map((card, i) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'package-dot';
    dot.setAttribute('aria-label', `Show ${card.querySelector('h3')?.textContent || 'package'} package`);
    dot.addEventListener('click', () => goTo(i));
    dotsWrap.appendChild(dot);
    return dot;
  });
  function goTo(nextIndex) {
    index = (nextIndex + cards.length) % cards.length;
    if (mq.matches) track.style.transform = `translateX(-${index * 100}%)`;
    dots.forEach((dot, i) => dot.classList.toggle('active', i === index));
  }
  function syncMode() {
    if (!mq.matches) track.style.transform = '';
    else goTo(index);
  }
  prev.addEventListener('click', () => goTo(index - 1));
  next.addEventListener('click', () => goTo(index + 1));
  let startX = null;
  carousel.addEventListener('pointerdown', e => { startX = e.clientX; });
  carousel.addEventListener('pointerup', e => {
    if (!mq.matches || startX === null) return;
    const delta = e.clientX - startX;
    startX = null;
    if (Math.abs(delta) > 45) goTo(index + (delta < 0 ? 1 : -1));
  });
  mq.addEventListener ? mq.addEventListener('change', syncMode) : mq.addListener(syncMode);
  syncMode();
})();

(function(){
  const root=document.querySelector('[data-hero-slideshow]'); if(!root) return;
  const slides=[...root.querySelectorAll('[data-hero-slide]')]; const dots=[...root.querySelectorAll('[data-hero-dot]')]; let i=0, direction=1, timer;
  const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function show(n){ i=Math.max(0,Math.min(slides.length-1,n)); slides.forEach((s,k)=>{s.classList.toggle('is-active',k===i); s.setAttribute('aria-hidden',k===i?'false':'true');}); dots.forEach((d,k)=>d.classList.toggle('is-active',k===i)); }
  function advance(){ let next=i+direction; if(next>=slides.length){direction=-1; next=i+direction;} if(next<0){direction=1; next=i+direction;} show(next); }
  function play(){ if(reduce) return; clearInterval(timer); timer=setInterval(advance,8000); }
  dots.forEach((d,k)=>d.addEventListener('click',()=>{show(k); play();}));
  root.addEventListener('mouseenter',()=>clearInterval(timer)); root.addEventListener('mouseleave',play); root.addEventListener('focusin',()=>clearInterval(timer)); root.addEventListener('focusout',play);
  show(0); play();
})();

const estimateModal = document.querySelector('[data-estimate-modal]');
const viewEstimateButton = document.querySelector('[data-view-estimate]');
function populateEstimateModal() {
  const modalSummary = document.querySelector('[data-modal-summary]');
  const modalTotals = document.querySelector('[data-modal-totals]');
  const list = document.querySelector('[data-summary-list]');
  const recurringEl = document.querySelector('[data-recurring]');
  const oneTimeEl = document.querySelector('[data-one-time]');
  const initialEl = document.querySelector('[data-initial]');
  if (modalSummary && list) modalSummary.innerHTML = list.innerHTML;
  if (modalTotals) modalTotals.innerHTML = `<div class="summary-row"><span>Estimated recurring / 4 weeks</span><strong>${recurringEl ? recurringEl.textContent : '$0'}</strong></div><div class="summary-row"><span>Estimated one-time</span><strong>${oneTimeEl ? oneTimeEl.textContent : '$0'}</strong></div><div class="summary-row"><span>Estimated initial</span><strong>${initialEl ? initialEl.textContent : '$0'}</strong></div>`;
}
if (viewEstimateButton && estimateModal) {
  viewEstimateButton.addEventListener('click', () => { populateEstimateModal(); if (typeof estimateModal.showModal === 'function') estimateModal.showModal(); else estimateModal.setAttribute('open',''); });
}
document.querySelectorAll('[data-close-estimate]').forEach(button => button.addEventListener('click', () => estimateModal && estimateModal.close()));
document.querySelectorAll('[data-continue-estimate]').forEach(button => button.addEventListener('click', () => { if (estimateModal) estimateModal.close(); const form = document.querySelector('#bouquet-form'); if (form) form.scrollIntoView({behavior:'smooth', block:'start'}); }));

// Mobile nav dropdowns: first tap opens, second tap follows the top link.
document.addEventListener('click', (event) => {
  const topLink = event.target.closest('.has-menu > a');
  const menu = event.target.closest('.has-menu');
  if (!window.matchMedia('(max-width: 760px)').matches) return;
  if (topLink && menu && !menu.classList.contains('open')) {
    event.preventDefault();
    document.querySelectorAll('.has-menu.open').forEach((item) => item.classList.remove('open'));
    menu.classList.add('open');
    return;
  }
  if (!menu) document.querySelectorAll('.has-menu.open').forEach((item) => item.classList.remove('open'));
});

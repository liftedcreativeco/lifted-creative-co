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
    if (!validateForm(form)) {
      event.preventDefault();
      const message = form.querySelector('.form-message');
      if (message) {
        message.className = 'form-message failure';
        message.textContent = "Your inquiry couldn't be sent. Please try again or reach out to me directly by email or text.";
      }
    }
    // When valid, the form submits normally to Web3Forms.
  });
}

function showSubmittedMessage() {
  const params = new URLSearchParams(window.location.search);
  if (params.get('submitted') !== '1') return;
  const message = document.querySelector('form[data-inquiry-form] .form-message');
  if (message) {
    message.className = 'form-message success';
    message.textContent = document.querySelector('[name="bouquet_summary"]')
      ? "Thanks so much — your inquiry was sent! I've got your estimate, and I'll be in touch within 1 business day."
      : "Thanks so much — your inquiry was sent! I'll be in touch within 1 business day.";
  }
}

document.querySelectorAll('form[data-inquiry-form]').forEach(handlePreviewForm);
showSubmittedMessage();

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
  lift: { name: 'LIFT', price: 1550, type: 'recurring', management: true },
  elevate: { name: 'ELEVATE', price: 2300, type: 'recurring', management: true },
  accelerate: { name: 'ACCELERATE', price: 3800, type: 'recurring', management: true },
  essential: { name: 'Essential Shoot \u2014 Standalone Content Creation', price: 1600, type: 'oneTime', contentCreation: true },
  signature: { name: 'Signature Shoot \u2014 Standalone Content Creation', price: 2800, type: 'oneTime', contentCreation: true },
  intensive: { name: 'Full-Day Content Intensive \u2014 Standalone Content Creation', price: 5000, type: 'oneTime', contentCreation: true },
  meta: { name: 'Meta Ads Management', price: 950, type: 'recurring' },
  organic: { name: 'Organic Content Amplification', price: 300, type: 'recurring' },
  dm: { name: 'Custom DM Automation', price: 485, type: 'oneTime' },
  highlights: { name: 'Custom Highlights Funnel', price: 350, type: 'oneTime' },
  linkbio: { name: 'Link-in-Bio Optimization', price: 150, type: 'oneTime' }
};

const selected = new Set();
const customQuotes = new Set();

function formatStarting(value) {
  return value > 0 ? `Starting at ${money.format(value)}` : money.format(0);
}

function updateBouquet() {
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

  selected.forEach(id => {
    const service = services[id];
    if (!service) return;
    if (service.type === 'recurring') recurring += service.price;
    if (service.type === 'oneTime') oneTime += service.price;
    if (service.management) management = service;

    const row = document.createElement('div');
    row.className = 'summary-row';
    row.innerHTML = `<span>${service.name}</span><strong>${money.format(service.price)}${service.type === 'recurring' ? ' / 4 weeks' : ''}</strong>`;
    list.appendChild(row);
  });

  customQuotes.forEach(name => {
    const row = document.createElement('div');
    row.className = 'summary-row';
    row.innerHTML = `<span>${name}</span><strong>Custom quote</strong>`;
    list.appendChild(row);
  });

  if (!selected.size && !customQuotes.size) {
    list.innerHTML = '<p class="note">Select a service to begin building your estimate.</p>';
  }
  if (panel) panel.classList.toggle('is-empty', !selected.size && !customQuotes.size);

  const initial = recurring + oneTime;
  if (recurringEl) recurringEl.textContent = money.format(recurring);
  if (oneTimeEl) oneTimeEl.textContent = money.format(oneTime);
  if (initialEl) initialEl.textContent = `${formatStarting(initial)}${customQuotes.size ? ' + custom quote' : ''}`;
  const mobileTotal = document.querySelector('[data-mobile-total]');
  const mobileBar = document.querySelector('.mobile-estimate-bar');
  if (mobileTotal) mobileTotal.textContent = `${formatStarting(initial)}${customQuotes.size ? ' + custom quote' : ''}`;
  if (mobileBar) mobileBar.classList.toggle('show', selected.size > 0 || customQuotes.size > 0);
  if (commitmentEl) {
    commitmentEl.textContent = management ? 'Three-month initial commitment required, billed every four weeks.' : '';
    commitmentEl.hidden = !management;
  }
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
      return `${s.name}: ${money.format(s.price)} ${s.type === 'recurring' ? 'per 4 weeks' : 'one-time'}`;
    });
    customQuotes.forEach(name => lines.push(`${name}: custom quote requested`));
    lines.push(`Estimated recurring / 4 weeks: ${money.format(recurring)}`);
    lines.push(`Estimated one-time: ${money.format(oneTime)}`);
    lines.push(`Estimated initial (first 4 weeks + one-time selections): ${formatStarting(initial)}${customQuotes.size ? ' + custom quote' : ''}`);
    if (management) lines.push('Three-month initial commitment required, billed every four weeks.');
    lines.push('Advertising spend and third-party software costs are excluded. Totals are preliminary estimates, not binding quotes.');
    hiddenSummary.value = lines.join('\n');
  }
}

document.querySelectorAll('[data-toggle-service]').forEach(button => {
  button.addEventListener('click', () => {
    const id = button.getAttribute('data-toggle-service');
    const service = services[id];
    if (!service) return;
    if (service.management || service.contentCreation) {
      // Step 1 is one choice: a management package OR a one-time shoot, never both.
      ['lift', 'elevate', 'accelerate', 'essential', 'signature', 'intensive'].forEach(other => { if (other !== id) selected.delete(other); });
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



// Preselect services from URL parameters on the builder page.
// ?package=lift|elevate|accelerate (old root|blossom|bloom slugs still work), ?shoot=essential|signature|intensive,
// ?addon=meta-ads (a single add-on, or a comma-separated list).
// Values are case-insensitive; add-on slugs accept common variants.
const builderParams = new URLSearchParams(window.location.search);
const preselectId = (value, map) => {
  if (!value) return null;
  return map[value.trim().toLowerCase()] || null;
};
const preselectedPackage = preselectId(builderParams.get('package'), { root: 'lift', blossom: 'elevate', bloom: 'accelerate', lift: 'lift', elevate: 'elevate', accelerate: 'accelerate' });
if (preselectedPackage && services[preselectedPackage] && services[preselectedPackage].management) selected.add(preselectedPackage);
const preselectedShoot = preselectId(builderParams.get('shoot'), { essential: 'essential', signature: 'signature', intensive: 'intensive' });
if (preselectedShoot && services[preselectedShoot] && services[preselectedShoot].contentCreation) {
  ['lift', 'elevate', 'accelerate'].forEach(other => selected.delete(other));
  selected.add(preselectedShoot);
}
const addonSlugs = { 'meta-ads': 'meta', meta: 'meta', organic: 'organic', 'organic-amplification': 'organic', 'organic-content-amplification': 'organic', 'dm-automation': 'dm', dm: 'dm', 'custom-dm-automation': 'dm', highlights: 'highlights', 'highlights-funnel': 'highlights', 'custom-highlights-funnel': 'highlights', 'link-in-bio': 'linkbio', linkbio: 'linkbio' };
(builderParams.getAll('addon').join(',') || '').split(',').forEach(raw => {
  const id = preselectId(raw, addonSlugs);
  if (id && services[id]) selected.add(id);
});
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

// Mobile package carousel: LIFT → ELEVATE → ACCELERATE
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
  const slides=[...root.querySelectorAll('[data-hero-slide]')]; const dots=[...root.querySelectorAll('[data-hero-dot]')]; let i=0, direction=1, timer, paused=false;
  const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pauseBtn=root.querySelector('[data-hero-pause]');
  function setPaused(value){ paused=value; if(pauseBtn){ pauseBtn.textContent=paused?'▶':'❚❚'; pauseBtn.setAttribute('aria-label',paused?'Play slideshow':'Pause slideshow'); } }
  if(pauseBtn){ if(reduce){ pauseBtn.style.display='none'; } else { pauseBtn.addEventListener('click',()=>{ if(paused){ setPaused(false); play(); } else { setPaused(true); clearInterval(timer); } }); } }
  function show(n){ i=Math.max(0,Math.min(slides.length-1,n)); slides.forEach((s,k)=>{s.classList.toggle('is-active',k===i); s.setAttribute('aria-hidden',k===i?'false':'true');}); dots.forEach((d,k)=>d.classList.toggle('is-active',k===i)); }
  function advance(){ let next=i+direction; if(next>=slides.length){direction=-1; next=i+direction;} if(next<0){direction=1; next=i+direction;} show(next); }
  function play(){ if(reduce||paused) return; clearInterval(timer); timer=setInterval(advance,8000); }
  dots.forEach((d,k)=>d.addEventListener('click',()=>{show(k); play();}));
  root.addEventListener('mouseenter',()=>clearInterval(timer)); root.addEventListener('mouseleave',play); root.addEventListener('focusin',()=>clearInterval(timer)); root.addEventListener('focusout',play);
  show(0); play();
})();

const estimateModal = document.querySelector('[data-estimate-modal]');
function populateEstimateModal() {
  const modalSummary = document.querySelector('[data-modal-summary]');
  const modalTotals = document.querySelector('[data-modal-totals]');
  const list = document.querySelector('[data-summary-list]');
  const recurringEl = document.querySelector('[data-recurring]');
  const oneTimeEl = document.querySelector('[data-one-time]');
  const initialEl = document.querySelector('[data-initial]');
  if (modalSummary && list) modalSummary.innerHTML = list.innerHTML;
  const hasManagement = [...selected].some(id => services[id] && services[id].management);
  if (modalTotals) modalTotals.innerHTML = `<div class="summary-row"><span>Estimated recurring / 4 weeks</span><strong>${recurringEl ? recurringEl.textContent : '$0'}</strong></div><div class="summary-row"><span>Estimated one-time</span><strong>${oneTimeEl ? oneTimeEl.textContent : '$0'}</strong></div><div class="summary-row"><span>Estimated initial</span><strong>${initialEl ? initialEl.textContent : '$0'}</strong></div>${hasManagement ? '<p class="note">Three-month initial commitment required, billed every four weeks.</p>' : ''}`;
}
if (estimateModal) {
  document.querySelectorAll('[data-view-estimate]').forEach(button => button.addEventListener('click', () => { populateEstimateModal(); if (typeof estimateModal.showModal === 'function') estimateModal.showModal(); else estimateModal.setAttribute('open',''); }));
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

// Unified header: hamburger menu toggle (homepage + subpages).
document.querySelectorAll('[data-menu]').forEach(btn => {
  const nav = document.getElementById(btn.getAttribute('aria-controls') || 'nav');
  if (!nav) return;
  btn.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    btn.setAttribute('aria-expanded', String(open));
  });
  nav.addEventListener('click', event => {
    if (event.target.tagName === 'A' && !event.target.closest('.has-menu')) {
      nav.classList.remove('open');
      btn.setAttribute('aria-expanded', 'false');
    }
  });
});

// Lazy-load Instagram embeds marked with [data-lazy-embed]: inject the
// blockquote only when the card nears the viewport, so the page does not
// render all 12 heavy Instagram iframes at once. Embeds are kept.
function initLazyEmbeds() {
  const lazy = document.querySelectorAll('[data-lazy-embed]');
  if (!lazy.length) return;
  const load = el => {
    if (el.dataset.loaded) return;
    el.dataset.loaded = '1';
    const url = el.getAttribute('data-lazy-embed');
    const bq = document.createElement('blockquote');
    bq.className = 'instagram-media';
    bq.setAttribute('data-instgrm-permalink', url);
    bq.setAttribute('data-instgrm-version', '14');
    const a = document.createElement('a');
    a.href = url;
    a.textContent = 'View this post on Instagram';
    bq.appendChild(a);
    el.innerHTML = '';
    el.appendChild(bq);
    if (window.instgrm && window.instgrm.Embeds) window.instgrm.Embeds.process();
  };
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) { load(entry.target); io.unobserve(entry.target); }
      });
    }, { rootMargin: '400px' });
    lazy.forEach(el => io.observe(el));
  } else {
    lazy.forEach(load);
  }
}
initLazyEmbeds();

/* Faz Auto storefront. Reads window.FAZ from data.js. No build step.
   Views: home (hash: home, inventory, how, payments, faq, contact), car page (car-<id>), checkout (buy-<id>). */
(function () {
  'use strict';

  const F = window.FAZ || { dealer: {}, cars: [] };
  const dealer = F.dealer || {};
  const cars = F.cars || [];

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  const money = n => '$' + Math.round(n).toLocaleString('en-US');
  const num = s => { const n = parseFloat(String(s == null ? '' : s).replace(/[^0-9.]/g, '')); return isFinite(n) ? n : 0; };
  const range = n => Array.from({ length: n }, (_, i) => i + 1);
  const carName = c => [c.year, c.make, c.model].filter(Boolean).join(' ');
  const sub = c => { const t = c.trim || ''; return t.toLowerCase().includes(String(c.body || '').toLowerCase()) ? t : [t, c.body].filter(Boolean).join(' '); };
  const titleOf = c => c.titleStatus ? c.titleStatus + ' title' : '';
  const isRebuilt = c => /rebuilt|salvage/i.test(c.titleStatus || '');
  const pic = (c, k, s) => 'img/' + c.dir + '/' + k + (s || '') + '.jpg';
  const altFor = (c, k) => carName(c) + (c.color ? ', ' + c.color.toLowerCase() : '') + ', photo ' + k + ' of ' + c.photos;
  const byId = id => cars.find(c => c.id === id);
  const first = s => String(s || '').trim().split(/\s+/)[0] || '';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const PLURAL = { SUV: 'SUVs', Truck: 'Trucks', Coupe: 'Coupes', Convertible: 'Convertibles', Hatchback: 'Hatchbacks', Sedan: 'Sedans', Van: 'Vans', Wagon: 'Wagons' };

  const state = { filter: 'All', q: '', sort: 'featured', spot: null, draft: {}, steps: {} };

  const bodies = () => {
    const m = new Map();
    cars.forEach(c => m.set(c.body, (m.get(c.body) || 0) + 1));
    return Array.from(m.entries()).sort((a, b) => b[1] - a[1]);
  };
  const toInventory = () => $('#inventory').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });

  /* ---------- hero: the showroom after dark ----------
     The lead car's own photo fades into the night behind the copy. Every 7 s the next car is revealed by a
     sweep of light, like headlights passing. The dock under it names the car and holds the reel to pick another. */
  const SPOT_MS = 7000;
  /* which cars lead the home page and with which photo: "spotlight" in data.js, else every car with photos */
  const spots = () => {
    const set = (F.spotlight || []).map(s => ({ c: byId(s.id), photo: s.photo || 1 })).filter(s => s.c && s.c.photos >= s.photo);
    return set.length ? set : cars.filter(c => c.photos > 0).slice(0, 6).map(c => ({ c, photo: 1 }));
  };
  const shortFacts = c => {
    const body = String(c.body || '').toLowerCase();
    return [c.year, c.body].concat((c.tags || []).filter(t => !body || !t.toLowerCase().includes(body))).filter(Boolean).slice(0, 5).join(' · ');
  };
  let spotI = 0, spotTok = 0, slide = null, swiped = false;
  const hero = { hover: false, seen: true, drag: false };
  const wrapI = i => { const n = spots().length || 1; return (i % n + n) % n; };

  function renderHero() {
    const list = spots();
    if (!list.length) { $('#dock').hidden = true; $('#stage').hidden = true; return; }
    $('#reel').innerHTML = list.map((s, i) =>
      `<button type="button" data-spot="${i}" aria-pressed="false" aria-label="Show the ${esc(carName(s.c))}"><span class="rt"><img src="${pic(s.c, s.photo, 't')}" alt="" width="360" height="270" draggable="false"></span><i class="rbar"></i></button>`).join('');
    $('#home').style.setProperty('--spot-ms', SPOT_MS + 'ms');
    $('#home').classList.toggle('still', list.length < 2 || reduce);
    const at = list.findIndex(s => s.c.id === state.spot);
    showSpot(at < 0 ? 0 : at, false);
  }
  function paintShot(shot, s) {
    const img = $('img', shot);
    img.srcset = pic(s.c, s.photo, 'm') + ' 800w, ' + pic(s.c, s.photo) + ' 1440w';
    img.sizes = '(max-width: 900px) 100vw, 84vw';
    img.src = pic(s.c, s.photo);
  }
  /* fetch the cars on either side early, so a swipe never waits for its photo */
  const warm = {};
  function preload(i) {
    const s = spots()[wrapI(i)]; if (!s || warm[s.c.id + s.photo]) return;
    const img = new Image();
    img.sizes = '(max-width: 900px) 100vw, 84vw';
    img.srcset = pic(s.c, s.photo, 'm') + ' 800w, ' + pic(s.c, s.photo) + ' 1440w';
    img.src = pic(s.c, s.photo);
    warm[s.c.id + s.photo] = img;
  }
  /* the caption, the button and the reel follow the car that is coming in */
  function caption(i, animate) {
    const c = spots()[i].c;
    const nm = $('#capName'), mk = document.createElement('span');
    mk.className = 'nw';
    mk.textContent = c.make;
    nm.replaceChildren(mk, ' ' + c.model);
    $('#capFacts').textContent = shortFacts(c);
    $('#capBtn').href = $('#spotHit').href = '#car-' + c.id;
    $('#capBtn').setAttribute('aria-label', 'View this car: the ' + carName(c));
    $$('#reel button').forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
    const on = $('#reel button[aria-pressed="true"]');
    if (on && animate) keepInView(on);
    if (!animate || reduce || !nm.animate) return;
    nm.animate([{ opacity: 0, transform: 'translateY(8px)', fontStretch: '72%' }, { opacity: 1, transform: 'none', fontStretch: '108%' }], { duration: 700, easing: 'cubic-bezier(.16,1,.3,1)' });
    $('#capFacts').animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 520, delay: 90, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' });
  }
  function keepInView(b) {
    const r = $('#reel'), rr = r.getBoundingClientRect(), br = b.getBoundingClientRect();
    if (br.left < rr.left || br.right > rr.right) r.scrollBy({ left: br.left - rr.left - 12, behavior: reduce ? 'auto' : 'smooth' });
  }

  /* A change of car is a slide: the new photo comes in over the old one, which drifts back and dims.
     dir 1 = the next car, coming from the right; -1 = the one before, from the left.
     p runs from 0 (old car in place) to 1 (new car in place). */
  const layers = () => ({ front: $('#shots .shot.front'), back: $('#shots .shot.back') });
  const pose = (dir, p) => ({
    back: 'translateX(' + (dir * (1 - p) * 100).toFixed(2) + '%)',
    front: 'translateX(' + (-dir * 30 * p).toFixed(2) + '%)',
    dim: 'brightness(' + (1 - .62 * p).toFixed(3) + ')'
  });
  function place(dir, p) {
    const { front, back } = layers(), k = pose(dir, p);
    back.style.cssText = 'opacity:1;z-index:2;transform:' + k.back + ';box-shadow:' + (-dir * 40) + 'px 0 90px rgba(0,0,0,.55)';
    front.style.transform = k.front;
    front.style.filter = k.dim;
  }
  /* finish a running slide at once, so the next one always starts from a clean stage */
  function settleSpot() {
    if (!slide) return;
    const s = slide; slide = null;
    s.anims.forEach(a => a.cancel());
    if (s.swap) { s.front.classList.replace('front', 'back'); s.back.classList.replace('back', 'front'); }
    s.front.removeAttribute('style'); s.back.removeAttribute('style');
  }
  /* play the slide from where it stands (p0) to the new car (to = 1), or back to the old one (to = 0) */
  function runSlide(dir, p0, to, ms, ease) {
    const { front, back } = layers(), a = pose(dir, p0), b = pose(dir, to);
    const opt = { duration: ms, easing: ease, fill: 'forwards' };
    const anims = [
      back.animate([{ transform: a.back }, { transform: b.back }], opt),
      front.animate([{ transform: a.front, filter: a.dim }, { transform: b.front, filter: b.dim }], opt)
    ];
    const s = slide = { front, back, anims, swap: to === 1 };
    anims[0].finished.then(() => { if (slide === s) settleSpot(); }).catch(() => {});
  }
  function showSpot(i, animate, dir) {
    const list = spots(); if (!list.length) return;
    i = wrapI(i);
    if (animate && i === spotI) return;
    dir = dir || (i > spotI ? 1 : -1);
    spotI = i; state.spot = list[i].c.id;
    if (animate) $('#home').classList.remove('intro');
    caption(i, animate);
    settleSpot();
    const tok = ++spotTok, { front, back } = layers();
    if (!animate || reduce || !back.animate) { paintShot(front, list[i]); return; }
    paintShot(back, list[i]);
    const im = $('img', back);
    (im.decode ? im.decode() : Promise.resolve()).catch(() => {}).then(() => {
      if (tok !== spotTok) return;
      place(dir, 0);
      runSlide(dir, 0, 1, 950, 'cubic-bezier(.65,0,.2,1)');
      preload(i + 1); preload(i - 1);
    });
  }

  /* swipe the photo, or drag it with the mouse, to the next or the previous car. A plain tap still opens the car. */
  function bindSwipe() {
    const hit = $('#spotHit'), stage = $('#stage'), el = $('#home');
    let d = null;
    hit.addEventListener('pointerdown', e => {
      swiped = false;
      if (spots().length < 2 || (e.pointerType === 'mouse' && e.button !== 0)) return;
      d = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp, dx: 0, dir: 0, on: false };
    });
    hit.addEventListener('pointermove', e => {
      if (!d || e.pointerId !== d.id) return;
      const dx = e.clientX - d.x, dy = e.clientY - d.y;
      if (!d.on) {
        if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { d = null; return; }   /* a scroll, not a swipe */
        if (Math.abs(dx) < 8) return;
        d.on = swiped = true;
        try { hit.setPointerCapture(e.pointerId); } catch (_) {}
        settleSpot(); ++spotTok; hold();
        /* a photo still loading for the car in the caption: show that car before it moves */
        const cur = spots()[spotI], f = layers().front;
        if ($('img', f).getAttribute('src') !== pic(cur.c, cur.photo)) paintShot(f, cur);
        hero.drag = true; el.classList.add('dragging'); heroSync();
      }
      const dir = dx < 0 ? 1 : -1;
      if (dir !== d.dir) { d.dir = dir; paintShot(layers().back, spots()[wrapI(spotI + dir)]); }
      d.dx = dx;
      place(dir, Math.min(1, Math.abs(dx) / stage.clientWidth));
    });
    const end = e => {
      if (!d || e.pointerId !== d.id) return;
      const s = d; d = null;
      if (!s.on) return;
      hero.drag = false; el.classList.remove('dragging'); heroSync();
      const p = Math.min(1, Math.abs(s.dx) / stage.clientWidth);
      const flick = Math.abs(s.dx) / Math.max(16, e.timeStamp - s.t) > .5;
      if (e.type === 'pointerup' && (p > .22 || (flick && p > .05))) {
        const i = wrapI(spotI + s.dir);
        spotI = i; state.spot = spots()[i].c.id;
        el.classList.remove('intro');
        caption(i, true);
        runSlide(s.dir, p, 1, reduce ? 160 : Math.max(280, 640 * (1 - p)), 'cubic-bezier(.2,.75,.25,1)');
        preload(i + 1); preload(i - 1);
      } else runSlide(s.dir, p, 0, 380, 'cubic-bezier(.2,.75,.25,1)');
    };
    hit.addEventListener('pointerup', end);
    hit.addEventListener('pointercancel', end);
    hit.addEventListener('lostpointercapture', end);
    /* after a drag with the mouse the browser still sends a click: that one must not open the car */
    hit.addEventListener('click', e => { if (swiped) { e.preventDefault(); swiped = false; lastLink = null; } });
    hit.addEventListener('dragstart', e => e.preventDefault());
  }
  /* once someone picks a car themselves, the slideshow stops moving on its own, so the car they chose stays put */
  function hold() { $('#home').classList.add('still'); }
  function heroSync() {
    $('#home').classList.toggle('paused', hero.hover || hero.drag || !hero.seen || document.hidden);
  }
  function bindHero() {
    const el = $('#home'), dock = $('#dock');
    $('#reel').addEventListener('animationend', e => {
      if (e.animationName === 'fill' && !reduce && !el.classList.contains('paused') && !el.classList.contains('still')) showSpot(spotI + 1, true, 1);
    });
    $('#reel').addEventListener('keydown', e => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      const dir = e.key === 'ArrowRight' ? 1 : -1, k = wrapI(spotI + dir);
      hold(); showSpot(k, true, dir); $$('#reel button')[k].focus();
    });
    dock.addEventListener('pointerenter', () => { hero.hover = true; heroSync(); });
    dock.addEventListener('pointerleave', () => { hero.hover = false; heroSync(); });
    dock.addEventListener('focusin', () => { hero.hover = true; heroSync(); });
    dock.addEventListener('focusout', e => { if (!dock.contains(e.relatedTarget)) { hero.hover = false; heroSync(); } });
    document.addEventListener('visibilitychange', heroSync);
    if ('IntersectionObserver' in window) new IntersectionObserver(es => { hero.seen = es[0].isIntersecting; heroSync(); }, { threshold: .35 }).observe(el);
    bindSwipe();
    setTimeout(() => { preload(spotI + 1); preload(spotI - 1); }, 1200);
    if (reduce) return;
    setTimeout(() => el.classList.remove('intro'), 2000);
    if (!finePointer) return;
    /* the car drifts a touch against the mouse, like walking past it on the lot */
    const shots = $('#shots');
    let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
    const tick = () => {
      cx += (tx - cx) * .06; cy += (ty - cy) * .06;
      shots.style.translate = (cx * -18).toFixed(2) + 'px ' + (cy * -12).toFixed(2) + 'px';
      raf = Math.abs(tx - cx) + Math.abs(ty - cy) > .002 ? requestAnimationFrame(tick) : 0;
    };
    el.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse' || view !== 'home') return;
      const r = el.getBoundingClientRect();
      tx = (e.clientX - r.left) / r.width * 2 - 1; ty = (e.clientY - r.top) / r.height * 2 - 1;
      if (!raf) raf = requestAnimationFrame(tick);
    }, { passive: true });
    el.addEventListener('pointerleave', () => { tx = ty = 0; if (!raf) raf = requestAnimationFrame(tick); });
  }

  /* ---------- inventory ---------- */
  function renderFilters() {
    const chips = [['All', cars.length]].concat(bodies());
    const hasPrice = cars.some(c => c.price != null);
    $('#filters').innerHTML =
      chips.map(([b, n]) => `<button class="chip" type="button" data-body="${esc(b)}" aria-pressed="${state.filter === b}">${esc(b === 'All' ? 'All cars' : (PLURAL[b] || b))} <span>${n}</span></button>`).join('') +
      `<span class="grow"></span>
       <label class="vh" for="q">Search cars in stock</label>
       <input id="q" type="search" placeholder="Search make or model" autocomplete="off" value="${esc(state.q)}">
       <label class="vh" for="sort">Sort cars</label>
       <select id="sort" class="select">
         <option value="featured">Sort: featured</option>
         <option value="new">Newest first</option>
         <option value="old">Oldest first</option>
         <option value="az">Make, A to Z</option>
         ${hasPrice ? '<option value="plow">Price, low to high</option><option value="phigh">Price, high to low</option>' : ''}
       </select>`;
    $('#sort').value = state.sort;
    if (!$('#sort').value) { state.sort = 'featured'; $('#sort').value = 'featured'; }
  }
  function visibleCars() {
    const words = state.q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const list = cars.filter(c => {
      if (state.filter !== 'All' && c.body !== state.filter) return false;
      const hay = [c.year, c.make, c.model, c.trim, c.body, c.color, c.drive, c.engine].filter(Boolean).join(' ').toLowerCase();
      return words.every(w => hay.includes(w));
    });
    const yr = (c, d) => c.year == null ? d : c.year;
    const pr = (c, d) => c.price == null ? d : c.price;
    const s = state.sort;
    if (s === 'new') list.sort((a, b) => yr(b, -1) - yr(a, -1));
    else if (s === 'old') list.sort((a, b) => yr(a, 9999) - yr(b, 9999));
    else if (s === 'az') list.sort((a, b) => (a.make + a.model).localeCompare(b.make + b.model));
    else if (s === 'plow') list.sort((a, b) => pr(a, Infinity) - pr(b, Infinity));
    else if (s === 'phigh') list.sort((a, b) => pr(b, -1) - pr(a, -1));
    return list;
  }
  function card(c) {
    const n = Math.min(c.photos, 5);
    const photo = c.photos
      ? `<img src="${pic(c, 'card')}" alt="${esc(altFor(c, 1))}" loading="lazy" width="960" height="720">
         ${n > 1 ? `<div class="segs" aria-hidden="true">${'<i></i>'.repeat(n)}</div>` : ''}
         <span class="tag">${c.photos} photos</span>${c.titleStatus ? `<span class="tag ttl${isRebuilt(c) ? ' reb' : ''}">${esc(titleOf(c))}</span>` : ''}`
      : `<div class="nophoto"><span>${esc(c.year || '')}</span><strong>${esc(c.make + ' ' + c.model)}</strong><em>Photos on the way</em></div>`;
    const facts = (c.miles != null ? [c.miles.toLocaleString('en-US') + ' mi'] : []).concat(c.tags || []).slice(0, 3);
    return `<a class="card" href="#car-${c.id}" data-id="${c.id}">
      <div class="card-photo" data-n="${n}">${photo}</div>
      <div class="card-body">
        <h3>${esc(carName(c))}</h3>
        <p class="card-trim">${esc(sub(c) + (c.color ? ', ' + c.color.toLowerCase() : ''))}</p>
        <ul class="card-facts">${facts.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
        <div class="card-foot"><span class="price">${c.price != null ? money(c.price) : 'Price on request'}</span><span class="go">See details</span></div>
      </div></a>`;
  }
  function bindScrub(root) {
    if (!finePointer) return;
    $$('.card-photo', root).forEach(ph => {
      const n = +ph.dataset.n; if (n < 2) return;
      const c = byId(ph.parentNode.dataset.id), img = $('img', ph), segs = $$('.segs i', ph);
      let cur = -1, loaded = false;
      const show = i => {
        if (i === cur) return; cur = i;
        img.src = i === 0 ? pic(c, 'card') : pic(c, i + 1, 'm');
        segs.forEach((s, k) => s.classList.toggle('on', k === i));
      };
      ph.addEventListener('pointerenter', () => {
        if (!loaded) { loaded = true; for (let k = 2; k <= n; k++) { new Image().src = pic(c, k, 'm'); } }
        if (cur < 0) { cur = 0; segs[0] && segs[0].classList.add('on'); }
      });
      ph.addEventListener('pointermove', e => {
        const r = ph.getBoundingClientRect();
        show(Math.max(0, Math.min(n - 1, Math.floor((e.clientX - r.left) / r.width * n))));
      });
      ph.addEventListener('pointerleave', () => show(0));
    });
  }
  function renderGrid() {
    const list = visibleCars();
    $('#grid').innerHTML = list.map(card).join('');
    $('#empty').hidden = list.length > 0;
    $$('#filters .chip').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.body === state.filter)));
    bindScrub($('#grid'));
  }

  /* ---------- payment estimator ---------- */
  function calcHTML(p, price) {
    const v = (k, def) => state.draft[p + k] != null ? state.draft[p + k] : def;
    const term = +v('term', 60);
    return `<div class="calc" data-calc="${p}">
      <div class="calc-in">
        <div class="field"><label for="${p}price">Vehicle price ($)</label><input id="${p}price" inputmode="numeric" autocomplete="off" value="${esc(v('price', price))}"></div>
        <div class="field"><label for="${p}down">Down payment ($)</label><input id="${p}down" inputmode="numeric" autocomplete="off" value="${esc(v('down', Math.round(price * 0.1 / 100) * 100))}"></div>
        <div class="field"><label for="${p}apr">Interest rate (APR %)</label><input id="${p}apr" inputmode="decimal" autocomplete="off" value="${esc(v('apr', 8.5))}"></div>
        <div class="field"><span class="lbl" id="${p}tl">Loan length (months)</span>
          <div class="terms" role="group" aria-labelledby="${p}tl">${[36, 48, 60, 72].map(t => `<button type="button" data-term="${t}" aria-pressed="${t === term}">${t}</button>`).join('')}</div></div>
      </div>
      <div class="calc-out" aria-live="polite">
        <span>Estimated payment</span>
        <div class="calc-num" data-out></div>
        <p data-sub></p>
        <p>A number to plan with, not a loan offer. Your lender sets the real rate. Tax, tag, title and fees are extra.</p>
      </div>
    </div>`;
  }
  function bindCalc(root) {
    $$('[data-calc]', root).forEach(box => {
      const p = box.dataset.calc, g = k => $('#' + p + k, box);
      const run = () => {
        const term = +(($('.terms [aria-pressed="true"]', box) || {}).dataset || {}).term || 60;
        const P = Math.max(0, num(g('price').value) - num(g('down').value)), r = num(g('apr').value) / 1200;
        const m = P <= 0 ? 0 : r === 0 ? P / term : P * r / (1 - Math.pow(1 + r, -term));
        $('[data-out]', box).innerHTML = P > 0 ? money(m) + '<small>/mo</small>' : '<small>Add a price above</small>';
        $('[data-sub]', box).textContent = P > 0 ? money(P) + ' financed over ' + term + ' months' : '';
      };
      box.addEventListener('input', run);
      $('.terms', box).addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b) return;
        $$('.terms button', box).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
        state.draft[p + 'term'] = +b.dataset.term; run();
      });
      run();
    });
  }
  const monthly = (price, down, apr, term) => { const P = Math.max(0, price - down), r = apr / 1200; return P * r / (1 - Math.pow(1 + r, -term)); };

  /* ---------- forms ---------- */
  function formHTML(p, c) {
    const topics = c
      ? [['avail', 'Is this car still available?'], ['price', "What's the price today?"], ['drive', 'Book a test drive'], ['finance', 'Financing options'], ['trade', 'Trade in my car'], ['other', 'Something else']]
      : [['pick', 'Help me pick a car'], ['find', "Find a car that isn't listed"], ['drive', 'Book a test drive'], ['finance', 'Financing options'], ['trade', 'Trade in my car'], ['other', 'Something else']];
    return `<form class="form" novalidate data-form="${p}"${c ? ` data-car="${c.id}"` : ''}>
      <div class="field"><label for="${p}name">Your name</label><input id="${p}name" name="name" autocomplete="name"><p class="err" hidden></p></div>
      <div class="row2">
        <div class="field"><label for="${p}phone">Phone</label><input id="${p}phone" name="phone" type="tel" inputmode="tel" autocomplete="tel"><p class="err" hidden></p></div>
        <div class="field"><label for="${p}email">Email</label><input id="${p}email" name="email" type="email" autocomplete="email"><p class="err" hidden></p></div>
      </div>
      <p class="fine" style="margin-top:-6px">A phone number or an email is enough.</p>
      <div class="field"><label for="${p}topic">What can we help with?</label><select id="${p}topic" name="topic">${topics.map(t => `<option value="${t[0]}">${esc(t[1])}</option>`).join('')}</select></div>
      <div class="field" data-when hidden><label for="${p}when">Day and time that works for you</label><input id="${p}when" name="when" placeholder="Saturday around 2 PM"></div>
      <div class="field"><label for="${p}msg">Message (optional)</label><textarea id="${p}msg" name="message" rows="3"></textarea></div>
      <button class="btn wide" type="submit">Send message</button>
      <p class="form-note" data-note role="status" hidden></p>
    </form>`;
  }
  function setErr(input, msg) {
    const fld = input.closest('.field') || input.closest('.check') || input.parentNode;
    const p = $('.err', fld) || (fld.parentNode && $('.err', fld.parentNode));
    fld.classList.toggle('bad', !!msg);
    if (p) { p.hidden = !msg; p.textContent = msg || ''; }
    if (msg) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid');
  }
  function validContact(f, needBoth) {
    const name = f.elements.name, phone = f.elements.phone, email = f.elements.email;
    let firstBad = null;
    const mark = (el, m) => { setErr(el, m); if (m && !firstBad) firstBad = el; };
    const ph = phone.value.replace(/\D/g, ''), em = email.value.trim();
    const emOk = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em);
    mark(name, name.value.trim().length < 2 ? 'Enter your name.' : '');
    if (needBoth) {
      mark(phone, ph.length < 10 ? 'Enter a 10-digit phone number.' : '');
      mark(email, !emOk ? 'Enter an email like name@example.com.' : '');
    } else if (!ph && !em) {
      mark(phone, 'Add a phone number or an email so we can reply.'); setErr(email, '');
    } else {
      mark(phone, ph && ph.length < 10 ? 'Use a 10-digit phone number.' : '');
      mark(email, em && !emOk ? 'Enter an email like name@example.com.' : '');
    }
    if (firstBad) firstBad.focus();
    return !firstBad;
  }
  /* Sends to dealer.leadEndpoint when one is set. Without it nothing leaves the page and the UI says so. */
  async function sendLead(payload, subject, text) {
    if (dealer.leadEndpoint) {
      try {
        const r = await fetch(dealer.leadEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(payload) });
        return r.ok ? 'sent' : 'failed';
      } catch (e) { return 'failed'; }
    }
    if (dealer.email) {
      try { window.location.href = 'mailto:' + dealer.email + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(text); return 'mail'; } catch (e) { return 'preview'; }
    }
    return 'preview';
  }
  const reach = () => dealer.phone ? ' You can also call or text ' + esc(dealer.phone) + '.' : '';
  function bindForm(root) {
    $$('form[data-form]', root).forEach(f => {
      const topic = f.elements.topic, when = $('[data-when]', f), btn = $('button[type=submit]', f), note = $('[data-note]', f);
      const c = f.dataset.car ? byId(f.dataset.car) : null;
      const label = () => topic.value === 'drive' ? 'Request test drive' : 'Send message';
      const sync = () => { when.hidden = topic.value !== 'drive'; btn.textContent = label(); };
      topic.addEventListener('change', sync);
      f._sync = sync; sync();
      f.addEventListener('submit', async e => {
        e.preventDefault();
        note.hidden = true;
        if (!validContact(f, false)) return;
        const d = { name: f.elements.name.value.trim(), phone: f.elements.phone.value.trim(), email: f.elements.email.value.trim(), topic: topic.options[topic.selectedIndex].text, when: topic.value === 'drive' ? f.elements.when.value.trim() : '', message: f.elements.message.value.trim() };
        const about = c ? carName(c) + (c.vin ? ' (VIN ' + c.vin + ')' : '') : 'General question';
        const text = [about, 'Topic: ' + d.topic, d.when ? 'Preferred time: ' + d.when : '', d.message, '', d.name, d.phone, d.email].filter((x, i) => x || i === 4).join('\n');
        btn.disabled = true; btn.textContent = 'Sending';
        const res = await sendLead({ type: 'question', sentAt: new Date().toISOString(), car: c ? { id: c.id, name: carName(c), vin: c.vin } : null, contact: d }, 'Website question: ' + about, text);
        btn.disabled = false; btn.textContent = label();
        note.hidden = false; note.className = 'form-note' + (res === 'sent' || res === 'mail' ? '' : ' warn');
        note.innerHTML =
          res === 'sent' ? 'Message sent. Thanks, ' + esc(first(d.name)) + '. We will get back to you' + (c ? ' about the ' + esc(carName(c)) : '') + '.' :
          res === 'mail' ? 'Your email app should have opened with this message ready. Press send there to reach us.' + reach() :
          res === 'failed' ? 'That did not go through. Please try again in a moment.' + reach() :
          'Preview only: this form is not connected to Faz Auto’s inbox yet, so nothing was sent.';
      });
    });
  }

  /* ---------- car page ---------- */
  function renderCar(c) {
    const root = $('#view-car'), n = c.photos, p = 'lf-' + c.id + '-';
    const gal = n
      ? `<div class="gal" data-gal>
          <div class="gal-track" tabindex="0" aria-label="Photos of the ${esc(carName(c))}. Use the left and right arrow keys to move between them.">
            ${range(n).map(k => `<figure class="gal-slide"><img src="${pic(c, k)}" alt="${esc(altFor(c, k))}"${k > 1 ? ' loading="lazy"' : ' data-shot style="view-transition-name:shot" fetchpriority="high"'}></figure>`).join('')}
          </div>
          ${n > 1 ? '<button class="gal-nav prev" type="button" aria-label="Previous photo">&#8249;</button><button class="gal-nav next" type="button" aria-label="Next photo">&#8250;</button>' : ''}
          <span class="gal-count"><b data-cur>1</b> / ${n}</span>
          <button class="gal-zoom" type="button">View full screen</button>
        </div>
        ${c.realPhotos ? '' : `<p class="fine">AI-edited photos show a simulated lot. Vehicle details may differ. ${c.id === "camaro" ? "See original photos 2 and 3 for front bumper scuffs and loose trim." : esc(c.photoNote || "Ask for original photos to verify condition.")}</p>`}
        ${n > 1 ? `<div class="thumbs">${range(n).map(k => `<button type="button" data-k="${k}" aria-label="Show photo ${k}" aria-current="${k === 1}"><img src="${pic(c, k, 't')}" alt="" loading="lazy"></button>`).join('')}</div>` : ''}`
      : `<div class="bigno"><div class="nophoto"><span>${esc(c.year || '')}</span><strong>${esc(c.make + ' ' + c.model)}</strong><em>Photos on the way. Ask and we will send them.</em></div></div>`;

    const specs = [
      ['Year', c.year], ['Make', c.make], ['Model', c.model],
      ['Trim', c.trim && c.trim !== c.body && c.trim !== c.engine ? c.trim : null], ['Body style', c.body],
      ['Mileage', c.miles != null ? c.miles.toLocaleString('en-US') + ' mi' : 'Ask us'],
      ['Title', c.titleStatus], ['Electric range', c.range],
      ['Exterior', c.color], ['Interior', c.interior], ['Engine', c.engine], ['Horsepower', c.hp ? c.hp + ' hp' : null],
      ['Transmission', c.trans], ['Drivetrain', c.drive], ['Fuel', c.fuel], ['Seats', c.seats], ['Built in', c.built]
    ].filter(r => r[1] != null && r[1] !== '');

    const est = c.price != null && !c.cash ? monthly(c.price, Math.round(c.price * 0.1 / 100) * 100, 8.5, 60) : null;
    const facts = [
      ['Mileage', c.miles != null ? c.miles.toLocaleString('en-US') + ' mi' : 'Ask us'],
      ['Title', c.titleStatus],
      ['Exterior', c.color], ['Drivetrain', c.drive], ['Transmission', c.trans], ['Engine', c.engine]
    ].filter(r => r[1]).slice(0, 6);

    const others = cars.filter(x => x.id !== c.id).sort((a, b) => (b.body === c.body) - (a.body === c.body)).slice(0, 3);

    root.innerHTML = `<div class="page"><div class="wrap">
      <a class="back" href="#inventory" data-back>All cars</a>
      <div class="vdp">
        <div class="vdp-gal">${gal}</div>
        <aside class="buybox" aria-label="Buy or ask about this car"><div class="bb">
          <p class="bb-status"><i></i>In stock at Faz Auto</p>
          <h1 tabindex="-1">${esc(carName(c))}</h1>
          <p class="bb-trim">${esc(sub(c))}</p>
          ${c.price != null
            ? `<div class="bb-price">${money(c.price)}</div><p class="bb-note">${est == null ? 'Cash price. Tax, tag, title and fees are extra.' : `About ${money(est)}/mo with 10% down, 60 months at 8.5% APR. An example, not an offer. <a class="linkbtn" href="#" data-jump="calc">Run your own numbers</a>`}</p>`
            : `<div class="bb-price ask">Price on request</div><p class="bb-note">Ask and we will send today's price.</p>`}
          ${isRebuilt(c) ? `<p class="bb-title"><b>${esc(titleOf(c))}.</b> An insurer once wrote this car off as a total loss. It has since been repaired and titled for the road again. Ask us what was repaired, and check with your insurer before you buy.</p>` : ''}
          <a class="btn wide" href="#buy-${c.id}">Buy this car online</a>
          <div class="bb-two">
            <button class="btn green" type="button" data-topic="drive">Book a test drive</button>
            <button class="btn line" type="button" data-topic="${c.price != null ? 'avail' : 'price'}">${c.price != null ? 'Ask a question' : 'Get the price'}</button>
          </div>
          ${dealer.phone ? `<a class="btn line wide" href="tel:${esc(dealer.phone.replace(/[^\d+]/g, ''))}">Call or text ${esc(dealer.phone)}</a>` : ''}
          <ul class="bb-facts">${facts.map(r => `<li><span>${esc(r[0])}</span><b>${esc(r[1])}</b></li>`).join('')}</ul>
          <p class="bb-fine">Nothing is charged online. We confirm the price and paperwork with you first.</p>
        </div></aside>
        <div class="vdp-det">
          <section class="block"><h2>About this car</h2><p>${esc(c.blurb || '')}</p></section>
          <section class="block"><h2>Specs</h2>
            <dl class="specs">${specs.map(r => `<div><dt>${esc(r[0])}</dt><dd>${esc(r[1])}</dd></div>`).join('')}</dl>
            <p class="fine">${c.vin ? 'Specs come from this car’s VIN (decoded with the NHTSA database) and the photos.' : 'Specs come from the photos, the seller’s listing and the published figures for this model. The ' + (c.year ? 'VIN is' : 'year and VIN are') + ' being added.'} Ask us to confirm anything that matters to you.</p>
          </section>
          ${(c.highlights || []).length ? `<section class="block"><h2>What it comes with</h2><ul class="hl">${c.highlights.map(h => `<li>${esc(h)}</li>`).join('')}</ul></section>` : ''}
          <section class="block"><h2>VIN and history</h2>
            ${c.vin
              ? `<div class="vinbox"><span class="vin" data-vin>${esc(c.vin)}</span><button class="btn small green" type="button" data-copy>Copy VIN</button><a class="linkbtn" href="https://www.nhtsa.gov/recalls?vin=${encodeURIComponent(c.vin)}" target="_blank" rel="noopener">Check open recalls at NHTSA.gov</a></div>
                 <p class="fine">Paste the VIN into the history report service you trust before you buy.</p>`
              : `<div class="vinbox"><span>The VIN for this car is on request.</span><button class="btn small green" type="button" data-topic="other">Ask for the VIN</button></div>`}
          </section>
          ${est != null ? `<section class="block" data-calcblock><h2>Estimate your payment</h2>${calcHTML('cc-' + c.id + '-', c.price)}</section>` : ''}
          <section class="block" data-leadblock><h2>Ask about this ${esc(c.model)}</h2>
            <div class="panel lined">${formHTML(p, c)}</div>
          </section>
        </div>
      </div>
      ${others.length ? `<section class="block"><h2>More cars in stock</h2><div class="grid">${others.map(card).join('')}</div></section>` : ''}
    </div></div>
    <div class="buybar"><a class="btn" href="#buy-${c.id}">Buy online</a><button class="btn green" type="button" data-topic="drive">Test drive</button></div>`;

    bindGallery(root, c); bindCalc(root); bindForm(root); applyDraft(root);
    $$('form[data-form]', root).forEach(f => f._sync && f._sync());
    bindScrub(root);
    document.title = carName(c) + ' | Faz Auto';
  }

  let galIdx = 0;
  function bindGallery(root, c) {
    galIdx = 0;
    const g = $('[data-gal]', root); if (!g) return;
    const track = $('.gal-track', g), cur = $('[data-cur]', g), thumbs = $$('.thumbs button', root), n = c.photos;
    const go = i => { i = (i + n) % n; track.scrollTo({ left: i * track.clientWidth, behavior: reduce ? 'auto' : 'smooth' }); };
    const sync = () => {
      const i = Math.max(0, Math.min(n - 1, Math.round(track.scrollLeft / Math.max(1, track.clientWidth))));
      if (i === galIdx) return;
      galIdx = i; cur.textContent = i + 1;
      thumbs.forEach((b, k) => b.setAttribute('aria-current', String(k === i)));
    };
    track.addEventListener('scroll', sync, { passive: true });
    $$('.gal-nav', g).forEach(b => b.addEventListener('click', () => go(galIdx + (b.classList.contains('next') ? 1 : -1))));
    thumbs.forEach(b => b.addEventListener('click', () => go(+b.dataset.k - 1)));
    track.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(galIdx + 1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); go(galIdx - 1); }
      else if (e.key === 'Enter') openLb(c, galIdx, track);
    });
    $$('.gal-slide', g).forEach(s => s.addEventListener('click', () => openLb(c, galIdx, track)));
    $('.gal-zoom', g).addEventListener('click', e => openLb(c, galIdx, e.currentTarget));
    /* first photo gets the network to itself, the rest follow */
    setTimeout(() => $$('.gal-slide img', g).forEach(im => { im.loading = 'eager'; }), 500);
  }

  /* ---------- full screen photos ---------- */
  let lb = null;
  function drawLb() {
    $('#lbImg').src = pic(lb.c, lb.i + 1); $('#lbImg').alt = altFor(lb.c, lb.i + 1);
    $('#lbC').textContent = (lb.i + 1) + ' / ' + lb.c.photos;
    $('#lbP').hidden = $('#lbN').hidden = lb.c.photos < 2;
  }
  function openLb(c, i, opener) { lb = { c, i, opener }; $('#lb').hidden = false; document.body.style.overflow = 'hidden'; drawLb(); $('#lbX').focus(); }
  function closeLb() {
    if (!lb) return;
    $('#lb').hidden = true; document.body.style.overflow = '';
    const o = lb.opener, i = lb.i; lb = null;
    const track = $('#view-car .gal-track');
    if (track) track.scrollTo({ left: i * track.clientWidth, behavior: 'instant' });
    if (o && o.focus) o.focus({ preventScroll: true });
  }
  const stepLb = d => { if (!lb) return; lb.i = (lb.i + d + lb.c.photos) % lb.c.photos; drawLb(); };

  /* ---------- checkout ---------- */
  const STEPS = ['Your details', 'Payment', 'Pickup', 'Review'];
  const NEXT = ['Continue to payment', 'Continue to pickup', 'Review my order', 'Send order request'];
  function renderBuy(c) {
    const root = $('#view-buy'), p = 'bo-' + c.id + '-';
    const today = new Date(); const iso = today.getFullYear() + '-' + String(today.getMonth() + 1).padStart(2, '0') + '-' + String(today.getDate()).padStart(2, '0');
    root.innerHTML = `<div class="page"><div class="wrap">
      <a class="back" href="#car-${c.id}">Back to the ${esc(carName(c))}</a>
      <h1 class="buy-title" tabindex="-1">Buy the ${esc(carName(c))} online</h1>
      <div class="buy">
        <div class="buy-main">
        <form novalidate data-buy="${c.id}">
          <ol class="progress">${STEPS.map((s, i) => `<li><span>${i + 1}</span>${s}</li>`).join('')}</ol>

          <section class="buy-step" data-step="1">
            <h2 tabindex="-1">Your details</h2>
            <div class="field"><label for="${p}name">Full name</label><input id="${p}name" name="name" autocomplete="name"><p class="err" hidden></p></div>
            <div class="row2">
              <div class="field"><label for="${p}phone">Phone</label><input id="${p}phone" name="phone" type="tel" inputmode="tel" autocomplete="tel"><p class="err" hidden></p></div>
              <div class="field"><label for="${p}email">Email</label><input id="${p}email" name="email" type="email" autocomplete="email"><p class="err" hidden></p></div>
            </div>
            <p class="fine" style="margin:0">We use these to confirm your order. Nothing else.</p>
          </section>

          <section class="buy-step" data-step="2" hidden>
            <h2 tabindex="-1">How would you like to pay?</h2>
            <div class="opts" role="radiogroup" aria-label="Payment plan">
              <label class="opt"><input type="radio" name="${p}pay" value="full" checked><b>Pay in full</b><small>One payment for the whole amount.</small></label>
              <label class="opt"><input type="radio" name="${p}pay" value="finance"><b>Finance it</b><small>Tell us what you would like to put down and we will follow up on financing.</small></label>
              <label class="opt"><input type="radio" name="${p}pay" value="unsure"><b>Not sure yet</b><small>We will go over both with you.</small></label>
            </div>
            <div class="row2" data-if="finance" hidden>
              <div class="field"><label for="${p}down">Down payment ($)</label><input id="${p}down" inputmode="numeric" autocomplete="off"></div>
              <div class="field"><label for="${p}months">Loan length</label><select id="${p}months"><option value="36">36 months</option><option value="48">48 months</option><option value="60" selected>60 months</option><option value="72">72 months</option></select></div>
            </div>
            <label class="check"><input type="checkbox" id="${p}trade"><span>I have a car to trade in</span></label>
            <div class="row2" data-if="trade" hidden>
              <div class="field"><label for="${p}tcar">Year, make and model</label><input id="${p}tcar" placeholder="2014 Honda Accord"></div>
              <div class="field"><label for="${p}tmiles">Mileage</label><input id="${p}tmiles" inputmode="numeric"></div>
            </div>
          </section>

          <section class="buy-step" data-step="3" hidden>
            <h2 tabindex="-1">How do you want to get it?</h2>
            <div class="opts" role="radiogroup" aria-label="Pickup or delivery">
              <label class="opt"><input type="radio" name="${p}hand" value="pickup" checked><b>Pick it up at Faz Auto</b><small>We will set a time with you.</small></label>
              <label class="opt"><input type="radio" name="${p}hand" value="delivery"><b>Ask about delivery</b><small>Tell us where and we will let you know if we can bring it to you.</small></label>
            </div>
            <div class="row2">
              <div class="field"><label for="${p}date">Preferred day (optional)</label><input id="${p}date" type="date" min="${iso}"></div>
              <div class="field" data-if="delivery" hidden><label for="${p}zip">Delivery ZIP code</label><input id="${p}zip" inputmode="numeric" autocomplete="postal-code" maxlength="10"></div>
            </div>
            <div class="field"><label for="${p}notes">Anything we should know? (optional)</label><textarea id="${p}notes" rows="3"></textarea></div>
          </section>

          <section class="buy-step" data-step="4" hidden>
            <h2 tabindex="-1">Review your order</h2>
            <dl class="review" data-review></dl>
            <div class="paybox" id="payment-gateway">
              <b>Payment</b>
              <p>Online card and bank payment is coming soon. For now nothing is charged here: we confirm your total and arrange payment with you directly.</p>
            </div>
            <div>
              <label class="check"><input type="checkbox" id="${p}agree"><span>I understand this is a request to buy, not a finished sale. Faz Auto will confirm the price, tax and fees with me before anything is charged.</span></label>
              <p class="err" hidden></p>
            </div>
          </section>

          <div class="buy-nav">
            <button class="btn line" type="button" data-prev hidden>Back</button>
            <button class="btn" type="submit" data-next>${NEXT[0]}</button>
          </div>
          <p class="form-note warn" data-note role="status" hidden style="margin-top:14px"></p>
        </form>
        </div>
        <aside class="summary" aria-label="Order summary">
          ${c.photos ? `<img src="${pic(c, 'card')}" alt="">` : `<div class="sum-no"><div class="nophoto"><strong style="font-size:1.3rem">${esc(c.make + ' ' + c.model)}</strong></div></div>`}
          <div class="sum-body">
            <h2>${esc(carName(c))}</h2>
            <p>${esc(sub(c))}${c.titleStatus ? '<br>' + esc(titleOf(c)) : ''}${c.vin ? '<br>VIN ' + esc(c.vin) : ''}</p>
            <dl class="sum-lines">
              <div><dt>${c.cash ? 'Cash price' : 'Vehicle price'}</dt><dd>${c.price != null ? money(c.price) : 'On request'}</dd></div>
              <div><dt>Tax, tag, title and fees</dt><dd>Confirmed with you</dd></div>
              <div class="due"><dt>Due online today</dt><dd>$0</dd></div>
            </dl>
          </div>
        </aside>
      </div>
    </div></div>`;
    applyDraft(root);
    bindBuy(root, c);
    document.title = 'Buy the ' + carName(c) + ' | Faz Auto';
  }
  function bindBuy(root, c) {
    const f = $('form[data-buy]', root), p = 'bo-' + c.id + '-', g = k => $('#' + p + k, f);
    const steps = $$('.buy-step', f), prog = $$('.progress li', f), next = $('[data-next]', f), prev = $('[data-prev]', f), note = $('[data-note]', f);
    const radio = n => { const r = $('input[name="' + p + n + '"]:checked', f); return r ? r.value : ''; };
    const data = () => ({
      name: g('name').value.trim(), phone: g('phone').value.trim(), email: g('email').value.trim(),
      pay: radio('pay'), down: g('down').value.trim(), months: g('months').value,
      trade: g('trade').checked, tcar: g('tcar').value.trim(), tmiles: g('tmiles').value.trim(),
      hand: radio('hand'), date: g('date').value, zip: g('zip').value.trim(), notes: g('notes').value.trim()
    });
    const lines = d => {
      const pay = d.pay === 'finance' ? 'Finance' + (d.down ? ', ' + money(num(d.down)) + ' down' : '') + ' over ' + d.months + ' months' : d.pay === 'unsure' ? 'Not sure yet' : 'Pay in full';
      const trade = d.trade ? 'Trade-in: ' + (d.tcar || 'details to follow') + (d.tmiles ? ', ' + num(d.tmiles).toLocaleString('en-US') + ' mi' : '') : '';
      const when = d.date ? new Date(d.date + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }) : '';
      const hand = (d.hand === 'delivery' ? 'Ask about delivery' + (d.zip ? ' to ' + d.zip : '') : 'Pick up at Faz Auto') + (when ? ', ' + when : '');
      return {
        car: [carName(c), sub(c), titleOf(c), c.vin ? 'VIN ' + c.vin : ''].filter(Boolean),
        you: [d.name, d.phone, d.email].filter(Boolean),
        pay: [pay, trade].filter(Boolean),
        hand: [hand, d.notes].filter(Boolean)
      };
    };
    const fillReview = () => {
      const L = lines(data());
      const row = (t, arr, step) => `<div><dt>${t}</dt><dd>${arr.map(esc).join('<br>')}</dd>${step ? `<button class="linkbtn" type="button" data-edit="${step}" aria-label="Edit ${t.toLowerCase()}">Edit</button>` : '<span></span>'}</div>`;
      $('[data-review]', f).innerHTML = row('Car', L.car, 0) + row('Your details', L.you, 1) + row('Payment', L.pay, 2) + row('Pickup', L.hand, 3);
    };
    const syncIf = () => {
      $$('[data-if]', f).forEach(el => {
        const k = el.dataset.if;
        el.hidden = k === 'finance' ? radio('pay') !== 'finance' : k === 'trade' ? !g('trade').checked : radio('hand') !== 'delivery';
      });
    };
    const show = (n, focus) => {
      state.steps[c.id] = n;
      steps.forEach((s, i) => { s.hidden = i !== n - 1; });
      prog.forEach((li, i) => {
        li.classList.toggle('done', i < n - 1); li.classList.toggle('now', i === n - 1);
        if (i === n - 1) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
      });
      next.textContent = NEXT[n - 1]; prev.hidden = n === 1; note.hidden = true;
      if (n === 4) fillReview();
      if (focus) {
        $('.buy-title', root).scrollIntoView({ behavior: 'instant', block: 'start' });
        const h = $('h2', steps[n - 1]); h && h.focus({ preventScroll: true });
      }
    };
    f.addEventListener('change', syncIf);
    prev.addEventListener('click', () => show(Math.max(1, (state.steps[c.id] || 1) - 1), true));
    f.addEventListener('click', e => { const b = e.target.closest('[data-edit]'); if (b) show(+b.dataset.edit, true); });
    f.addEventListener('submit', async e => {
      e.preventDefault();
      const n = state.steps[c.id] || 1;
      if (n === 1 && !validContact(f, true)) return;
      if (n < 4) { show(n + 1, true); return; }
      const agree = g('agree');
      if (!agree.checked) { setErr(agree, 'Tick the box to send your request.'); agree.focus(); return; }
      setErr(agree, '');
      const d = data(), L = lines(d);
      const text = ['ORDER REQUEST', ''].concat(L.car, '', L.you, '', L.pay, '', L.hand).join('\n');
      next.disabled = true; next.textContent = 'Sending';
      const res = await sendLead({ type: 'order', sentAt: new Date().toISOString(), car: { id: c.id, name: carName(c), vin: c.vin, price: c.price }, order: d }, 'Online order request: ' + carName(c), text);
      next.disabled = false; next.textContent = NEXT[3];
      if (res === 'failed') { note.hidden = false; note.innerHTML = 'That did not go through, so no order was sent. Please try again in a moment.' + reach(); return; }
      const sum = `<dl class="review">${[['Car', L.car], ['Your details', L.you], ['Payment', L.pay], ['Pickup', L.hand]].map(r => `<div><dt>${r[0]}</dt><dd>${r[1].map(esc).join('<br>')}</dd><span></span></div>`).join('')}</dl>`;
      const head =
        res === 'sent' ? `<h2 tabindex="-1">Order request sent</h2><p>Thanks, ${esc(first(d.name))}. We will call or text you at ${esc(d.phone)} to confirm the price and paperwork for the ${esc(carName(c))}. Nothing has been charged.</p>` :
        res === 'mail' ? `<h2 tabindex="-1">One more step</h2><p class="form-note">Your email app should have opened with this order request ready. Press send there to reach Faz Auto. Nothing has been charged.</p>` :
        `<h2 tabindex="-1">Order request ready</h2><p class="form-note warn">Preview only: checkout is not connected to Faz Auto yet, so this order was not sent and nothing was charged.</p><p>Once it is connected, the buyer sees this summary and the dealership receives the request.</p>`;
      state.steps[c.id] = 1;
      $('.buy-main', root).innerHTML = `<div class="done-box">${head}${sum}<div><a class="btn green" href="#inventory">Back to all cars</a></div></div>`;
      const h = $('.done-box h2', root); h.focus({ preventScroll: true });
      $('.buy-title', root).scrollIntoView({ behavior: 'instant', block: 'start' });
    });
    syncIf();
    show(Math.min(4, Math.max(1, state.steps[c.id] || 1)), false);
  }

  /* ---------- drafts: what a visitor typed survives moving between pages ---------- */
  function onDraft(e) {
    const t = e.target;
    if (!t || !t.closest || !t.closest('[data-form],[data-buy],[data-calc]')) return;
    if (t.type === 'radio') state.draft['r:' + t.name] = t.value;
    else if (t.id) state.draft[t.id] = t.type === 'checkbox' ? t.checked : t.value;
    if (t.getAttribute('aria-invalid') === 'true') setErr(t, '');
  }
  function applyDraft(root) {
    $$('input,select,textarea', root).forEach(el => {
      if (el.type === 'radio') { const v = state.draft['r:' + el.name]; if (v != null) el.checked = el.value === v; }
      else if (el.id && state.draft[el.id] != null) { if (el.type === 'checkbox') el.checked = !!state.draft[el.id]; else el.value = state.draft[el.id]; }
    });
  }

  /* ---------- routing ---------- */
  const HOME_TITLE = document.title;
  let view = 'home', curId = null, homeY = 0, navClick = false, lastLink = null;
  const clearShots = keep => $$('[data-shot]').forEach(el => { if (el !== keep) { el.style.viewTransitionName = ''; el.removeAttribute('data-shot'); } });
  const setShot = el => { if (el) { el.style.viewTransitionName = 'shot'; el.setAttribute('data-shot', ''); } };
  function parse() {
    let h = location.hash.slice(1);
    try { h = decodeURIComponent(h); } catch (e) {}
    const m = /^(car|buy)-([a-z0-9-]+)$/.exec(h);
    if (m && byId(m[2])) return { view: m[1], id: m[2] };
    return { view: 'home', sec: h };
  }
  function closeMenu() {
    const nav = $('#nav'), b = $('#menuBtn');
    nav.classList.remove('open'); b.setAttribute('aria-expanded', 'false'); b.textContent = 'Menu';
  }
  function route(firstRun) {
    const r = parse(), from = view, fromId = curId;
    const link = lastLink, wasNav = navClick;
    lastLink = null; navClick = false;
    closeMenu();
    if (r.view === 'home' && from === 'home') return;            /* the browser scrolls to the section itself */
    if (r.view === from && r.id === fromId && !firstRun) return;
    if (from === 'home') homeY = window.scrollY;
    const restore = !wasNav && from !== 'home' && r.view === 'home';

    const apply = () => {
      view = r.view; curId = r.id || null;
      document.body.dataset.view = view;
      $('#view-home').hidden = view !== 'home';
      $('#view-car').hidden = view !== 'car';
      $('#view-buy').hidden = view !== 'buy';
      if (view !== 'car') $('#view-car').innerHTML = '';
      if (view !== 'buy') $('#view-buy').innerHTML = '';
      if (view === 'car') renderCar(byId(r.id));
      else if (view === 'buy') renderBuy(byId(r.id));
      else document.title = HOME_TITLE;
      if (view === 'home') {
        const sec = r.sec && r.sec !== 'home' ? document.getElementById(r.sec) : null;
        if (restore) window.scrollTo({ top: homeY, behavior: 'instant' });
        else if (sec) sec.scrollIntoView({ behavior: 'instant', block: 'start' });
        else window.scrollTo({ top: 0, behavior: 'instant' });
      } else {
        window.scrollTo({ top: 0, behavior: 'instant' });
        if (!firstRun) { const h = $('#view-' + view + ' h1'); h && h.focus({ preventScroll: true }); }
      }
    };

    if (firstRun || reduce || !document.startViewTransition) { apply(); return; }

    /* the photo you clicked grows into the gallery, and shrinks back on the way home */
    let out = null;
    if (r.view === 'car' && link) {
      if (link.matches('.card')) out = $('img', link);
      else if (link.matches('#spotHit, #capBtn') && !slide && (spots()[spotI] || {}).photo === 1) out = $('#shots .shot.front img');
    }
    else if (from === 'car' && r.view === 'home' && galIdx === 0) out = $('#view-car [data-shot]');
    clearShots(out); setShot(out);
    let t;
    try {
      t = document.startViewTransition(() => {
        if (out && r.view === 'car') { out.style.viewTransitionName = ''; out.removeAttribute('data-shot'); }
        apply();
        if (from === 'car' && r.view === 'home' && out) setShot($('#grid .card[data-id="' + fromId + '"] .card-photo img'));
      });
    } catch (e) { apply(); return; }
    t.ready.catch(() => {});
    t.finished.catch(() => {}).then(() => { if (view === 'home') clearShots(null); });
  }

  /* ---------- page-wide events ---------- */
  function bindGlobal() {
    document.addEventListener('input', onDraft);
    document.addEventListener('change', onDraft);

    document.addEventListener('click', e => {
      const a = e.target.closest('a[href^="#"]');
      if (a) { lastLink = a; navClick = !a.hasAttribute('data-back'); }

      const body = e.target.closest('[data-body]');
      if (body) {
        state.filter = body.dataset.body; renderGrid();
        return;
      }
      const sp = e.target.closest('[data-spot]');
      if (sp) { hold(); showSpot(+sp.dataset.spot, true); return; }

      const topic = e.target.closest('[data-topic]');
      if (topic) {
        const f = $('#view-car form[data-form]'); if (!f) return;
        f.elements.topic.value = topic.dataset.topic; state.draft[f.elements.topic.id] = topic.dataset.topic; f._sync && f._sync();
        $('#view-car [data-leadblock]').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
        f.elements.name.focus({ preventScroll: true });
        return;
      }
      const jump = e.target.closest('[data-jump]');
      if (jump) { e.preventDefault(); const b = $('#view-car [data-calcblock]'); b && b.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); return; }

      const copy = e.target.closest('[data-copy]');
      if (copy) {
        const el = $('#view-car [data-vin]'), vin = el.textContent;
        const done = ok => { copy.textContent = ok ? 'Copied' : 'Selected, now press copy'; setTimeout(() => { copy.textContent = 'Copy VIN'; }, 2200); };
        const select = () => { const rg = document.createRange(); rg.selectNodeContents(el); const s = window.getSelection(); s.removeAllRanges(); s.addRange(rg); done(false); };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(vin).then(() => done(true), select); else select();
        return;
      }
      if (e.target.id === 'clearSearch') { state.q = ''; state.filter = 'All'; $('#q').value = ''; $('#heroQ').value = ''; renderGrid(); return; }
      if (e.target.id === 'lb' || e.target.id === 'lbX') { closeLb(); return; }
      if (e.target.id === 'lbP') { stepLb(-1); return; }
      if (e.target.id === 'lbN') { stepLb(1); return; }
    }, true);

    $('#filters').addEventListener('input', e => { if (e.target.id === 'q') { state.q = e.target.value; renderGrid(); } });
    $('#filters').addEventListener('change', e => { if (e.target.id === 'sort') { state.sort = e.target.value; renderGrid(); } });
    $('#heroSearch').addEventListener('submit', e => {
      e.preventDefault();
      state.q = $('#heroQ').value; state.filter = 'All'; $('#q').value = state.q; renderGrid(); toInventory();
    });

    $('#menuBtn').addEventListener('click', () => {
      const nav = $('#nav'), b = $('#menuBtn'), open = !nav.classList.contains('open');
      nav.classList.toggle('open', open); b.setAttribute('aria-expanded', String(open)); b.textContent = open ? 'Close' : 'Menu';
    });

    document.addEventListener('keydown', e => {
      if (!lb) return;
      if (e.key === 'Escape') closeLb();
      else if (e.key === 'ArrowRight') stepLb(1);
      else if (e.key === 'ArrowLeft') stepLb(-1);
      else if (e.key === 'Tab') {
        const els = $$('#lb button').filter(b => !b.hidden), i = els.indexOf(document.activeElement);
        e.preventDefault(); els[(i + (e.shiftKey ? -1 : 1) + els.length) % els.length].focus();
      }
    });
    window.addEventListener('hashchange', () => route(false));
    const top = $('.top'), onScroll = () => top.classList.toggle('scrolled', window.scrollY > 10);
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  }

  function renderContact() {
    const items = [];
    if (dealer.phone) items.push(`<li><b>Call or text</b><a href="tel:${esc(dealer.phone.replace(/[^\d+]/g, ''))}">${esc(dealer.phone)}</a></li>`);
    if (dealer.email) items.push(`<li><b>Email</b><a href="mailto:${esc(dealer.email)}">${esc(dealer.email)}</a></li>`);
    if (dealer.address) items.push(`<li><b>Visit</b>${esc(dealer.address)}</li>`);
    if (dealer.hours) items.push(`<li><b>Hours</b>${esc(dealer.hours)}</li>`);
    const ul = $('#contactList'); ul.innerHTML = items.join(''); ul.hidden = !items.length;
  }

  /* ---------- start ---------- */
  let started = false;
  function start(saved) {
    if (started) return; started = true;
    const hot = window.claude && window.claude.hot;
    const s = (saved && typeof saved === 'object' ? saved : null) || (hot && hot.data) || {};
    ['filter', 'q', 'sort', 'spot'].forEach(k => { if (typeof s[k] === 'string') state[k] = s[k]; });
    if (s.draft && typeof s.draft === 'object') state.draft = Object.assign({}, s.draft);
    if (s.steps && typeof s.steps === 'object') state.steps = Object.assign({}, s.steps);
    if (state.filter !== 'All' && !cars.some(c => c.body === state.filter)) state.filter = 'All';

    /* each part starts on its own, so one that fails can't leave the rest of the page dead */
    const safe = (f, ...a) => { try { f(...a); } catch (e) { console.error(e); } };
    safe(renderHero); safe(renderFilters); safe(renderGrid); safe(renderContact);
    safe(() => { $('#heroQ').value = state.q; });
    safe(() => { $('#homeCalc').innerHTML = calcHTML('hc-', 15000); bindCalc($('#homeCalc')); });
    safe(() => { $('#homeForm').innerHTML = formHTML('hf-', null); bindForm($('#homeForm')); applyDraft($('#homeForm')); $$('#homeForm form').forEach(f => f._sync && f._sync()); });
    safe(bindGlobal);
    safe(bindHero);
    safe(route, true);
    try { if (hot && typeof hot.snapshot === 'function') hot.snapshot(() => state); } catch (e) {}
  }
  const hot0 = window.claude && window.claude.hot;
  if (hot0 && typeof hot0.ready === 'function') { try { hot0.ready(start); } catch (e) {} setTimeout(() => start(null), 1200); }
  else start(null);
})();

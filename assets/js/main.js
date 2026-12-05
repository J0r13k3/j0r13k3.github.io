// Mobiel menu openen en sluiten
const toggle = document.querySelector('.nav-toggle');
if (toggle) {
  toggle.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', String(!open));
    document.body.classList.toggle('nav-open', !open);
  });
}

// Werk filteren op categorie
document.querySelectorAll('.filters').forEach((group) => {
  const grid = group.parentElement.querySelector('[data-filter-target]');
  if (!grid) return;
  group.addEventListener('click', (e) => {
    const btn = e.target.closest('.filter');
    if (!btn) return;
    group.querySelectorAll('.filter').forEach((b) => b.classList.toggle('is-active', b === btn));
    const f = btn.dataset.filter;
    grid.querySelectorAll('[data-cat]').forEach((card) => {
      card.hidden = f !== 'alle' && card.dataset.cat !== f;
    });
  });
});

// Contactformulier versturen zonder de pagina te verlaten (Formspree)
document.querySelectorAll('form[data-ajax]').forEach((form) => {
  const status = form.querySelector('.form-status');
  const button = form.querySelector('[type="submit"]');
  const thanks = form.parentElement.querySelector('.form-thanks');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    button.disabled = true;
    button.textContent = 'Bezig met versturen…';
    status.hidden = true;
    try {
      const res = await fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' },
      });
      if (!res.ok) throw new Error(res.status);
      form.hidden = true;
      form.parentElement.querySelector('h2').hidden = true;
      thanks.hidden = false;
    } catch (err) {
      status.hidden = false;
      status.textContent = 'Er ging iets mis bij het versturen. Probeer het nog eens, of mail me direct.';
      button.disabled = false;
      button.textContent = 'Versturen';
    }
  });
});

// Foto's in blogs ook laten vergroten
document.querySelectorAll('.post-cover img, .prose img').forEach((im) => {
  if (im.closest('a')) return;
  im.dataset.lb = 'blog';
  im.dataset.lbSrc = im.currentSrc || im.src;
  if (im.alt) im.dataset.lbAlt = im.alt;
});

// Vergrootvenster: klik op een illustratie om hem schermvullend te bekijken.
// Afbeeldingen met hetzelfde data-lb="groep" vormen samen een reeks waar je doorheen bladert of veegt.
// Een knop met data-lb-open="groep" (en eventueel data-lb-index) opent een reeks op een bepaalde plek.
(() => {
  const box = document.querySelector('.lightbox');
  if (!box) return;
  const img = box.querySelector('.lightbox__img');
  const title = box.querySelector('.lightbox__title');
  const link = box.querySelector('.lightbox__link');
  const count = box.querySelector('.lightbox__count');
  const prev = box.querySelector('.lightbox__prev');
  const next = box.querySelector('.lightbox__next');
  let items = [];
  let index = 0;
  let lastFocus = null;

  const itemsFor = (group) =>
    [...document.querySelectorAll(`[data-lb="${group}"]`)].filter((el) => !el.closest('[hidden]'));

  function show(i) {
    index = (i + items.length) % items.length;
    const it = items[index].dataset;
    img.classList.remove('is-loaded');
    img.onload = () => img.classList.add('is-loaded');
    img.src = it.lbSrc;
    img.alt = it.lbAlt || it.lbTitle || '';
    title.textContent = it.lbTitle || '';
    link.hidden = !it.lbLink;
    if (it.lbLink) link.href = it.lbLink;
    count.textContent = items.length > 1 ? `${index + 1} / ${items.length}` : '';
    prev.hidden = next.hidden = items.length < 2;
    // volgende en vorige alvast laden
    [index + 1, index - 1].forEach((j) => {
      const n = items[(j + items.length) % items.length];
      if (n) new Image().src = n.dataset.lbSrc;
    });
  }

  function open(group, i) {
    items = itemsFor(group);
    if (!items.length) return;
    lastFocus = document.activeElement;
    box.hidden = false;
    document.body.classList.add('lightbox-open');
    show(i);
    box.querySelector('.lightbox__close').focus();
  }

  function close() {
    box.hidden = true;
    document.body.classList.remove('lightbox-open');
    img.removeAttribute('src');
    if (lastFocus) lastFocus.focus();
  }

  document.addEventListener('click', (e) => {
    const opener = e.target.closest('[data-lb-open]');
    if (opener) {
      e.preventDefault();
      open(opener.dataset.lbOpen, Number(opener.dataset.lbIndex || 0));
      return;
    }
    const item = e.target.closest('[data-lb]');
    if (item && !box.contains(item)) {
      e.preventDefault();
      const group = item.dataset.lb;
      open(group, itemsFor(group).indexOf(item));
    }
  });

  box.querySelector('.lightbox__close').addEventListener('click', close);
  prev.addEventListener('click', () => show(index - 1));
  next.addEventListener('click', () => show(index + 1));
  // klik naast de afbeelding sluit het venster
  box.addEventListener('click', (e) => {
    if (e.target === box || e.target.classList.contains('lightbox__stage')) close();
  });

  document.addEventListener('keydown', (e) => {
    if (box.hidden) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowLeft') show(index - 1);
    else if (e.key === 'ArrowRight') show(index + 1);
    else if (e.key === 'Tab') {
      // focus binnen het venster houden
      const f = [...box.querySelectorAll('button, a[href]')].filter((el) => !el.hidden);
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  // vegen op een telefoon: links/rechts bladeren, omlaag sluiten
  let sx = 0, sy = 0;
  box.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  box.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - sx;
    const dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) show(index + (dx < 0 ? 1 : -1));
    else if (dy > 90 && Math.abs(dy) > Math.abs(dx)) close();
  });
})();

// Komt iemand via "Vraag naar deze print"? Vul het contactformulier of de mailknop alvast in.
(() => {
  const print = new URLSearchParams(location.search).get('print');
  if (!print) return;
  const zin = `Hoi Jorieke, ik heb interesse in een print van "${print}".`;
  const msg = document.querySelector('#cf-msg');
  if (msg && !msg.value) msg.value = zin + ' ';
  const topic = document.querySelector('#cf-topic');
  if (topic) topic.value = 'Een kunstwerk';
  document.querySelectorAll('a[href^="mailto:"]').forEach((a) => {
    if (a.closest('.form-card')) {
      a.href = a.href.split('?')[0] + '?subject=' + encodeURIComponent(`Print: ${print}`) + '&body=' + encodeURIComponent(zin);
    }
  });
})();


// Mobiel menu ook sluiten met Esc
document.addEventListener('keydown', (e) => {
  const t = document.querySelector('.nav-toggle');
  if (e.key === 'Escape' && document.body.classList.contains('nav-open') && t) {
    t.click();
    t.focus();
  }
});

// Bewegende illustraties: alleen spelen als ze in beeld zijn, niet bij "minder beweging",
// en met een knop om te pauzeren.
(() => {
  const videos = [...document.querySelectorAll('video.loop-video')];
  if (!videos.length) return;
  const rustig = window.matchMedia('(prefers-reduced-motion: reduce)');
  const gepauzeerd = new WeakSet();

  const knopVoor = (v) => v.closest('.hero__media, .werk-detail__img, .over-video')?.querySelector('[data-video-toggle]');
  const zetKnop = (v) => {
    const k = knopVoor(v);
    if (!k) return;
    const speelt = !v.paused;
    k.classList.toggle('is-paused', !speelt);
    k.setAttribute('aria-label', speelt ? 'Animatie pauzeren' : 'Animatie afspelen');
  };

  videos.forEach((v) => {
    v.addEventListener('play', () => zetKnop(v));
    v.addEventListener('pause', () => zetKnop(v));
    if (rustig.matches) { v.removeAttribute('autoplay'); v.pause(); gepauzeerd.add(v); }
    zetKnop(v);
    const k = knopVoor(v);
    if (k) k.addEventListener('click', () => {
      if (v.paused) { gepauzeerd.delete(v); v.play().catch(() => {}); }
      else { gepauzeerd.add(v); v.pause(); }
    });
  });

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((items) => {
      items.forEach(({ target: v, isIntersecting }) => {
        if (isIntersecting && !gepauzeerd.has(v)) v.play().catch(() => {});
        else if (!isIntersecting) v.pause();
      });
    }, { threshold: 0.2 });
    videos.forEach((v) => io.observe(v));
  }
})();

// Blog filteren op zoekwoord, onderwerp en trefwoord (ook via /blog/?zoek=...&onderwerp=...&woord=...)
(() => {
  const blog = document.querySelector('[data-blog]');
  if (!blog) return;
  const kaarten = [...blog.querySelectorAll('.post-grid .post-card')];
  const catKnoppen = [...blog.querySelectorAll('[data-blog-cat]')];
  const woordKnoppen = [...blog.querySelectorAll('[data-blog-woord]')];
  const status = blog.querySelector('[data-blog-status]');
  const leeg = blog.querySelector('[data-blog-leeg]');
  const zoekForm = blog.querySelector('[data-blog-zoek]');
  const zoekVeld = zoekForm?.querySelector('input');
  const params = new URLSearchParams(location.search);
  let cat = params.get('onderwerp') || '';
  let woord = params.get('woord') || '';
  let zoek = (params.get('zoek') || '').trim();
  if (!catKnoppen.some((b) => b.dataset.blogCat === cat)) cat = '';
  if (!woordKnoppen.some((b) => b.dataset.blogWoord === woord)) woord = '';
  const woordBox = blog.querySelector('[data-woorden-box]');
  if (woordBox && woord) woordBox.open = true; // alleen open als er al een woord gekozen is
  if (zoekVeld) zoekVeld.value = zoek;

  // Zonder accenten en hoofdletters vergelijken (één = een, café = cafe)
  const plat = (t) => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’‘`]/g, "'");
  kaarten.forEach((k) => { k._zoek = plat(k.dataset.zoek || ''); });

  // De volledige tekst van alle blogs wordt pas geladen als iemand gaat zoeken
  let volledig = null;
  const laadTekst = () => {
    if (volledig) return volledig;
    volledig = fetch(blog.dataset.zoekindex).then((r) => r.json()).then((lijst) => {
      const per = new Map(lijst.map((x) => [x.url, plat(x.tekst)]));
      kaarten.forEach((k) => { k._zoek += ' ' + (per.get(k.dataset.url) || ''); });
    }).catch(() => {});
    return volledig;
  };

  const esc = (t) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const naam = (lijst, attr, waarde) => {
    const b = lijst.find((x) => x.dataset[attr] === waarde);
    return b ? b.firstChild.textContent.trim() : '';
  };

  const toon = () => {
    const termen = plat(zoek).split(/\s+/).filter(Boolean);
    let n = 0;
    kaarten.forEach((k) => {
      const ok = (!cat || k.dataset.categorie === cat)
        && (!woord || k.dataset.woorden.split(' ').includes(woord))
        && termen.every((t) => k._zoek.includes(t));
      k.hidden = !ok;
      if (ok) n++;
    });
    catKnoppen.forEach((b) => b.classList.toggle('is-active', b.dataset.blogCat === cat));
    woordKnoppen.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.blogWoord === woord)));
    leeg.hidden = n > 0;
    if (cat || woord || zoek) {
      const delen = [];
      if (zoek) delen.push(`met <strong>‘${esc(zoek)}’</strong>`);
      if (cat) delen.push(`in <strong>${naam(catKnoppen, 'blogCat', cat)}</strong>`);
      if (woord) delen.push(`over <strong>${naam(woordKnoppen, 'blogWoord', woord)}</strong>`);
      status.innerHTML = `${n} ${n === 1 ? 'blog' : 'blogs'} ${delen.join(' ')} <button type="button" class="blog-status__reset" data-blog-reset>Toon alles &times;</button>`;
      status.hidden = false;
    } else {
      status.hidden = true;
    }
    const q = new URLSearchParams();
    if (zoek) q.set('zoek', zoek);
    if (cat) q.set('onderwerp', cat);
    if (woord) q.set('woord', woord);
    history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q : ''));
  };

  catKnoppen.forEach((b) => b.addEventListener('click', () => { cat = b.dataset.blogCat; toon(); }));
  woordKnoppen.forEach((b) => b.addEventListener('click', () => { woord = woord === b.dataset.blogWoord ? '' : b.dataset.blogWoord; toon(); }));
  blog.addEventListener('click', (e) => {
    if (!e.target.closest('[data-blog-reset]')) return;
    cat = ''; woord = ''; zoek = '';
    if (zoekVeld) zoekVeld.value = '';
    toon();
  });
  if (zoekVeld) {
    let wacht;
    zoekVeld.addEventListener('focus', laadTekst, { once: true });
    zoekVeld.addEventListener('input', () => {
      clearTimeout(wacht);
      if (zoekVeld.value.trim() && woordBox && !woord) woordBox.open = false;
      wacht = setTimeout(() => { zoek = zoekVeld.value.trim(); laadTekst().then(toon); }, 150);
    });
    zoekForm.addEventListener('submit', (e) => {
      e.preventDefault();
      zoek = zoekVeld.value.trim();
      laadTekst().then(() => { toon(); status.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });
      if (window.matchMedia('(max-width: 600px)').matches) zoekVeld.blur();
    });
  }
  if (zoek) laadTekst().then(toon); else toon();
})();

// Illustraties die pas bewegen als je erop klikt (nog een keer klikken = stoppen).
document.querySelectorAll('[data-klik-video]').forEach((box) => {
  const v = box.querySelector('video');
  const knop = box.querySelector('[data-klik-knop]');
  const titel = knop.getAttribute('aria-label').replace(/^Laat /, '').replace(/ bewegen$/, '');
  const zet = () => {
    const speelt = !v.paused;
    box.classList.toggle('is-playing', speelt);
    knop.setAttribute('aria-pressed', String(speelt));
    knop.setAttribute('aria-label', speelt ? `Stop de beweging van ${titel}` : `Laat ${titel} bewegen`);
  };
  knop.addEventListener('click', () => {
    if (v.paused) {
      // er speelt er steeds maar één tegelijk
      document.querySelectorAll('[data-klik-video] video').forEach((ander) => { if (ander !== v) ander.pause(); });
      box.classList.add('is-loading');
      v.play().catch(() => {}).finally(() => box.classList.remove('is-loading'));
    } else {
      v.pause();
    }
  });
  v.addEventListener('play', zet);
  v.addEventListener('pause', zet);
  // stoppen als hij uit beeld scrolt
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => { if (!e.isIntersecting && !v.paused) v.pause(); }, { threshold: 0 }).observe(box);
  }
});

// "Welk verhaal past bij jou?" — vragen en uitkomsten staan in _data/verhaal-quiz.yml
(() => {
  const root = document.querySelector('[data-quiz]');
  const dataEl = document.getElementById('quiz-data');
  if (!root || !dataEl) return;
  const data = JSON.parse(dataEl.textContent);
  const verhalen = Object.fromEntries(data.verhalen.map((v) => [v.slug, v]));

  const $ = (sel) => root.querySelector(sel);
  const questions = $('[data-quiz-questions]');
  const result = $('[data-quiz-result]');
  const dots = [...root.querySelectorAll('.quiz__dots li')];
  let antwoorden = [];
  let stap = 0;

  function toonVraag() {
    const v = data.vragen[stap];
    $('[data-quiz-step]').textContent = `Vraag ${stap + 1} van ${data.vragen.length}`;
    dots.forEach((d, i) => {
      d.classList.toggle('is-done', i < stap);
      d.classList.toggle('is-now', i === stap);
    });
    $('[data-quiz-back]').hidden = stap === 0;
    const kop = $('[data-quiz-question]');
    kop.textContent = v.vraag;
    const box = $('[data-quiz-answers]');
    box.innerHTML = '';
    box.classList.toggle('quiz__answers--many', v.antwoorden.length > 4);
    v.antwoorden.forEach((a, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'quiz__answer' + (antwoorden[stap] === i ? ' is-chosen' : '');
      b.textContent = a.tekst;
      b.addEventListener('click', () => kies(i));
      box.appendChild(b);
    });
    questions.classList.remove('is-fading');
    kop.focus({ preventScroll: true });
  }

  function kies(i) {
    antwoorden[stap] = i;
    questions.classList.add('is-fading');
    setTimeout(() => {
      if (stap < data.vragen.length - 1) {
        stap += 1;
        toonVraag();
      } else {
        toonUitkomst(bereken(), false);
      }
    }, 220);
  }

  function bereken() {
    const score = {};
    data.verhalen.forEach((v) => (score[v.slug] = 0));
    antwoorden.forEach((a, i) => {
      const punten = data.vragen[i].antwoorden[a].punten || {};
      Object.entries(punten).forEach(([slug, p]) => {
        if (slug in score) score[slug] += p;
      });
    });
    const hoogste = Math.max(...Object.values(score));
    const kandidaten = Object.keys(score).filter((s) => score[s] === hoogste);
    // Gelijkspel: het antwoord op de eerste vraag ("wat heb je nodig") geeft de doorslag
    const eerste = Object.keys(data.vragen[0].antwoorden[antwoorden[0]].punten || {});
    return eerste.find((s) => kandidaten.includes(s)) || kandidaten[0];
  }

  function toonUitkomst(slug, gedeeld) {
    const v = verhalen[slug];
    if (!v) return;
    questions.hidden = true;
    result.hidden = false;
    $('[data-r-img]').src = v.img;
    $('[data-r-img]').alt = `${v.titel}, aquarel-illustratie`;
    $('[data-r-title]').textContent = v.titel;
    $('[data-r-why]').textContent = data.uitkomsten[slug] || '';
    $('[data-r-intro]').textContent = v.intro || '';
    $('[data-r-link]').href = v.url;
    const print = $('[data-r-print]');
    if (v.print) {
      print.href = v.print;
      print.textContent = 'Bestel de print';
    } else {
      print.href = `${data.contact}?print=${encodeURIComponent(v.titel)}`;
      print.textContent = 'Vraag naar deze print';
    }
    $('.quiz__after').hidden = gedeeld;
    $('[data-quiz-shared-note]').hidden = !gedeeld;
    const url = new URL(location.href);
    url.searchParams.set('verhaal', slug);
    history.replaceState(null, '', url);
    result.scrollIntoView({ behavior: 'smooth', block: 'start' });
    $('[data-r-title]').focus({ preventScroll: true });
  }

  function opnieuw() {
    antwoorden = [];
    stap = 0;
    result.hidden = true;
    questions.hidden = false;
    $('.quiz__copied').textContent = '';
    const url = new URL(location.href);
    url.searchParams.delete('verhaal');
    history.replaceState(null, '', url);
    toonVraag();
    root.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  $('[data-quiz-back]').addEventListener('click', () => {
    if (stap > 0) {
      stap -= 1;
      toonVraag();
    }
  });
  root.querySelectorAll('[data-quiz-again]').forEach((b) => b.addEventListener('click', opnieuw));

  $('[data-quiz-share]').addEventListener('click', async () => {
    const titel = $('[data-r-title]').textContent;
    const tekst = `Mijn verhaal is "${titel}". Welk verhaal van Art by Jorieke past bij jou?`;
    const link = location.href;
    if (navigator.share) {
      try { await navigator.share({ title: 'Welk verhaal past bij jou?', text: tekst, url: link }); } catch (e) { /* geannuleerd */ }
      return;
    }
    try {
      await navigator.clipboard.writeText(`${tekst} ${link}`);
      $('.quiz__copied').textContent = 'De link is gekopieerd. Plak hem waar je wilt!';
    } catch (e) {
      $('.quiz__copied').textContent = link;
    }
  });

  root.hidden = false;
  const gedeeld = new URLSearchParams(location.search).get('verhaal');
  if (gedeeld && verhalen[gedeeld]) {
    toonUitkomst(gedeeld, true);
  } else {
    toonVraag();
  }
})();

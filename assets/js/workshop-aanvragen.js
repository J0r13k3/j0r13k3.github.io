// Aanvraagformulier voor workshops (/workshops/aanvragen/)
// Vooraf invullen kan via het adres: ?workshop=folklore&waar=atelier|locatie|gepland|inhuren&datum=Zaterdag 14 maart
(() => {
  const form = document.getElementById('workshopformulier');
  if (!form) return;
  const q = new URLSearchParams(location.search);
  // Zonder geplande dag gaan oude links naar het aanmeldformulier
  if (q.get('waar') === 'gepland' && !form.querySelector('input[data-id="gepland"]')) {
    location.replace(`../aanmelden/${q.get('workshop') ? `?workshop=${encodeURIComponent(q.get('workshop'))}` : ''}`);
    return;
  }
  const veld = (id) => form.querySelector(`#wa-${id}`);
  const fout = form.querySelector('.cf-error');
  const knop = form.querySelector('.cf-submit');
  const kies = (naam, id) => {
    const r = [...form.querySelectorAll(`input[name="${naam}"]`)].find((x) => x.dataset.id === id);
    if (r) r.checked = true;
  };
  const waar = () => form.querySelector('input[name="waar"]:checked').dataset.id;

  // Alleen de vragen tonen die bij de keuze passen
  const pasAan = () => form.querySelectorAll('[data-bij]').forEach((el) => {
    el.hidden = !el.dataset.bij.split(' ').includes(waar());
  });

  if (q.get('workshop')) kies('workshop', q.get('workshop'));
  if (q.get('waar')) kies('waar', q.get('waar'));
  const dag = veld('dag');
  if (dag && q.get('datum')) {
    const optie = [...dag.options].find((o) => o.dataset.datum === q.get('datum') && (!q.get('workshop') || o.dataset.workshop === q.get('workshop')));
    if (optie) { optie.selected = true; kies('waar', 'gepland'); }
  }
  // Een geplande dag hoort bij één workshop
  const volgDag = () => { if (dag && waar() === 'gepland') kies('workshop', dag.selectedOptions[0].dataset.workshop); };
  if (dag) dag.addEventListener('change', volgDag);
  form.querySelectorAll('input[name="waar"]').forEach((r) => r.addEventListener('change', () => { pasAan(); if (r.dataset.id === 'gepland') volgDag(); }));
  pasAan();

  const toonFout = (tekst, el) => {
    fout.textContent = tekst;
    fout.hidden = false;
    if (el) { el.setAttribute('aria-invalid', 'true'); el.focus(); }
    return false;
  };
  form.addEventListener('input', (e) => { e.target.removeAttribute('aria-invalid'); fout.hidden = true; });

  const controleer = () => {
    const n = veld('aantal').value.trim();
    if (!form.querySelector('input[name="workshop"]:checked')) return toonFout('Kies eerst een workshop.', form.querySelector('input[name="workshop"]'));
    if (!/^[1-9]\d*$/.test(n)) return toonFout('Vul in met hoeveel personen je komt. Een schatting is ook goed.', veld('aantal'));
    if (waar() === 'atelier' && +n > 4) return toonFout('In het atelier passen 4 personen. Kies "Op locatie" voor een grotere groep.', veld('aantal'));
    if (waar() === 'locatie' && +n < 5) return toonFout('Op locatie kan vanaf 5 personen. Met minder ben je welkom in het atelier.', veld('aantal'));
    if (waar() === 'inhuren' && !veld('org').value.trim()) return toonFout('Vul de naam van je school of organisatie in.', veld('org'));
    if (!veld('naam').value.trim()) return toonFout('Vul je naam in.', veld('naam'));
    if (!veld('email').value.trim() || !veld('email').checkValidity()) return toonFout('Vul een geldig e-mailadres in, zodat ik je kan antwoorden.', veld('email'));
    const akkoord = form.querySelector('input[name="toestemming"]');
    if (!akkoord.checked) return toonFout('Vink aan dat ik je gegevens mag gebruiken om te reageren.', akkoord);
    return true;
  };
  const klaar = () => {
    const k = document.getElementById('wa-klaar');
    form.hidden = true;
    k.hidden = false;
    k.scrollIntoView({ block: 'center' });
    k.focus({ preventScroll: true });
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (form.querySelector('.cf-honey').value) { klaar(); return; }
    if (!controleer()) return;
    const data = new FormData(form);
    form.querySelectorAll('[data-bij][hidden] [name]').forEach((x) => data.delete(x.name));
    ['wanneer', 'plaats', 'telefoon', 'bericht'].forEach((x) => { if (!data.get(x)) data.delete(x); });
    data.set('_subject', `Workshopaanvraag via Art by Jorieke: ${data.get('workshop')} - ${data.get('naam')}`);
    knop.disabled = true;
    knop.classList.add('is-busy');
    try {
      const res = await fetch(form.action, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
      if (!res.ok) {
        const a = await res.json().catch(() => ({}));
        throw new Error((a.errors && a.errors.map((x) => x.message).join(', ')) || a.error || `status ${res.status}`);
      }
      klaar();
    } catch (err) {
      const link = document.createElement('a');
      link.href = `mailto:${form.dataset.email}`;
      link.textContent = form.dataset.email;
      fout.textContent = 'Het versturen lukte niet. Probeer het nog eens, of mail me direct via ';
      fout.append(link, `. (${err.message})`);
      fout.hidden = false;
      knop.disabled = false;
      knop.classList.remove('is-busy');
    }
  });
})();

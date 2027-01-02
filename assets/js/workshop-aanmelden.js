// Aanmeldformulier voor workshops zonder vaste datum (/workshops/aanmelden/)
// Vooraf invullen kan via het adres: ?workshop=folklore
(() => {
  const form = document.getElementById('aanmeldformulier');
  if (!form) return;
  const veld = (id) => form.querySelector(`#am-${id}`);
  const fout = form.querySelector('.cf-error');
  const knop = form.querySelector('.cf-submit');
  const keuzes = [...form.querySelectorAll('input[name="workshop"]')];
  const vooraf = keuzes.find((x) => x.dataset.id === new URLSearchParams(location.search).get('workshop'));
  if (vooraf) vooraf.checked = true;

  const toonFout = (tekst, el) => {
    fout.textContent = tekst;
    fout.hidden = false;
    el.setAttribute('aria-invalid', 'true');
    el.focus();
    return false;
  };
  form.addEventListener('input', () => {
    form.querySelectorAll('[aria-invalid]').forEach((x) => x.removeAttribute('aria-invalid'));
    fout.hidden = true;
  });
  const controleer = () => {
    if (!keuzes.some((x) => x.checked)) return toonFout('Kies minstens één workshop.', keuzes[0]);
    if (!veld('naam').value.trim()) return toonFout('Vul je naam in.', veld('naam'));
    if (!veld('email').value.trim() || !veld('email').checkValidity()) return toonFout('Vul een geldig e-mailadres in, zodat ik je de data kan sturen.', veld('email'));
    if (!/^[1-9]\d*$/.test(veld('aantal').value.trim())) return toonFout('Vul in met hoeveel personen je komt.', veld('aantal'));
    return true;
  };
  const klaar = () => {
    const k = document.getElementById('am-klaar');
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
    const gekozen = keuzes.filter((x) => x.checked).map((x) => x.value).join(', ');
    data.set('workshop', gekozen);
    if (!data.get('dagen')) data.delete('dagen');
    data.set('_subject', `Aanmelding workshop via ${form.dataset.bron}: ${gekozen} - ${data.get('naam')}`);
    knop.disabled = true;
    knop.classList.add('is-busy');
    try {
      const res = await fetch(form.action, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error(`status ${res.status}`);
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

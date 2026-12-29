(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const screens = ['setup-screen','pass-screen','reveal-screen','done-screen'];
  const state = { players: [], index: 0, revealed: false, confirmAction: null };
  const assets = { explorer: './assets/esploratore.png', guardian: './assets/guardiano.png' };

  function guardianCount(total) {
    if (!Number.isInteger(total) || total < 2) throw new RangeError('Numero partecipanti non valido');
    return Math.max(1, Math.min(total - 1, Math.round(total * 7 / 25)));
  }
  function secureIndex(max) {
    if (!Number.isInteger(max) || max < 1 || max > 0x100000000) throw new RangeError('Limite casuale non valido');
    if (!globalThis.crypto?.getRandomValues) throw new Error('Generatore casuale sicuro non disponibile su questo dispositivo.');
    const range = 0x100000000;
    const limit = Math.floor(range / max) * max;
    const value = new Uint32Array(1);
    do { crypto.getRandomValues(value); } while (value[0] >= limit);
    return value[0] % max;
  }
  function shuffleSecure(items) {
    const result = items.slice();
    for (let i = result.length - 1; i > 0; i--) {
      const j = secureIndex(i + 1);
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }
  function createDistribution(names) {
    const total = names.length;
    const guardians = guardianCount(total);
    const roles = shuffleSecure([
      ...Array(total - guardians).fill('explorer'),
      ...Array(guardians).fill('guardian')
    ]);
    return names.map((name, index) => ({ id: index, name, faction: roles[index] }));
  }
  function showScreen(id) {
    for (const screen of screens) $(screen).hidden = screen !== id;
    window.scrollTo({ top: 0, behavior: 'instant' });
  }
  function counts(total) {
    const guardians = guardianCount(total);
    return { explorers: total - guardians, guardians };
  }
  function updatePreview() {
    const total = Number($('player-count').value);
    const c = counts(total);
    $('distribution-preview').replaceChildren();
    const items = [
      { label: 'Esploratori', value: c.explorers, kind: 'explorer' },
      { label: 'Guardiani', value: c.guardians, kind: 'guard' }
    ];
    for (const item of items) {
      const chip = document.createElement('div');
      chip.className = 'count-chip';
      const dot = document.createElement('span');
      dot.className = 'chip-dot' + (item.kind === 'guard' ? ' guard' : '');
      const label = document.createElement('span');
      label.textContent = item.label;
      const number = document.createElement('b');
      number.textContent = String(item.value);
      chip.append(dot, label, number);
      $('distribution-preview').append(chip);
    }
  }
  function getNames() {
    const total = Number($('player-count').value);
    const entered = $('player-names').value.split(/\r?\n/).map(x => x.trim()).filter(Boolean);
    return Array.from({ length: total }, (_, i) => entered[i] || `Giocatore ${i + 1}`);
  }
  function updateProgress() {
    const total = state.players.length;
    const current = state.index + 1;
    $('progress-label').textContent = `PARTECIPANTE ${current} DI ${total}`;
    $('progress-bar').style.width = `${(state.index / total) * 100}%`;
    $('pass-title').textContent = state.players[state.index].name;
    $('pass-name').textContent = state.players[state.index].name;
    $('ready-button').disabled = false;
  }
  function begin() {
    const names = getNames();
    state.players = createDistribution(names);
    state.index = 0;
    state.revealed = false;
    history.replaceState(null, '', location.pathname);
    updateProgress();
    showScreen('pass-screen');
  }
  function reveal() {
    if (state.revealed || !state.players[state.index]) return;
    state.revealed = true;
    const player = state.players[state.index];
    const isGuardian = player.faction === 'guardian';
    const name = isGuardian ? 'Guardiano' : 'Esploratore';
    const image = $('faction-image');
    $('faction-name').textContent = name;
    $('fallback-name').textContent = name;
    $('reveal-title').textContent = `La tua fazione, ${player.name}`;
    $('reveal-counter').textContent = `PARTECIPANTE ${state.index + 1} DI ${state.players.length}`;
    $('card-fallback').hidden = false;
    image.hidden = true;
    image.onload = () => { if (state.revealed) { image.hidden = false; $('card-fallback').hidden = true; } };
    image.onerror = () => { image.hidden = true; $('card-fallback').hidden = false; };
    image.src = assets[isGuardian ? 'guardian' : 'explorer'];
    showScreen('reveal-screen');
    $('hide-button').focus({ preventScroll: true });
  }
  function hideCard() {
    if (!state.revealed) return;
    state.revealed = false;
    const image = $('faction-image');
    image.onload = null;
    image.onerror = null;
    image.removeAttribute('src');
    image.hidden = true;
    $('faction-name').textContent = '';
    $('fallback-name').textContent = '';
    $('reveal-title').textContent = 'La tua carta';
    $('card-fallback').hidden = false;
    state.index += 1;
    if (state.index >= state.players.length) {
      state.players = [];
      state.index = 0;
      showScreen('done-screen');
    } else {
      updateProgress();
      showScreen('pass-screen');
    }
    $('ready-button').focus({ preventScroll: true });
  }
  function askConfirm(message, action) {
    $('confirm-message').textContent = message;
    state.confirmAction = action;
    $('confirm-dialog').hidden = false;
    $('confirm-cancel').focus();
  }
  function closeConfirm() {
    $('confirm-dialog').hidden = true;
    state.confirmAction = null;
  }
  function resetToSetup() {
    state.players = [];
    state.index = 0;
    state.revealed = false;
    const image = $('faction-image');
    image.onload = null; image.onerror = null; image.removeAttribute('src'); image.hidden = true;
    $('faction-name').textContent = ''; $('fallback-name').textContent = '';
    showScreen('setup-screen');
  }
  function populateCounts() {
    const select = $('player-count');
    for (let n = 5; n <= 25; n++) {
      const option = document.createElement('option');
      option.value = String(n); option.textContent = String(n);
      select.append(option);
    }
    select.value = '25';
    updatePreview();
  }
  $('player-count').addEventListener('change', updatePreview);
  $('start-button').addEventListener('click', begin);
  $('ready-button').addEventListener('click', reveal);
  $('hide-button').addEventListener('click', hideCard);
  const goHome = () => askConfirm('La distribuzione corrente verrà cancellata. Vuoi tornare alla schermata iniziale?', resetToSetup);\n  $('home-button').addEventListener('click', goHome);\n  $('home-button-reveal').addEventListener('click', goHome);
  $('restart-button').addEventListener('click', () => askConfirm('La partita è terminata. Vuoi generare una nuova distribuzione casuale?', resetToSetup));
  $('confirm-cancel').addEventListener('click', closeConfirm);
  $('confirm-accept').addEventListener('click', () => { const action = state.confirmAction; closeConfirm(); action?.(); });
  $('confirm-dialog').addEventListener('click', e => { if (e.target === $('confirm-dialog')) closeConfirm(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('confirm-dialog').hidden) closeConfirm(); });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && state.revealed) {
      // Remove the secret immediately when the app is backgrounded or the tab is obscured.
      hideCard();
    }
  });
  window.addEventListener('pagehide', () => {
    state.players = [];
    state.revealed = false;
  });
  populateCounts();

  // Pure helpers are exposed only when the explicit local test flag is present.
  if (new URLSearchParams(location.search).has('test')) {
    window.__ULTIMO_TESORO_TEST__ = Object.freeze({ guardianCount, createDistribution, shuffleSecure });
  }
})();
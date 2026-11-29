(() => {
  const demos = (window.PROJECT_DEMOS = window.PROJECT_DEMOS || Object.create(null));
  const el = (t, c, k) => { const n = document.createElement(t); if (c != null) n.textContent = c; if (k) n.className = k; return n; };
  const btn = (p, l, fn) => { const b = el('button', l); b.type = 'button'; b.addEventListener('click', fn); p.append(b); return b; };

  // 1. BestCam — Viseur iOS mains libres
  demos['bestcam-cam-ra-ios-mains-libres-d-clenchement-vocal'] = root => {
    const sec = el('section');
    sec.append(el('h2', 'BestCam — Viseur Vocal iOS'));
    const shell = el('div', null, 'app-shell');
    const top = el('div', null, 'app-topbar');
    const modeBadge = el('span', 'PHOTO HDR', 'app-badge on');
    const voiceBadge = el('span', '🎙️ Écoute On-Device : "Capture"', 'app-badge');
    top.append(modeBadge, voiceBadge);

    const vf = el('div', null, 'app-screen');
    vf.style.minHeight = '11rem';
    vf.style.placeItems = 'center';
    vf.style.textAlign = 'center';
    const vfText = el('div', '┌─────────────────────────┐\n│   +   VISÉE 16:9   +    │\n│  Dites "Capture" / "Go" │\n└─────────────────────────┘');
    vfText.style.whiteSpace = 'pre';
    vf.append(vfText);

    const bar = el('div', null, 'workflow-controls');
    let mode = 'Photo HDR';
    ['Photo HDR', 'Vidéo 4K', 'Rafale 10×'].forEach(m => {
      btn(bar, m, () => { mode = m; modeBadge.textContent = m.toUpperCase(); });
    });

    const gallery = el('div', null, 'app-grid-tiles');
    let shots = 0;
    const capture = trigger => {
      shots++;
      const tile = el('div', null, 'app-tile active');
      tile.append(el('strong', `IMG_${String(shots).padStart(3, '0')}`), el('span', `${mode} · ${trigger}`));
      gallery.prepend(tile);
      vfText.textContent = `● CAPTURE #${shots} (${mode})\nDéclencheur : ${trigger}\nEnregistrée dans Pellicule`;
    };
    btn(bar, '🎙️ Simuler "Capture"', () => capture('Voix: "Capture"'));
    btn(bar, '🎙️ Simuler "Action"', () => capture('Voix: "Action"'));

    shell.append(top, vf, bar, gallery);
    sec.append(shell);
    root.append(sec);
  };

  // 2. HideCam — Camouflage 2048 jouable + Coffre-fort
  demos['hidecam-stealthrecorder-cam-ra-furtive-coffre-fort-s-curis-ios'] = root => {
    const sec = el('section');
    sec.append(el('h2', 'HideCam — Façade 2048 & Coffre Furtif'));
    const shell = el('div', null, 'app-shell');
    const top = el('div', null, 'app-topbar');
    const scoreEl = el('span', '2048 · Score: 0', 'app-badge');
    const recEl = el('span', '○ VEILLE', 'app-badge');
    top.append(scoreEl, recEl);

    let grid = [2, 0, 2, 0, 0, 4, 0, 0, 0, 0, 2, 0, 0, 0, 0, 0];
    let score = 0;
    let rec = false;
    const board = el('div', null, 'app-grid-4');
    const renderGrid = () => {
      board.replaceChildren(...grid.map(v => {
        const c = el('div', v ? String(v) : '', 'app-cell-2048');
        c.dataset.v = String(v);
        return c;
      }));
      scoreEl.textContent = `2048 · Score: ${score}`;
    };
    const slideRow = row => {
      const f = row.filter(Boolean);
      for (let i = 0; i < f.length - 1; i++) {
        if (f[i] === f[i + 1]) { f[i] *= 2; score += f[i]; f.splice(i + 1, 1); }
      }
      while (f.length < 4) f.push(0);
      return f;
    };
    const move = dir => {
      for (let r = 0; r < 4; r++) {
        const row = [0, 1, 2, 3].map(c => dir === 'L' ? grid[r * 4 + c] : grid[r * 4 + (3 - c)]);
        const next = slideRow(row);
        for (let c = 0; c < 4; c++) grid[dir === 'L' ? r * 4 + c : r * 4 + (3 - c)] = next[c];
      }
      const empty = grid.map((v, i) => v === 0 ? i : -1).filter(i => i >= 0);
      if (empty.length) grid[empty[Math.floor(Math.random() * empty.length)]] = 2;
      renderGrid();
    };

    const bar = el('div', null, 'workflow-controls');
    btn(bar, '← Glisser Gauche', () => move('L'));
    btn(bar, '→ Glisser Droite', () => move('R'));
    btn(bar, '● Basculer Capture Furtive', () => {
      rec = !rec;
      recEl.textContent = rec ? '● REC HEVC (Furtif)' : '○ VEILLE';
      recEl.classList.toggle('on', rec);
    });
    renderGrid();
    shell.append(top, board, bar);
    sec.append(shell);
    root.append(sec);
  };

  // 3. Guardian-Phone (OffGrid) — Boussole + SOS + Fiche ICE
  demos['guardian-phone-offgrid-assistant-de-survie-s-curit-hors-ligne-ios'] = root => {
    const sec = el('section');
    sec.append(el('h2', 'Guardian-Phone — Console OffGrid'));
    const shell = el('div', null, 'app-shell');
    const top = el('div', null, 'app-topbar');
    const sosBadge = el('span', 'BALISE SOS : PRÊTE', 'app-badge');
    top.append(el('span', 'HORS-LIGNE · GPS ACTIF', 'app-badge on'), sosBadge);

    const screen = el('div', null, 'app-screen');
    const compass = el('div', '🧭 Azimut : 312° NO · 48.6921° N, 6.1844° E');
    const morse = el('div', 'Signal optique : ··· --- ··· (En attente)');
    const ice = el('div', '🩺 Fiche ICE : Groupe O+ · Allergie : Aucune · Contact : +33 6 00 00 00 00');
    screen.append(compass, morse, ice);

    let sosTimer = null;
    const bar = el('div', null, 'workflow-controls');
    btn(bar, '↻ Calibrer Cap', () => {
      const deg = Math.floor(Math.random() * 360);
      compass.textContent = `🧭 Azimut : ${deg}° · 48.6921° N, 6.1844° E`;
    });
    btn(bar, '🔦 Activer / Stopper SOS', () => {
      if (sosTimer) {
        clearInterval(sosTimer); sosTimer = null;
        sosBadge.textContent = 'BALISE SOS : ARRÊTÉE'; sosBadge.classList.remove('on');
        screen.style.borderColor = '#2d3732';
      } else {
        sosBadge.textContent = '● SOS ACTIF'; sosBadge.classList.add('on');
        let on = false;
        sosTimer = setInterval(() => {
          on = !on;
          screen.style.borderColor = on ? '#ef4444' : '#2d3732';
          morse.textContent = on ? '⚡ FLASH SOS : ··· --- ··· (ÉMISSION)' : 'Signal optique : ··· --- ···';
        }, 450);
      }
    });
    shell.append(top, screen, bar);
    sec.append(shell);
    root.append(sec);
  };

  // 4. PatchGuard — Popup Extension Manifest V3
  demos['patchguard-d-tecteur-d-exploits-cve-navigateur'] = root => {
    const sec = el('section');
    sec.append(el('h2', 'PatchGuard — Extension Navigateur MV3'));
    const shell = el('div', null, 'app-shell');
    const top = el('div', null, 'app-topbar');
    const statusBadge = el('span', '🛡️ PROTECTION ACTIVE', 'app-badge on');
    top.append(el('span', 'Manifest V3 · Zero-Day Shield', 'app-badge'), statusBadge);

    const input = el('input');
    input.type = 'text';
    input.value = 'eval(atob("YWxlcnQoMSk=")) // __proto__';
    const log = el('div', null, 'app-screen');
    const scan = () => {
      const v = input.value;
      const hits = [];
      if (/eval\(|Function\(/i.test(v)) hits.push('⛔ BLOQUÉ : Exécution dynamique eval()');
      if (/atob\(|fromCharCode/i.test(v)) hits.push('⚠️ ALERTE : Décodage Base64 suspect');
      if (/__proto__|prototype/i.test(v)) hits.push('⛔ CRITIQUE : Prototype Pollution (CVE)');
      log.textContent = hits.length ? hits.join('\n') : '✅ Script sain — aucune signature détectée.';
      log.style.whiteSpace = 'pre-line';
      statusBadge.textContent = hits.length ? `🛡️ ${hits.length} MENACE(S) BLOQUÉE(S)` : '🛡️ PAGE SAINE';
    };
    const bar = el('div', null, 'workflow-controls');
    bar.append(input);
    btn(bar, 'Inspecter Charge Utile', scan);
    scan();
    shell.append(top, bar, log);
    sec.append(shell);
    root.append(sec);
  };

  // 5. LedCheat Pro — Clavier LED animé
  demos['ledcheat-pro-contr-leur-clavier-led-polyvalent'] = root => {
    const sec = el('section');
    sec.append(el('h2', 'LedCheat Pro — Contrôleur LED Clavier'));
    const shell = el('div', null, 'app-shell');
    const ledRow = el('div', null, 'app-led-row');
    const mkLed = name => {
      const box = el('div', null, 'app-led');
      box.append(el('span', null, 'app-led-dot'), el('span', name));
      ledRow.append(box);
      return box;
    };
    const leds = [mkLed('CAPS LOCK'), mkLed('NUM LOCK'), mkLed('SCROLL LOCK')];
    const setLeds = state => leds.forEach((l, i) => l.classList.toggle('on', Boolean(state[i])));

    let timer = null, step = 0;
    const startMode = mode => {
      if (timer) clearInterval(timer);
      timer = setInterval(() => {
        step++;
        if (mode === 'chaser') setLeds([step % 3 === 0, step % 3 === 1, step % 3 === 2]);
        else if (mode === 'vu') { const n = (step % 3) + 1; setLeds([n >= 1, n >= 2, n >= 3]); }
        else setLeds([step % 2 === 0, step % 4 < 2, step % 2 === 1]);
      }, 320);
    };
    const bar = el('div', null, 'workflow-controls');
    btn(bar, 'Télégraphe Morse', () => startMode('morse'));
    btn(bar, 'Chenillard', () => startMode('chaser'));
    btn(bar, 'VU-Mètre Audio', () => startMode('vu'));
    startMode('chaser');
    shell.append(ledRow, bar);
    sec.append(shell);
    root.append(sec);
  };

  // 6. LILYGO T-Dongle-S3 — Écran ST7735 + LED RGB
  demos['lilygo-t-dongle-s3-esp32-s3-hardware-sdk'] = root => {
    const sec = el('section');
    sec.append(el('h2', 'LILYGO T-Dongle-S3 — Écran ST7735 80×160'));
    const shell = el('div', null, 'app-shell');
    const screen = el('div', null, 'app-screen');
    screen.style.maxWidth = '20rem';
    const led = el('span', '● LED APA102 : VERT', 'app-badge on');
    const body = el('div', 'ESP32-S3 @ 240 MHz\nRAM: 8 Mo PSRAM\nMode: Moniteur USB');
    body.style.whiteSpace = 'pre-line';
    screen.append(led, body);
    const bar = el('div', null, 'workflow-controls');
    btn(bar, 'Moniteur USB', () => { led.textContent = '● LED APA102 : VERT'; body.textContent = 'CPU: 14% · USB MSC Prêt\nSD: 32 Go FAT32'; });
    btn(bar, 'HID / Macro', () => { led.textContent = '● LED APA102 : ROUGE'; body.textContent = 'USB HID Keyboard actif\nPayload: Win+R -> cmd'; });
    btn(bar, 'Scan BLE', () => { led.textContent = '● LED APA102 : BLEU'; body.textContent = 'BLE 5.0 Scan...\n4 balises détectées'; });
    shell.append(screen, bar);
    sec.append(shell);
    root.append(sec);
  };

  // 7. NumPlay TI — Calculatrice TI-83 Premium CE
  demos['numplay-ti-lecteur-multim-dia-mulateur-pour-ti-83-premium-ce'] = root => {
    const sec = el('section');
    sec.append(el('h2', 'NumPlay TI — Émulateur TI-83 Premium CE'));
    const shell = el('div', null, 'app-shell');
    const screen = el('div', null, 'app-screen');
    screen.style.maxWidth = '24rem';
    const title = el('div', 'TI-83 Premium CE · 320×240 RGB565');
    const view = el('div', '🃏 BALATRO.8xp — Main: [A♠] [K♠] [Q♠] [J♠] [10♠]\nScore: 1 240 pts · Multiplicateur ×4');
    view.style.whiteSpace = 'pre-line';
    screen.append(title, view);
    const keypad = el('div', null, 'app-keypad');
    btn(keypad, '◀', () => { view.textContent = '🃏 BALATRO.8xp — Carte précédente sélectionnée'; });
    btn(keypad, 'ENTER', () => { view.textContent = '🃏 BALATRO.8xp — Quinte Flush Royale ! +2 400 pts'; });
    btn(keypad, '▶', () => { view.textContent = '🎬 NUMPLAY.8xp — Lecture vidéo 15 FPS (Audio PWM)'; });
    shell.append(screen, keypad);
    sec.append(shell);
    root.append(sec);
  };

  // 8. AgentTube Studio — Multi-agents & Timeline 85 SFX
  demos['agenttube-studio'] = root => {
    const sec = el('section');
    sec.append(el('h2', 'AgentTube Studio — CTR & Timeline 85 SFX'));
    const shell = el('div', null, 'app-shell');
    const meter = el('div', null, 'app-meter');
    const bar = el('div', null, 'app-meter-bar');
    bar.style.width = '88%';
    meter.append(bar);
    const sfxGrid = el('div', null, 'app-grid-tiles');
    let score = 88;
    ['00:02 Whoosh', '00:14 Riser', '00:28 Pop UI', '00:45 Bass Drop'].forEach(fx => {
      const t = el('button', fx, 'app-tile');
      t.type = 'button';
      t.addEventListener('click', () => {
        t.classList.toggle('active');
        score = Math.min(99, 76 + sfxGrid.querySelectorAll('.active').length * 6);
        bar.style.width = score + '%';
        status.textContent = `CTR prédit : ${score}/100 · ${sfxGrid.querySelectorAll('.active').length} marqueurs SFX actifs.`;
      });
      sfxGrid.append(t);
    });
    const status = el('p', 'CTR prédit : 88/100 · Cliquez sur les marqueurs SFX de la timeline.', 'workflow-status');
    shell.append(meter, sfxGrid, status);
    sec.append(shell);
    root.append(sec);
  };

  // 9. InstaGrowth AgentSkill — Carrousel 7 slides + 13 skills
  demos['instagrowth-agentskill'] = root => {
    const sec = el('section');
    sec.append(el('h2', 'InstaGrowth — Carrousel & 13 AgentSkills'));
    const shell = el('div', null, 'app-shell');
    const slides = [
      'Slide 1/7 — Hook : 5 outils IA qui remplacent une agence',
      'Slide 2/7 — Problème : Vous perdez 12h/semaine en montage',
      'Slide 3/7 — Méthode : Automatisation N8N + Agents',
      'Slide 4/7 — Preuve : +42% de rétention en 14 jours',
      'Slide 5/7 — Stack : Python + Playwright + Remotion',
      'Slide 6/7 — Erreur à éviter : Trop de texte par slide',
      'Slide 7/7 — CTA : Commente "IA" pour recevoir le template',
    ];
    let idx = 0;
    const screen = el('div', slides[0], 'app-screen');
    const ctrls = el('div', null, 'workflow-controls');
    btn(ctrls, '← Slide Précédente', () => { idx = (idx + slides.length - 1) % slides.length; screen.textContent = slides[idx]; });
    btn(ctrls, 'Slide Suivante →', () => { idx = (idx + 1) % slides.length; screen.textContent = slides[idx]; });
    shell.append(screen, ctrls);
    sec.append(shell);
    root.append(sec);
  };

  // 10. RestoVision AI — Plan de salle interactif 24 tables
  demos['restovision-ai'] = root => {
    const sec = el('section');
    sec.append(el('h2', 'RestoVision AI — Plan de Salle Interactif (24 Tables)'));
    const shell = el('div', null, 'app-shell');
    const grid = el('div', null, 'app-grid-tiles');
    const status = el('p', '', 'workflow-status');
    const update = () => {
      const occ = grid.querySelectorAll('.active').length;
      const staff = Math.max(1, Math.ceil(occ / 6));
      status.textContent = `${occ}/24 tables occupées (${Math.round((occ / 24) * 100)}%) · Effectif conseillé : ${staff} serveur(s).`;
    };
    for (let i = 1; i <= 24; i++) {
      const t = el('button', `Table ${i}`, 'app-tile' + (i <= 14 ? ' active' : ''));
      t.type = 'button';
      t.addEventListener('click', () => { t.classList.toggle('active'); update(); });
      grid.append(t);
    }
    update();
    shell.append(grid, status);
    sec.append(shell);
    root.append(sec);
  };

  // 11. SmartTV CrackerUI — Lanceur 10-Foot
  demos['smarttv-crackerui'] = root => {
    const sec = el('section');
    sec.append(el('h2', 'SmartTV CrackerUI — Lanceur 10-Foot Sans Pub'));
    const shell = el('div', null, 'app-shell');
    const grid = el('div', null, 'app-grid-tiles');
    const screen = el('div', '📺 Prêt — Télémétrie OEM bloquée', 'app-screen');
    ['Plex Local', 'YouTube AdFree', 'Moonlight 4K', 'RetroArch', 'Jellyfin', 'Paramètres Root'].forEach((app, i) => {
      const t = el('button', app, 'app-tile' + (i === 0 ? ' active' : ''));
      t.type = 'button';
      t.addEventListener('click', () => {
        grid.querySelectorAll('.app-tile').forEach(x => x.classList.remove('active'));
        t.classList.add('active');
        screen.textContent = `📺 Lancement : ${app} (4K @ 60fps · 0 pub)`;
      });
      grid.append(t);
    });
    shell.append(screen, grid);
    sec.append(shell);
    root.append(sec);
  };
})();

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

(() => {
  const demos = (window.PROJECT_DEMOS = window.PROJECT_DEMOS || Object.create(null));
  const el = (t, c, k) => { const n = document.createElement(t); if (c != null) n.textContent = c; if (k) n.className = k; return n; };
  const btn = (p, l, fn) => { const b = el('button', l); b.type = 'button'; b.addEventListener('click', fn); p.append(b); return b; };
  const mkShell = (root, title, badgeL, badgeR) => {
    const sec = el('section');
    sec.append(el('h2', title));
    const shell = el('div', null, 'app-shell');
    const top = el('div', null, 'app-topbar');
    const bL = el('span', badgeL, 'app-badge on');
    const bR = el('span', badgeR, 'app-badge');
    top.append(bL, bR);
    shell.append(top);
    sec.append(shell);
    root.append(sec);
    return {shell, bL, bR};
  };

  // A1. AURA Nutraceutics
  demos['aura-nutraceutics'] = root => {
    const {shell, bR} = mkShell(root, 'AURA Nutraceutics — Prescripteur Clinique', 'AURA LAB v2.4', 'Score: 92/100');
    const grid = el('div', null, 'app-grid-tiles');
    const screen = el('div', null, 'app-screen');
    const items = [
      ['Énergie & Mitochondries', 'CoQ10 100mg · Magnésium 300mg · B12 500µg', '94/100'],
      ['Sommeil & Récupération', 'L-Théanine 200mg · Glycine 3g · Thrëonate', '91/100'],
      ['Immunité Cellulaire', 'D3+K2 2000UI · Zinc 15mg · NAC 600mg', '89/100'],
      ['Focus Cognitif', 'Oméga-3 DHA 1g · Citicoline 250mg · Rhodiola', '93/100'],
    ];
    items.forEach(([name, rx, sc], i) => {
      const t = el('button', name, 'app-tile' + (i === 0 ? ' active' : ''));
      t.type = 'button';
      t.addEventListener('click', () => {
        grid.querySelectorAll('.app-tile').forEach(x => x.classList.remove('active'));
        t.classList.add('active');
        bR.textContent = 'Assimilation: ' + sc;
        screen.textContent = `PROTOCOLE : ${name}\nOrdonnance : ${rx}\nFenêtre : Matin / Soir avec lipides`;
      });
      grid.append(t);
    });
    screen.style.whiteSpace = 'pre-line';
    screen.textContent = `PROTOCOLE : ${items[0][0]}\nOrdonnance : ${items[0][1]}`;
    shell.append(grid, screen);
  };

  // A2. VéloMoove
  demos['v-lomoove-audit-financier-contractuel-comptable-vls'] = root => {
    const {shell, bR} = mkShell(root, 'VéloMoove — Audit Contractuel VLS', 'GRAND NANCY / FIFTEEN', 'Conformité');
    const screen = el('div', null, 'app-screen');
    const meter = el('div', null, 'app-meter'), bar = el('div', null, 'app-meter-bar');
    meter.append(bar);
    const ctrls = el('div', null, 'workflow-controls');
    let avail = 87;
    const render = () => {
      const gap = Math.max(0, 95 - avail);
      const pen = Math.round((450 * gap / 100) * 35 * 30);
      bar.style.width = avail + '%';
      bR.textContent = gap > 0 ? `PÉNALITÉ : ${pen.toLocaleString('fr-FR')} €/mois` : 'CONFORME (≥95%)';
      screen.textContent = `Flotte : 450 vélos · Dispo : ${avail}% (Seuil 95%)\nDéficit : ${Math.round(450 * gap / 100)} vélos · Pénalité : ${pen.toLocaleString('fr-FR')} €`;
      screen.style.whiteSpace = 'pre-line';
    };
    btn(ctrls, '-5% Dispo', () => { avail = Math.max(50, avail - 5); render(); });
    btn(ctrls, '+5% Dispo', () => { avail = Math.min(100, avail + 5); render(); });
    render();
    shell.append(meter, screen, ctrls);
  };

  // A3. OptiContrat AI
  demos['opticontrat-ai-audit-intelligent-de-contrats-paie'] = root => {
    const {shell, bR} = mkShell(root, 'OptiContrat AI — Inspecteur Contrats & Paie', 'MOTEUR JURIDIQUE IA', '3 Clauses');
    const grid = el('div', null, 'app-grid-tiles');
    const screen = el('div', null, 'app-screen');
    screen.style.whiteSpace = 'pre-line';
    const docs = [
      ['CDI Forfait Jours', '⛔ Non-concurrence sans contrepartie\n✅ Plafond 218 jours conforme', '1 Alerte'],
      ['Bulletin Heures Sup', '⚠️ Majoration 25% sous-évaluée (-42,50 €)\n✅ Prévoyance conforme', '1 Écart'],
      ['Devis SaaS B2B', '⚠️ Clause réversibilité absente\n✅ TVA 20% + Pénalités BCE OK', '1 Risque'],
    ];
    docs.forEach(([name, body, tag], i) => {
      const t = el('button', name, 'app-tile' + (i === 0 ? ' active' : ''));
      t.type = 'button';
      t.addEventListener('click', () => {
        grid.querySelectorAll('.app-tile').forEach(x => x.classList.remove('active'));
        t.classList.add('active');
        bR.textContent = tag;
        screen.textContent = body;
      });
      grid.append(t);
    });
    screen.textContent = docs[0][1];
    shell.append(grid, screen);
  };

  // A4. ScanAll
  demos['scanall-scanner-r-seau-audit-logiciel-windows'] = root => {
    const {shell, bR} = mkShell(root, 'ScanAll — Scanner Réseau & Audit Windows', '192.168.1.0/24', '4 Hôtes');
    const grid = el('div', null, 'app-grid-tiles');
    const screen = el('div', null, 'app-screen');
    const hosts = [
      ['192.168.1.1', 'Gateway-ISP · Ports 80, 443 · Firmware OK'],
      ['192.168.1.24', 'DESKTOP-JULES · Ports 22, 445, 3389 · ⚠️ OpenSSL 3.0.8'],
      ['192.168.1.42', 'NAS-SYNOLOGY · Ports 5000, 5001 · DSM 7.2 OK'],
      ['192.168.1.88', 'ESP32-NODE · Port 80 · SDK 2.0.14 OK'],
    ];
    hosts.forEach(([ip, info], i) => {
      const t = el('button', ip, 'app-tile' + (i === 1 ? ' active' : ''));
      t.type = 'button';
      t.addEventListener('click', () => {
        grid.querySelectorAll('.app-tile').forEach(x => x.classList.remove('active'));
        t.classList.add('active');
        screen.textContent = info;
      });
      grid.append(t);
    });
    screen.textContent = hosts[1][1];
    bR.textContent = '1 Correctif requis';
    shell.append(grid, screen);
  };

  // A5. SyncVault & AirSync
  demos['syncvault-airsync'] = root => {
    const {shell, bR} = mkShell(root, 'SyncVault & AirSync — P2P Hors-Ligne', 'QUIC / TLS 1.3', '48.4 Mo/s');
    const screen = el('div', '● Pair actif : iPhone 15 Pro (Wi-Fi LAN)\n📁 Musique FLAC (4.2 Go) — 100% synchronisé', 'app-screen');
    screen.style.whiteSpace = 'pre-line';
    const ctrls = el('div', null, 'workflow-controls');
    btn(ctrls, '🔄 Sync iPhone', () => { bR.textContent = '48.4 Mo/s'; screen.textContent = '● Sync P2P -> iPhone 15 Pro\n0 conflit · 1 420 fichiers vérifiés'; });
    btn(ctrls, '🎵 Lecteur AirSync', () => { bR.textContent = 'LECTURE FLAC'; screen.textContent = '▶ Lecture locale : Daft Punk — Veridis Quo.flac\nCache hors-ligne : 4.2 Go'; });
    shell.append(screen, ctrls);
  };

  // A6. Pipeline Avatars IA
  demos['pipeline-d-automatisation-mon-tisation-avatars-ia'] = root => {
    const {shell, bR} = mkShell(root, 'Pipeline Avatars IA — Studio 9:16', 'BATCH GPU', '459 €/mois');
    const screen = el('div', '1. Script IA -> 2. Voix TTS -> 3. Avatar Lip-Sync -> 4. Export 9:16', 'app-screen');
    const ctrls = el('div', null, 'workflow-controls');
    let vids = 30;
    const update = () => {
      const rev = Math.round(vids * 18 * 0.85);
      bR.textContent = `${rev} €/mois`;
      screen.textContent = `Lot : ${vids} vidéos/mois · ${(vids * 18000).toLocaleString('fr-FR')} vues estimées · RPM 0,85 € -> ${rev} €/mois`;
    };
    btn(ctrls, '+10 Vidéos', () => { vids += 10; update(); });
    btn(ctrls, '-10 Vidéos', () => { vids = Math.max(10, vids - 10); update(); });
    update();
    shell.append(screen, ctrls);
  };

  // A7. Suite AHK
  demos['suite-d-automatisation-raccourcis-windows-ahk'] = root => {
    const {shell, bR} = mkShell(root, 'Suite AutoHotkey Windows — Macros', 'AHK v2', 'Actif');
    const grid = el('div', null, 'app-grid-tiles');
    const screen = el('div', 'Appuyez sur une macro pour tester l’exécution Windows.', 'app-screen');
    [['Win+Alt+G', 'Grille 2×2 fenêtres'], ['Win+F8', 'Lecture / Pause média'], [';resume', 'Coller prompt synthèse IA'], ['Ctrl+Shift+V', 'Coller texte brut']].forEach(([k, a]) => {
      const t = el('button', `${k} → ${a}`, 'app-tile');
      t.type = 'button';
      t.addEventListener('click', () => { bR.textContent = k; screen.textContent = `⚡ Macro exécutée : ${k} (${a})`; });
      grid.append(t);
    });
    shell.append(grid, screen);
  };

  // A8. REA Climatisation
  demos['rea-climatisation-reverse-engineering-iot-daikin-lg'] = root => {
    const {shell, bR} = mkShell(root, 'REA Climatisation — Daikin & LG ThinQ Local', 'MQTT / HTTP LAN', '21 °C');
    let temp = 21, mode = 'Froid';
    const screen = el('div', '', 'app-screen');
    const render = () => {
      bR.textContent = `${temp} °C · ${mode}`;
      screen.textContent = `Unité : Daikin Stylish (192.168.1.55)\nConsigne : ${temp} °C · Mode : ${mode}\nTrame HEX : 0x${temp.toString(16).toUpperCase()} 0xA4 0x01`;
      screen.style.whiteSpace = 'pre-line';
    };
    const ctrls = el('div', null, 'workflow-controls');
    btn(ctrls, '− 1°C', () => { temp = Math.max(16, temp - 1); render(); });
    btn(ctrls, '+ 1°C', () => { temp = Math.min(30, temp + 1); render(); });
    btn(ctrls, 'Mode Chaud/Froid', () => { mode = mode === 'Froid' ? 'Chaud' : 'Froid'; render(); });
    render();
    shell.append(screen, ctrls);
  };

  // A9. Zwift Offline
  demos['zwift-offline-zoffline-mulateur-serveur-cyclisme'] = root => {
    const {shell, bR} = mkShell(root, 'Zwift Offline (zoffline) — Home-Trainer', 'ANT+ / BLE LOCAL', '225 W');
    let watts = 225, grade = 4;
    const screen = el('div', '', 'app-screen');
    const render = () => {
      const spd = Math.max(8, Math.round((watts / (7 + Math.max(0, grade) * 1.4)) * 10) / 10);
      bR.textContent = `${spd} km/h`;
      screen.textContent = `Watopia Local · Puissance : ${watts} W · Pente : ${grade}%\nVitesse : ${spd} km/h · Export : activity_local.fit`;
      screen.style.whiteSpace = 'pre-line';
    };
    const ctrls = el('div', null, 'workflow-controls');
    btn(ctrls, '+25 W', () => { watts = Math.min(600, watts + 25); render(); });
    btn(ctrls, '−25 W', () => { watts = Math.max(75, watts - 25); render(); });
    btn(ctrls, '+2% Pente', () => { grade = Math.min(18, grade + 2); render(); });
    render();
    shell.append(screen, ctrls);
  };

  // A10. Tesla Video Streamer
  demos['tesla-video-streamer-serveur-de-streaming-embarqu'] = root => {
    const {shell, bR} = mkShell(root, 'Tesla Video Streamer — Lecteur MCU', 'http://192.168.4.1:8080', '1080p');
    const screen = el('div', '▶ Lecture MCU Tesla : Documentaire_4K.mp4 (H.264 1080p)', 'app-screen');
    const grid = el('div', null, 'app-grid-tiles');
    ['Documentaire_4K.mp4', 'Concert_Live.mkv', 'Animation_1080p.mp4'].forEach((f, i) => {
      const t = el('button', f, 'app-tile' + (i === 0 ? ' active' : ''));
      t.type = 'button';
      t.addEventListener('click', () => {
        grid.querySelectorAll('.app-tile').forEach(x => x.classList.remove('active'));
        t.classList.add('active');
        screen.textContent = `▶ Lecture MCU Tesla : ${f} (Mode Park · Plein écran)`;
      });
      grid.append(t);
    });
    shell.append(screen, grid);
  };

  // A11. MoneyTrain
  demos['moneytrain-hub-saas-facturation-r-forme-2026'] = root => {
    const {shell, bR} = mkShell(root, 'MoneyTrain — SaaS Facturation 2026', 'FACTUR-X EN16931', '3 480 € MRR');
    let clients = 120;
    const screen = el('div', '', 'app-screen');
    const render = () => {
      bR.textContent = `${(clients * 29).toLocaleString('fr-FR')} € MRR`;
      screen.textContent = `${clients} TPE actives × 29 €/mois\nMRR : ${(clients * 29).toLocaleString('fr-FR')} € · ARR : ${(clients * 29 * 12).toLocaleString('fr-FR')} €`;
      screen.style.whiteSpace = 'pre-line';
    };
    const ctrls = el('div', null, 'workflow-controls');
    btn(ctrls, '+20 TPE', () => { clients += 20; render(); });
    btn(ctrls, '−20 TPE', () => { clients = Math.max(20, clients - 20); render(); });
    render();
    shell.append(screen, ctrls);
  };

  // A12. Objectif 10K
  demos['objectif-10k-plan-de-mon-tisation-app-couple'] = root => {
    const {shell, bR} = mkShell(root, 'Objectif 10K — Funnel Paywall App Couple', 'OBJECTIF 10 000 €/MOIS', '10 075 €');
    let dl = 12000;
    const meter = el('div', null, 'app-meter'), bar = el('div', null, 'app-meter-bar');
    meter.append(bar);
    const screen = el('div', '', 'app-screen');
    const render = () => {
      const mrr = Math.round((dl * 0.042) * 19.99);
      bar.style.width = Math.min(100, Math.round(mrr / 100)) + '%';
      bR.textContent = `${mrr.toLocaleString('fr-FR')} €/mois`;
      screen.textContent = `Trafic : ${dl.toLocaleString('fr-FR')} dl/mois · Conv 4.2% -> ${Math.round(dl * 0.042)} abonnés`;
    };
    const ctrls = el('div', null, 'workflow-controls');
    btn(ctrls, '+3 000 DL', () => { dl += 3000; render(); });
    btn(ctrls, '−3 000 DL', () => { dl = Math.max(3000, dl - 3000); render(); });
    render();
    shell.append(meter, screen, ctrls);
  };

  // A13. Steam Manifest Tool
  demos['steam-manifest-tool-manager'] = root => {
    const {shell, bR} = mkShell(root, 'Steam Manifest Tool (.acf)', 'STATEFLAGS = 4', 'D:\\SteamLibrary');
    const grid = el('div', null, 'app-grid-tiles');
    const screen = el('div', '', 'app-screen');
    screen.style.whiteSpace = 'pre-line';
    [['1091500', 'Cyberpunk 2077'], ['1245620', 'ELDEN RING'], ['730', 'Counter-Strike 2']].forEach(([id, name], i) => {
      const t = el('button', `${name} (${id})`, 'app-tile' + (i === 0 ? ' active' : ''));
      t.type = 'button';
      t.addEventListener('click', () => {
        grid.querySelectorAll('.app-tile').forEach(x => x.classList.remove('active'));
        t.classList.add('active');
        bR.textContent = `appmanifest_${id}.acf`;
        screen.textContent = `"AppState" {\n  "appid" "${id}"\n  "name" "${name}"\n  "StateFlags" "4"\n}`;
      });
      grid.append(t);
    });
    screen.textContent = `"AppState" {\n  "appid" "1091500"\n  "name" "Cyberpunk 2077"\n  "StateFlags" "4"\n}`;
    shell.append(grid, screen);
  };

  // A14. Dossier Contentieux Étudiant
  demos['dossier-contentieux-tudiant-actes-juridiques'] = root => {
    const {shell, bR} = mkShell(root, 'Dossier Contentieux — Mise en Demeure', 'ART. L.3242-1', '1 827 € brut');
    let hours = 42;
    const screen = el('div', '', 'app-screen');
    const render = () => {
      const tot = (hours * 43.5).toFixed(2);
      bR.textContent = `${tot} € brut`;
      screen.textContent = `OBJET : Mise en demeure LRAR (8 jours)\nHeures vacataires impayées : ${hours}h × 43,50 € = ${tot} € brut`;
      screen.style.whiteSpace = 'pre-line';
    };
    const ctrls = el('div', null, 'workflow-controls');
    btn(ctrls, '+5h impayées', () => { hours += 5; render(); });
    btn(ctrls, '−5h impayées', () => { hours = Math.max(5, hours - 5); render(); });
    render();
    shell.append(screen, ctrls);
  };

  // A15. je-tu-il.github.io
  demos['je-tu-il-github-io-portfolio-hub-officiel'] = root => {
    const {shell} = mkShell(root, 'Hub Portfolio Je-tu-il — Architecture', '128 PROJETS', 'Thème Global Actif');
    const screen = el('div', 'Catalogue : 128 projets · Tests : 16/16 pass · Thèmes : Atelier / Halloween / Noël / Nuit / Personnalisé', 'app-screen');
    shell.append(screen);
  };
})();

(() => {
  const demos = (window.PROJECT_DEMOS = window.PROJECT_DEMOS || Object.create(null));
  const el = (t, c, k) => { const n = document.createElement(t); if (c != null) n.textContent = c; if (k) n.className = k; return n; };
  const btn = (p, l, fn) => { const b = el('button', l); b.type = 'button'; b.addEventListener('click', fn); p.append(b); return b; };
  const mkShell = (root, title, badgeL, badgeR) => {
    const sec = el('section'); sec.append(el('h2', title));
    const shell = el('div', null, 'app-shell'), top = el('div', null, 'app-topbar');
    const bL = el('span', badgeL, 'app-badge on'), bR = el('span', badgeR, 'app-badge');
    top.append(bL, bR); shell.append(top); sec.append(shell); root.append(sec);
    return {shell, bL, bR};
  };

  // B16. OpenCore EFI
  demos['opencore-efi-bootloader-macos-hackintosh'] = root => {
    const {shell, bR} = mkShell(root, 'OpenCore Boot Picker — macOS Hackintosh', 'OPENCORE 1.0.2', 'MacBookPro16,1');
    const grid = el('div', null, 'app-grid-tiles'), screen = el('div', '1. macOS Sequoia (APFS) · Lilu + WhateverGreen chargés', 'app-screen');
    ['macOS Sequoia', 'macOS Recovery', 'Windows 11 NVMe', 'Reset NVRAM'].forEach((opt, i) => {
      const t = el('button', opt, 'app-tile' + (i === 0 ? ' active' : '')); t.type = 'button';
      t.addEventListener('click', () => {
        grid.querySelectorAll('.app-tile').forEach(x => x.classList.remove('active')); t.classList.add('active');
        bR.textContent = opt; screen.textContent = `Boot cible : ${opt} · ACPI SSDT-EC + USBMap.kext actifs`;
      });
      grid.append(t);
    });
    shell.append(screen, grid);
  };

  // B17. Pack Firmware PSA NAC
  demos['pack-firmware-cartographie-psa-nac-citro-n-c4'] = root => {
    const {shell, bR} = mkShell(root, 'PSA NAC Wave 4 — Préparateur USB', 'CITROËN C4', 'FAT32 PRÊT');
    const screen = el('div', 'USB:/SWL/ (44.07.05.22_NAC-r0)\nUSB:/license/license_<VIN>.key\nFormat : FAT32 MBR (32 Go)', 'app-screen');
    screen.style.whiteSpace = 'pre-line';
    const ctrls = el('div', null, 'workflow-controls');
    btn(ctrls, 'Vérifier Clé USB', () => { bR.textContent = 'CHECKSUM OK'; screen.textContent = '✅ Arborescence /SWL + /license validée pour Citroën C4.'; });
    shell.append(screen, ctrls);
  };

  // B18. Manipule (Cognitive Breach)
  demos['manipule-cognitive-breach-lab-de-rh-torique-ia'] = root => {
    const {shell, bR} = mkShell(root, 'Manipule — Lab de Rhétorique Adverse', 'DÉTECTEUR SOPHISMES', 'Analyse');
    const inp = el('input'); inp.type = 'text'; inp.value = 'Tout le monde le fait, donc c’est forcément juste.';
    const screen = el('div', '', 'app-screen');
    const run = () => {
      const t = inp.value.toLowerCase(), hits = [];
      if (/tout le monde|majorité/.test(t)) hits.push('⚠️ Argumentum ad populum');
      if (/forcément|toujours|jamais/.test(t)) hits.push('⚠️ Généralisation abusive / Faux dilemme');
      bR.textContent = `${hits.length} Biais`;
      screen.textContent = hits.length ? hits.join('\n') : '✅ Aucun sophisme détecté.';
      screen.style.whiteSpace = 'pre-line';
    };
    const ctrls = el('div', null, 'workflow-controls'); ctrls.append(inp); btn(ctrls, 'Stress-Test', run); run();
    shell.append(ctrls, screen);
  };

  // B19. PULSE
  demos['pulse-r-seau-social-gamifi-authentique'] = root => {
    const {shell, bR} = mkShell(root, 'PULSE — Défis Quotidiens Authentiques', 'STREAK : 5 JOURS', '120 XP');
    let xp = 120;
    const grid = el('div', null, 'app-grid-tiles'), screen = el('div', 'Validez un défi réel pour gagner +50 XP.', 'app-screen');
    ['📸 Photo sans filtre 18h', '☕ Café IRL avec un proche', '📵 30 min sans écran'].forEach(d => {
      const t = el('button', d, 'app-tile'); t.type = 'button';
      t.addEventListener('click', () => {
        if (!t.classList.contains('active')) { t.classList.add('active'); xp += 50; }
        bR.textContent = `${xp} XP`; screen.textContent = `✅ Défi validé : ${d} (+50 XP)`;
      });
      grid.append(t);
    });
    shell.append(grid, screen);
  };

  // B20. ENTREPRISE
  demos['entreprise-p-le-e-commerce-3d-investissement'] = root => {
    const {shell, bR} = mkShell(root, 'ENTREPRISE — Calculateur E-Commerce & 3D', 'MARGE NETTE', '71 %');
    let price = 39;
    const screen = el('div', '', 'app-screen');
    const render = () => {
      const m = price - 11, pct = Math.round((m / price) * 100);
      bR.textContent = `${m} € (${pct}%)`;
      screen.textContent = `Prix public : ${price} € · Coût 3D + Port : 11 € -> Marge nette : ${m} €`;
    };
    const ctrls = el('div', null, 'workflow-controls');
    btn(ctrls, '+5 € Prix', () => { price += 5; render(); });
    btn(ctrls, '−5 € Prix', () => { price = Math.max(15, price - 5); render(); });
    render(); shell.append(screen, ctrls);
  };

  // B21. Suite USB Loader Wii/GC
  demos['suite-usb-loader-homebrew-nintendo-wii-gamecube'] = root => {
    const {shell} = mkShell(root, 'USB Loader GX & Nintendont (Wii / GC)', 'SD / USB FAT32', 'Wiitdb OK');
    const grid = el('div', null, 'app-grid-tiles'), screen = el('div', 'Sélectionnez un jeu Wii / GameCube.', 'app-screen');
    ['Mario Kart Wii (.wbfs)', 'Super Smash Bros. Melee (.iso)', 'Zelda Wind Waker (.iso)'].forEach((g, i) => {
      const t = el('button', g, 'app-tile' + (i === 0 ? ' active' : '')); t.type = 'button';
      t.addEventListener('click', () => {
        grid.querySelectorAll('.app-tile').forEach(x => x.classList.remove('active')); t.classList.add('active');
        screen.textContent = `🎮 Prêt à lancer : ${g} · Jaquette 3D Wiitdb chargée`;
      });
      grid.append(t);
    });
    shell.append(screen, grid);
  };

  // B22. AI Obsidian Vault
  demos['ai-obsidian-vault-deuxi-me-cerveau-base-interconnect-e'] = root => {
    const {shell, bR} = mkShell(root, 'AI Obsidian Vault — Graphe de Notes', 'ZETTELKASTEN', '4 Domaines');
    const grid = el('div', null, 'app-grid-tiles'), screen = el('div', '', 'app-screen');
    [['#ia-agents', '[[Agents Autonomes]] ↔ [[Prompt Engineering]] (14 liens)'],
     ['#architecture', '[[Clean Architecture]] ↔ [[Local-First Sync]] (11 liens)'],
     ['#business', '[[Pricing SaaS]] ↔ [[Acquisition B2B]] (8 liens)'],
     ['#philosophie', '[[Attention & Temps]] ↔ [[Éthique Technique]] (10 liens)']].forEach(([tag, links], i) => {
      const t = el('button', tag, 'app-tile' + (i === 0 ? ' active' : '')); t.type = 'button';
      t.addEventListener('click', () => {
        grid.querySelectorAll('.app-tile').forEach(x => x.classList.remove('active')); t.classList.add('active');
        bR.textContent = tag; screen.textContent = links;
      });
      grid.append(t);
    });
    screen.textContent = '[[Agents Autonomes]] ↔ [[Prompt Engineering]] (14 liens)';
    shell.append(grid, screen);
  };

  // B23. SpyKlavier
  demos['spyklavier-analyse-de-frappe-clavier-t-l-m-trie'] = root => {
    const {shell, bR} = mkShell(root, 'SpyKlavier — Télémétrie Ergonomique', 'WINDOWS HOOK', '0 MPM');
    const area = el('textarea'); area.rows = 2; area.placeholder = 'Tapez ici pour mesurer votre cadence WPM...';
    const screen = el('div', 'En attente de frappe...', 'app-screen');
    let t0 = 0;
    area.addEventListener('input', () => {
      if (!t0) t0 = Date.now();
      const s = Math.max(1, (Date.now() - t0) / 1000);
      const wpm = Math.round((area.value.length / 5) / (s / 60));
      bR.textContent = `${wpm} MPM`;
      screen.textContent = `Touches : ${area.value.length} · Cadence : ${wpm} mots/min · Durée : ${s.toFixed(1)}s`;
    });
    shell.append(area, screen);
  };

  // B24. Atlas Urbex Grand Est
  demos['atlas-urbex-grand-est'] = root => {
    const {shell, bR} = mkShell(root, 'Atlas Urbex Grand Est — Fiches /20', 'CARTOGRAPHIE', '17/20');
    const grid = el('div', null, 'app-grid-tiles'), screen = el('div', '', 'app-screen');
    [['54 · Haut-Fourneau', '17/20 · Structure saine · Vigilance'],
     ['57 · Fortification Maginot', '18/20 · Accès discret · Lampe requise'],
     ['67 · Sanatorium Boisé', '15/20 · Planchers fragiles'],
     ['88 · Filature Vosgienne', '16/20 · Architecture brique']].forEach(([s, d], i) => {
      const t = el('button', s, 'app-tile' + (i === 0 ? ' active' : '')); t.type = 'button';
      t.addEventListener('click', () => {
        grid.querySelectorAll('.app-tile').forEach(x => x.classList.remove('active')); t.classList.add('active');
        bR.textContent = d.slice(0, 5); screen.textContent = `${s} -> ${d}`;
      });
      grid.append(t);
    });
    screen.textContent = '54 · Haut-Fourneau -> 17/20 · Structure saine · Vigilance';
    shell.append(grid, screen);
  };

  // B25. IpScanConnect
  demos['ipscanconnect-scanner-audit-r-seau-windows-professionnel'] = root => {
    const {shell, bR} = mkShell(root, 'IpScanConnect — Audit & RDP/SSH', '10.0.0.1-50', 'Prêt');
    const grid = el('div', null, 'app-grid-tiles'), screen = el('div', 'Cliquez sur une machine pour initier RDP/SSH.', 'app-screen');
    [['10.0.0.12', 'RDP 3389 · 1.2 ms'], ['10.0.0.19', 'SSH 22 · 2.8 ms'], ['10.0.0.44', 'SMB 445 · 1.9 ms']].forEach(([ip, p]) => {
      const t = el('button', `${ip} (${p})`, 'app-tile'); t.type = 'button';
      t.addEventListener('click', () => { bR.textContent = ip; screen.textContent = `🔌 Connexion ouverte vers ${ip} (${p})`; });
      grid.append(t);
    });
    shell.append(grid, screen);
  };

  // B26. Torrent-Studio
  demos['torrent-studio-moteur-dashboard-d-centralis-bittorrent-l-ger'] = root => {
    const {shell, bR} = mkShell(root, 'Torrent-Studio — FastAPI & PyQt6', 'STREAMING SÉQUENTIEL', '25 Mo/s');
    const meter = el('div', null, 'app-meter'), bar = el('div', null, 'app-meter-bar');
    bar.style.width = '68%'; meter.append(bar);
    const screen = el('div', 'Ubuntu-24.04.iso · 48 seeds · 68% · Mode séquentiel actif', 'app-screen');
    const ctrls = el('div', null, 'workflow-controls');
    let pct = 68;
    btn(ctrls, '▶ Avancer Buffer', () => { pct = Math.min(100, pct + 16); bar.style.width = pct + '%'; bR.textContent = pct + '%'; screen.textContent = `Ubuntu-24.04.iso · ${pct}% · Prêt pour lecture VLC`; });
    shell.append(meter, screen, ctrls);
  };

  // B27. YouDlp-Dashboard
  demos['youdlp-dashboard-suite-compl-te-de-t-l-chargement-m-dia-yt-dlp-gui'] = root => {
    const {shell, bR} = mkShell(root, 'YouDlp-Dashboard — Cinéma & SponsorBlock', '4K / 8K + SPONSORBLOCK', 'Prêt');
    const inp = el('input'); inp.type = 'text'; inp.value = 'https://youtube.com/watch?v=demo4k';
    const meter = el('div', null, 'app-meter'), bar = el('div', null, 'app-meter-bar');
    bar.style.width = '100%'; meter.append(bar);
    const screen = el('div', 'SponsorBlock : [00:00-00:18 Intro] + [04:10-04:55 Sponsor] coupés', 'app-screen');
    const ctrls = el('div', null, 'workflow-controls'); ctrls.append(inp);
    btn(ctrls, '⬇ Télécharger 4K MP4', () => { bR.textContent = 'TERMINÉ 4K'; screen.textContent = `✅ ${inp.value} téléchargé en 4K MP4 (SponsorBlock appliqué).`; });
    shell.append(ctrls, meter, screen);
  };

  // B28. Minecraft Serveur Archive
  demos['minecraft-serveur-modding-archive'] = root => {
    const {shell, bR} = mkShell(root, 'Minecraft — Console Serveur Moddé', 'FORGE 1.20.1', '20.0 TPS');
    let ram = 8;
    const screen = el('div', '', 'app-screen');
    const render = () => { bR.textContent = `${ram} Go RAM`; screen.textContent = `[Server/INFO] 42 mods chargés · -Xmx${ram}G · 20.0 TPS stable`; };
    const ctrls = el('div', null, 'workflow-controls');
    btn(ctrls, '+2 Go RAM', () => { ram = Math.min(32, ram + 2); render(); });
    btn(ctrls, '−2 Go RAM', () => { ram = Math.max(2, ram - 2); render(); });
    render(); shell.append(screen, ctrls);
  };

  // B29. MapLead Prospector
  demos['maplead-prospector'] = root => {
    const {shell, bR} = mkShell(root, 'MapLead Prospector — Scanner B2B', 'GOOGLE MAPS', '2 Leads');
    const grid = el('div', null, 'app-grid-tiles'), screen = el('div', 'Cliquez sur un prospect pour générer l’audit SEO 490 €.', 'app-screen');
    [['Boulangerie Nancy #1', 'Pas de site HTTPS'], ['Garage Metz #2', 'Note 3.4★ · 0 réponse avis']].forEach(([c, issue]) => {
      const t = el('button', `${c} (${issue})`, 'app-tile'); t.type = 'button';
      t.addEventListener('click', () => { bR.textContent = 'Audit 490 €'; screen.textContent = `📄 Audit PDF généré pour ${c} — Anomalie : ${issue}`; });
      grid.append(t);
    });
    shell.append(grid, screen);
  };

  // B30. MemePOD Automator
  demos['memepod-automator'] = root => {
    const {shell, bR} = mkShell(root, 'MemePOD Automator — Studio TikTok & n8n', '300 DPI PNG', '34,90 €');
    const grid = el('div', null, 'app-grid-tiles'), screen = el('div', 'Sélectionnez une tendance TikTok pour générer le mockup.', 'app-screen');
    ['Dev Tired Club', 'Cat Coding 24/7', 'Retro Terminal 1984'].forEach((tr, i) => {
      const t = el('button', tr, 'app-tile' + (i === 0 ? ' active' : '')); t.type = 'button';
      t.addEventListener('click', () => {
        grid.querySelectorAll('.app-tile').forEach(x => x.classList.remove('active')); t.classList.add('active');
        bR.textContent = tr; screen.textContent = `👕 Mockup Hoodie "${tr}" prêt · Pipeline n8n -> Shopify`;
      });
      grid.append(t);
    });
    shell.append(grid, screen);
  };
})();

(() => {
  const demos = (window.PROJECT_DEMOS = window.PROJECT_DEMOS || Object.create(null));
  const el = (t, c, k) => { const n = document.createElement(t); if (c != null) n.textContent = c; if (k) n.className = k; return n; };
  const btn = (p, l, fn) => { const b = el('button', l); b.type = 'button'; b.addEventListener('click', fn); p.append(b); return b; };
  const mkShell = (root, title, badgeL, badgeR) => {
    const sec = el('section'); sec.append(el('h2', title));
    const shell = el('div', null, 'app-shell'), top = el('div', null, 'app-topbar');
    const bL = el('span', badgeL, 'app-badge on'), bR = el('span', badgeR, 'app-badge');
    top.append(bL, bR); shell.append(top); sec.append(shell); root.append(sec);
    return {shell, bL, bR};
  };

  // C31. AcousticKey Spy
  demos['acoustickey-spy'] = root => {
    const {shell, bR} = mkShell(root, 'AcousticKey Spy — Analyse Spectrale MFCC', '44.1 kHz FFT', '94.2 %');
    const grid = el('div', null, 'app-grid-tiles'), screen = el('div', 'Profil : Cherry MX Blue · Précision : 94.2 %', 'app-screen');
    [['Cherry MX Blue', '94.2 %'], ['Cherry MX Red', '88.5 %'], ['Laptop Chiclet', '81.0 %']].forEach(([sw, acc], i) => {
      const t = el('button', sw, 'app-tile' + (i === 0 ? ' active' : '')); t.type = 'button';
      t.addEventListener('click', () => {
        grid.querySelectorAll('.app-tile').forEach(x => x.classList.remove('active')); t.classList.add('active');
        bR.textContent = acc; screen.textContent = `Profil acoustique : ${sw} · Classifieur MFCC : ${acc}`;
      });
      grid.append(t);
    });
    shell.append(grid, screen);
  };

  // C32. NutriTikTok Extractor
  demos['nutritiktok-extractor'] = root => {
    const {shell, bR} = mkShell(root, 'NutriTikTok — Extracteur Recettes & Macros', 'OCR + AUDIO', '540 kcal');
    const grid = el('div', null, 'app-grid-tiles'), screen = el('div', '', 'app-screen');
    [['Bowl Poulet Avocat', '540 kcal · 46g P · 52g G · 16g L'],
     ['Pancakes Protéinés', '410 kcal · 38g P · 42g G · 9g L'],
     ['Carbonara Fit', '485 kcal · 34g P · 64g G · 10g L']].forEach(([r, m], i) => {
      const t = el('button', r, 'app-tile' + (i === 0 ? ' active' : '')); t.type = 'button';
      t.addEventListener('click', () => {
        grid.querySelectorAll('.app-tile').forEach(x => x.classList.remove('active')); t.classList.add('active');
        bR.textContent = m.slice(0, 8); screen.textContent = `${r}\n${m}`;
      });
      grid.append(t);
    });
    screen.style.whiteSpace = 'pre-line';
    screen.textContent = 'Bowl Poulet Avocat\n540 kcal · 46g P · 52g G · 16g L';
    shell.append(grid, screen);
  };

  // C33. RayBan VoiceNod
  demos['rayban-voicenod'] = root => {
    const {shell, bR} = mkShell(root, 'RayBan VoiceNod — IMU & WhatsApp', 'IMU 6-AXES', 'Prêt');
    const screen = el('div', 'Message dicté : "J’arrive dans 10 minutes."', 'app-screen');
    const ctrls = el('div', null, 'workflow-controls');
    btn(ctrls, '⬇ Hochement (Envoyer)', () => { bR.textContent = 'ENVOYÉ'; screen.textContent = '✅ WhatsApp envoyé : "J’arrive dans 10 minutes."'; });
    btn(ctrls, '↔ Secousse (Annuler)', () => { bR.textContent = 'ANNULÉ'; screen.textContent = '✖ Envoi annulé par geste latéral.'; });
    shell.append(screen, ctrls);
  };

  // C34. SyncTrain OfflineMusic
  demos['synctrain-offlinemusic'] = root => {
    const {shell, bR} = mkShell(root, 'SyncTrain OfflineMusic — Lecteur FLAC P2P', 'FLAC 24-BIT', 'Lecture');
    const tracks = ['Nujabes — Aruarian Dance.flac', 'Daft Punk — Veridis Quo.flac', 'Boards of Canada — Roygbiv.flac', 'Kavinsky — Nightcall.flac'];
    let i = 0;
    const screen = el('div', `▶ ${tracks[0]}`, 'app-screen');
    const ctrls = el('div', null, 'workflow-controls');
    btn(ctrls, '🔀 Piste Aléatoire', () => { i = (i + 1) % tracks.length; bR.textContent = `Piste ${i + 1}/4`; screen.textContent = `▶ ${tracks[i]}`; });
    shell.append(screen, ctrls);
  };

  // C35. FruityTag FindMy
  demos['fruitytag-findmy'] = root => {
    const {shell, bR} = mkShell(root, 'FruityTag — Balise nRF52840 Find My', 'ZEPHYR RTOS', '11 mois');
    let ms = 2000;
    const screen = el('div', '', 'app-screen');
    const render = () => {
      const m = Math.round((ms / 2000) * 11);
      bR.textContent = `~${m} mois`;
      screen.textContent = `SoC : SuperMini nRF52840 · ADV : ${ms} ms · Autonomie CR2032 : ~${m} mois`;
    };
    const ctrls = el('div', null, 'workflow-controls');
    btn(ctrls, 'Éco (+500 ms)', () => { ms = Math.min(5000, ms + 500); render(); });
    btn(ctrls, 'Précis (−500 ms)', () => { ms = Math.max(500, ms - 500); render(); });
    render(); shell.append(screen, ctrls);
  };

  // C36. MetaChess
  demos['metachess-ia-chiqu-enne-raccourcis-ray-ban-meta'] = root => {
    const {shell, bR} = mkShell(root, 'MetaChess — Vision POV & Stockfish', 'RAY-BAN META', '+0.35');
    const grid = el('div', null, 'app-grid-tiles'), screen = el('div', '🎧 Audio lunettes : "Joue O-O (Roque), +0.35"', 'app-screen');
    [['Ouverture Italienne', 'O-O (Roque)', '+0.35'], ['Défense Sicilienne', 'Cf3', '+0.28'], ['Finale Tour+Pion', 'Td7+', '+1.40']].forEach(([pos, mv, ev], i) => {
      const t = el('button', pos, 'app-tile' + (i === 0 ? ' active' : '')); t.type = 'button';
      t.addEventListener('click', () => {
        grid.querySelectorAll('.app-tile').forEach(x => x.classList.remove('active')); t.classList.add('active');
        bR.textContent = ev; screen.textContent = `🎧 Audio lunettes : "Joue ${mv} (${ev})"`;
      });
      grid.append(t);
    });
    shell.append(screen, grid);
  };

  // C37. MineMesh
  demos['minemesh-r-seau-distribu-sync-p2p-minecraft-offline'] = root => {
    const {shell, bR} = mkShell(root, 'MineMesh — Relais P2P Minecraft LAN', 'DELTA SYNC', '4 Joueurs');
    let peers = 4;
    const screen = el('div', '', 'app-screen');
    const render = () => { bR.textContent = `${peers} Joueurs`; screen.textContent = `Hôte (0 ms) + ${peers - 1} pair(s) P2P (18 ms) · Chunks compressés`; };
    const ctrls = el('div', null, 'workflow-controls');
    btn(ctrls, '+1 Pair', () => { peers = Math.min(16, peers + 1); render(); });
    btn(ctrls, '−1 Pair', () => { peers = Math.max(1, peers - 1); render(); });
    render(); shell.append(screen, ctrls);
  };

  // C38. SwitchHorizon
  demos['switchhorizon-port-natif-minecraft-rust-sur-nintendo-switch'] = root => {
    const {shell, bR} = mkShell(root, 'SwitchHorizon — Moteur ARM64 Rust/Zig', 'LIBNX HORIZON', '60 FPS');
    let chunks = 10;
    const screen = el('div', '', 'app-screen');
    const render = () => {
      const fps = Math.max(30, 60 - Math.max(0, chunks - 10) * 4);
      bR.textContent = `${fps} FPS`;
      screen.textContent = `ARM64 Cortex-A57 · Distance : ${chunks} chunks · ${fps} FPS (720p/1080p)`;
    };
    const ctrls = el('div', null, 'workflow-controls');
    btn(ctrls, '+2 Chunks', () => { chunks = Math.min(16, chunks + 2); render(); });
    btn(ctrls, '−2 Chunks', () => { chunks = Math.max(4, chunks - 2); render(); });
    render(); shell.append(screen, ctrls);
  };

  // C39. iOS 18 Security Lab
  demos['ios-18-security-lab-recherche-vuln-rabilit-s-patch-diffing'] = root => {
    const {shell, bR} = mkShell(root, 'iOS 18 Security Lab — Patch Diffing', 'IPHONE 14,2', '14 Symboles');
    const grid = el('div', null, 'app-grid-tiles'), screen = el('div', 'kernelcache.release.iphone14,2 · 14 fonctions diffées', 'app-screen');
    ['kernelcache.release', 'dyld_shared_cache_arm64e', 'WebKit.framework'].forEach((b, i) => {
      const t = el('button', b, 'app-tile' + (i === 0 ? ' active' : '')); t.type = 'button';
      t.addEventListener('click', () => {
        grid.querySelectorAll('.app-tile').forEach(x => x.classList.remove('active')); t.classList.add('active');
        bR.textContent = b; screen.textContent = `Diff IPSW terminé sur ${b} · Cartographie CNA prête`;
      });
      grid.append(t);
    });
    shell.append(grid, screen);
  };

  // C40. DNS Jumper
  demos['dns-jumper-optimiseur-benchmark-dns-windows'] = root => {
    const {shell, bR} = mkShell(root, 'DNS Jumper — Benchmark Latence', 'CLOUDFLARE 1.1.1.1', '9 ms');
    const screen = el('div', '', 'app-screen');
    screen.style.whiteSpace = 'pre-line';
    const run = () => {
      const cf = 7 + Math.floor(Math.random() * 5);
      bR.textContent = `1.1.1.1 (${cf} ms)`;
      screen.textContent = `Cloudflare 1.1.1.1 : ${cf} ms  ██████████ (Plus rapide)\nQuad9      9.9.9.9 : ${cf + 5} ms  ████████\nGoogle     8.8.8.8 : ${cf + 7} ms  ███████\nAdGuard    94.140.14.14 : ${cf + 10} ms █████`;
    };
    const ctrls = el('div', null, 'workflow-controls');
    btn(ctrls, '⚡ Relancer Benchmark', run);
    run(); shell.append(screen, ctrls);
  };

  // C41. TiWeb
  demos['tiweb-passerelle-webusb-calculatrices-ti'] = root => {
    const {shell, bR} = mkShell(root, 'TiWeb — Passerelle WebUSB TI', 'WEBUSB PRÊT', 'TI-83 CE');
    const meter = el('div', null, 'app-meter'), bar = el('div', null, 'app-meter-bar');
    bar.style.width = '100%'; meter.append(bar);
    const screen = el('div', 'Périphérique : TI-83 Premium CE · BALATRO.8xp (48 Ko) prêt', 'app-screen');
    const ctrls = el('div', null, 'workflow-controls');
    btn(ctrls, '📤 Envoyer .8xp vers TI', () => { bR.textContent = 'TRANSFÉRÉ 100%'; screen.textContent = '✅ BALATRO.8xp stocké en Archive RAM sur TI-83 Premium CE.'; });
    shell.append(meter, screen, ctrls);
  };

  // C42. WinPE SAM Bypass
  demos['winpe-sam-bypass-kit-maintenance-hors-ligne-windows'] = root => {
    const {shell, bR} = mkShell(root, 'WinPE SAM Bypass — Maintenance Hors-Ligne', 'WINPE POWERSHELL', 'SAM.bak');
    const screen = el('div', 'Partition détectée : C:\\Windows\\System32\\config\\SAM', 'app-screen');
    const ctrls = el('div', null, 'workflow-controls');
    btn(ctrls, '💾 Sauvegarder Ruche SAM', () => { bR.textContent = 'SAUVEGARDE OK'; screen.textContent = '✅ SAM.bak + SYSTEM.bak créés · Récupération locale prête.'; });
    shell.append(screen, ctrls);
  };

  // C43. Me2
  demos['me2-mod-lisation-cognitive-clone-prompt-priv'] = root => {
    const {shell, bR} = mkShell(root, 'Me2 — Modélisation Cognitive', 'ARBRE DÉCISIONNEL', 'Technique');
    const grid = el('div', null, 'app-grid-tiles'), screen = el('div', 'Heuristique : Impact long terme > Gain court terme (3 points max)', 'app-screen');
    ['Arbitrage Technique', 'Négociation / Vente', 'Priorisation Temps'].forEach((c, i) => {
      const t = el('button', c, 'app-tile' + (i === 0 ? ' active' : '')); t.type = 'button';
      t.addEventListener('click', () => {
        grid.querySelectorAll('.app-tile').forEach(x => x.classList.remove('active')); t.classList.add('active');
        bR.textContent = c; screen.textContent = `Contexte "${c}" calibré · Sortie directe en 3 points.`;
      });
      grid.append(t);
    });
    shell.append(grid, screen);
  };

  // C44. MultiServ
  demos['multiserv'] = root => {
    const {shell, bR} = mkShell(root, 'MultiServ — Flasheur Debian & Cloud-Init', 'DEBIAN 12', 'Ed25519');
    const grid = el('div', null, 'app-grid-tiles'), screen = el('div', '', 'app-screen');
    screen.style.whiteSpace = 'pre-line';
    ['Docker + Traefik', 'PostgreSQL + Redis', 'Node.js + Nginx'].forEach((r, i) => {
      const t = el('button', r, 'app-tile' + (i === 0 ? ' active' : '')); t.type = 'button';
      t.addEventListener('click', () => {
        grid.querySelectorAll('.app-tile').forEach(x => x.classList.remove('active')); t.classList.add('active');
        bR.textContent = r; screen.textContent = `#cloud-config\nhostname: debian-prod-01\npackages: [${r}]`;
      });
      grid.append(t);
    });
    screen.textContent = '#cloud-config\nhostname: debian-prod-01\npackages: [Docker + Traefik]';
    shell.append(grid, screen);
  };

  // C45. GambleServeur
  demos['gambleserveur'] = root => {
    const {shell, bR} = mkShell(root, 'GambleServeur — Lucky Blocks & Arène PvP', 'FORGE 1.20.1', 'PvP Actif');
    const loots = ['⚔️ Épée Tranchant V', '🛡️ Armure Diamant P4', '💣 Pluie de TNT (Piège !)', '🪙 32× Lingots d’Or', '🏹 Arc Flamme II'];
    const screen = el('div', 'Cliquez pour ouvrir un Lucky Block dans l’arène !', 'app-screen');
    const ctrls = el('div', null, 'workflow-controls');
    btn(ctrls, '🎲 Ouvrir Lucky Block', () => {
      const l = loots[Math.floor(Math.random() * loots.length)];
      bR.textContent = 'OUVERT'; screen.textContent = `✨ Récompense Lucky Block : ${l}`;
    });
    shell.append(screen, ctrls);
  };
})();

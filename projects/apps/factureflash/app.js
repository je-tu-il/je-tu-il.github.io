import {
  VAT_RATES,
  addDaysISO,
  buildRevenueChartSVG,
  calculateDocumentTotals,
  computeRevenueStats,
  convertQuoteToInvoice,
  formatMoney,
  generateDocumentNumber,
  generateInvoicePDF,
  resolveDocumentStatus,
  toISODate
} from './core.js';

import {
  MONETIZATION_CONFIG,
  getEntitlement,
  renderPaywallModal,
  restorePurchases,
  setEntitlement
} from './monetization.js';

const STORAGE_KEY = 'factureflash_state_v1';

const I18N = {
  fr: {
    tagline: 'Factures & Devis PDF',
    nav_dashboard: 'Activité',
    nav_docs: 'Factures',
    nav_clients: 'Clients',
    nav_profile: 'Profil',
    revenue_paid: 'CA Encaissé (TTC)',
    pending: 'En attente',
    overdue: 'En retard',
    paid_rate: 'Taux encaissé',
    rev_6m: 'Évolution du CA (6 mois)',
    recent_docs: 'Documents récents',
    new_invoice: '+ Facture',
    new_quote: '+ Devis',
    all: 'Tous',
    invoices: 'Factures',
    quotes: 'Devis',
    draft: 'Brouillon',
    sent: 'Envoyée',
    paid: 'Payée',
    st_overdue: 'En retard',
    export_pdf: 'PDF',
    mark_sent: 'Envoyée',
    mark_paid: 'Payée',
    to_invoice: '→ Facture',
    delete: 'Suppr.',
    doc_type: 'Type de document',
    invoice_lbl: 'Facture (FAC)',
    quote_lbl: 'Devis (DEV)',
    client_lbl: 'Client',
    issue_date: 'Date d’émission',
    due_date: 'Date d’échéance',
    line_items: 'Prestations / Lignes',
    add_line: '+ Ajouter une ligne',
    desc_ph: 'Développement mobile / Conseil...',
    qty: 'Qté',
    unit_price: 'PU HT',
    vat: 'TVA %',
    discount: 'Remise (%)',
    notes: 'Notes / Conditions (optionnel)',
    save_doc: 'Enregistrer & Générer',
    subtotal_ht: 'Sous-total HT',
    total_vat: 'TVA',
    total_ttc: 'Net à payer TTC',
    add_client: '+ Nouveau client',
    client_name: 'Nom / Société',
    client_email: 'E-mail',
    client_address: 'Adresse',
    client_siret: 'SIRET (optionnel)',
    save_client: 'Enregistrer client',
    issuer_title: 'Profil Émetteur (SIRET & IBAN)',
    company_name: 'Raison sociale / Nom commercial',
    full_name: 'Nom du dirigeant',
    siret: 'Numéro SIRET',
    address: 'Adresse professionnelle',
    email: 'E-mail pro',
    phone: 'Téléphone',
    iban: 'IBAN',
    bic: 'BIC',
    vat_exempt: 'Auto-entrepreneur (TVA non applicable, art. 293 B CGI)',
    signature_title: 'Signature manuscrite (intégrée au PDF)',
    clear_sig: 'Effacer signature',
    sig_hint: 'Signez au doigt ou à la souris dans le cadre blanc ci-dessus.',
    pro_active: 'FactureFlash Pro actif',
    pro_free: 'Version gratuite (3 docs/mois)',
    upgrade: 'Passer Pro / À vie',
    restore: 'Restaurer achats',
    legal: 'Confidentialité & Conditions',
    reset: 'Effacer toutes les données',
    reset_confirm: 'Effacer toutes les factures, clients et réglages locaux ?',
    pdf_ready: 'PDF généré : {file}',
    doc_saved: 'Document enregistré !',
    converted: 'Devis converti en facture !',
    limit_msg: 'La version gratuite inclut 3 documents par mois. Passez à FactureFlash Pro (ou Licence À vie) pour facturer en illimité.',
    pro_unlocked: 'FactureFlash Pro activé !',
    restored_ok: 'Achats restaurés.',
    restored_none: 'Aucun achat actif trouvé.',
    skip: 'Passer',
    next: 'Suivant',
    start: 'Commencer',
    onboard: [
      { ico: '⚡', title: 'Facturez en 30 secondes', body: 'Créez factures et devis conformes (SIRET, IBAN, Art. 293 B CGI ou TVA) directement depuis votre téléphone.' },
      { ico: '✍️', title: 'Signez au doigt, exportez en PDF', body: 'Votre signature manuscrite est dessinée en vecteurs nets sur un vrai PDF A4 généré 100 % hors-ligne.' },
      { ico: '📈', title: 'Suivez votre CA & impayés', body: 'Convertissez vos devis en factures en 1 tap et repérez immédiatement les factures en retard.' }
    ]
  },
  en: {
    tagline: 'PDF Invoices & Quotes',
    nav_dashboard: 'Overview',
    nav_docs: 'Invoices',
    nav_clients: 'Clients',
    nav_profile: 'Profile',
    revenue_paid: 'Collected Revenue',
    pending: 'Pending',
    overdue: 'Overdue',
    paid_rate: 'Paid Rate',
    rev_6m: '6-Month Revenue',
    recent_docs: 'Recent Documents',
    new_invoice: '+ Invoice',
    new_quote: '+ Quote',
    all: 'All',
    invoices: 'Invoices',
    quotes: 'Quotes',
    draft: 'Draft',
    sent: 'Sent',
    paid: 'Paid',
    st_overdue: 'Overdue',
    export_pdf: 'PDF',
    mark_sent: 'Mark Sent',
    mark_paid: 'Mark Paid',
    to_invoice: '→ Invoice',
    delete: 'Delete',
    doc_type: 'Document Type',
    invoice_lbl: 'Invoice (FAC)',
    quote_lbl: 'Quote (DEV)',
    client_lbl: 'Client',
    issue_date: 'Issue Date',
    due_date: 'Due Date',
    line_items: 'Line Items',
    add_line: '+ Add Line Item',
    desc_ph: 'Consulting / Design sprint...',
    qty: 'Qty',
    unit_price: 'Unit Price',
    vat: 'Tax %',
    discount: 'Discount (%)',
    notes: 'Notes / Payment terms (optional)',
    save_doc: 'Save Document',
    subtotal_ht: 'Subtotal',
    total_vat: 'Tax / VAT',
    total_ttc: 'Total Due',
    add_client: '+ New Client',
    client_name: 'Client / Company Name',
    client_email: 'Email',
    client_address: 'Address',
    client_siret: 'Tax ID / SIRET (optional)',
    save_client: 'Save Client',
    issuer_title: 'Issuer Profile (Tax ID & IBAN)',
    company_name: 'Business / Studio Name',
    full_name: 'Your Full Name',
    siret: 'Tax ID / SIRET',
    address: 'Business Address',
    email: 'Business Email',
    phone: 'Phone',
    iban: 'IBAN',
    bic: 'BIC / SWIFT',
    vat_exempt: 'VAT Exempt (French Art. 293 B CGI)',
    signature_title: 'Handwritten Signature (embedded in PDF)',
    clear_sig: 'Clear Signature',
    sig_hint: 'Draw with your finger or mouse in the white box above.',
    pro_active: 'FactureFlash Pro Active',
    pro_free: 'Free Tier (3 docs/month)',
    upgrade: 'Upgrade / Lifetime',
    restore: 'Restore Purchases',
    legal: 'Privacy Policy & Terms',
    reset: 'Reset All Data',
    reset_confirm: 'Erase all local invoices, clients, and profile settings?',
    pdf_ready: 'PDF exported: {file}',
    doc_saved: 'Document saved!',
    converted: 'Quote converted to Invoice!',
    limit_msg: 'Free tier includes 3 documents per month. Unlock FactureFlash Pro or Lifetime for unlimited clean PDFs.',
    pro_unlocked: 'FactureFlash Pro unlocked!',
    restored_ok: 'Purchases restored.',
    restored_none: 'No active purchase found.',
    skip: 'Skip',
    next: 'Next',
    start: 'Get Started',
    onboard: [
      { ico: '⚡', title: 'Invoice Clients in 30 Seconds', body: 'Build clean, compliant invoices & quotes with Tax ID, IBAN, and automatic numbering right from your phone.' },
      { ico: '✍️', title: 'Sign & Export Native A4 PDF', body: 'Draw your signature once and embed sharp vector strokes into offline-generated PDF files.' },
      { ico: '📈', title: 'Track Paid & Overdue Cashflow', body: 'Convert quotes into invoices in 1 tap and spot overdue payments immediately.' }
    ]
  }
};

function defaultState() {
  const today = toISODate(new Date());
  const c1Id = 'cli_atelier';
  const c2Id = 'cli_nova';
  return {
    lang: (navigator.language || 'fr').toLowerCase().startsWith('fr') ? 'fr' : 'en',
    theme: 'dark',
    currency: 'EUR',
    onboarded: true,
    issuer: {
      companyName: 'Studio Indépendant',
      fullName: 'Alex Martin',
      siret: '892 451 203 00018',
      address: '24 rue des Lilas, 69003 Lyon, France',
      email: 'contact@studio-indep.fr',
      phone: '+33 6 12 34 56 78',
      iban: 'FR76 3000 6000 0112 3456 7890 189',
      bic: 'AGRIFRPP',
      vatExempt: true
    },
    signatureStrokes: [],
    clients: [
      { id: c1Id, name: 'Atelier Lumière SAS', email: 'compta@atelierlumiere.fr', address: '8 place Bellecour, 69002 Lyon', siret: '812 300 445 00021' },
      { id: c2Id, name: 'Nova Digital Agency', email: 'billing@novadigital.io', address: '42 rue de Rivoli, 75004 Paris', siret: '904 112 889 00014' }
    ],
    documents: [
      {
        id: 'doc_seed_1',
        type: 'invoice',
        number: `FAC-${today.slice(0, 4)}-001`,
        clientId: c1Id,
        status: 'paid',
        issueDate: addDaysISO(today, -18),
        dueDate: addDaysISO(today, 12),
        vatExempt: true,
        discountPercent: 0,
        notes: 'Règlement à 30 jours par virement bancaire.',
        items: [
          { description: 'Conception UI/UX Application Mobile', qty: 3, unitPrice: 550, vatRate: 0 },
          { description: 'Intégration & Livraison Store', qty: 1, unitPrice: 650, vatRate: 0 }
        ]
      },
      {
        id: 'doc_seed_2',
        type: 'quote',
        number: `DEV-${today.slice(0, 4)}-001`,
        clientId: c2Id,
        status: 'sent',
        issueDate: today,
        dueDate: addDaysISO(today, 30),
        vatExempt: true,
        discountPercent: 0,
        notes: 'Devis valable 30 jours.',
        items: [
          { description: 'Audit Performance & Refactoring', qty: 2, unitPrice: 600, vatRate: 0 }
        ]
      }
    ]
  };
}

let state = loadState();
let currentTab = 'dashboard';
let docFilter = 'all';

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    return { ...defaultState(), ...JSON.parse(raw) };
  } catch {
    return defaultState();
  }
}

function saveState() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {}
}

function t(k) { return I18N[state.lang]?.[k] ?? I18N.fr[k] ?? k; }
function haptic(style = 'Light') { try { window.Capacitor?.Plugins?.Haptics?.impact({ style }); } catch {} }

let toastTimer;
function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2500);
}

function esc(str) {
  return String(str ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

function getClient(id) {
  return state.clients.find((c) => c.id === id) || { name: 'Client', email: '', address: '' };
}

function openPaywall(reason = '') {
  haptic('Medium');
  renderPaywallModal({
    lang: state.lang,
    reason,
    onSubscribed: () => {
      showToast(t('pro_unlocked'));
      render();
    },
    onOpenLegal: (kind) => openLegalModal(kind)
  });
}

function openLegalModal(kind = 'privacy') {
  const existing = document.getElementById('legal-modal');
  if (existing) existing.remove();
  const isFr = state.lang === 'fr';
  const overlay = document.createElement('div');
  overlay.id = 'legal-modal';
  overlay.className = 'modal-overlay open';
  overlay.innerHTML = `
    <div class="modal-sheet" role="dialog" aria-modal="true">
      <button class="modal-close" id="legal-close">✕</button>
      <h3>${kind === 'terms' ? (isFr ? 'Conditions d’utilisation' : 'Terms of Use') : (isFr ? 'Politique de confidentialité' : 'Privacy Policy')}</h3>
      <p class="muted-text">
        ${isFr
          ? 'FactureFlash (com.jetuil.factureflash) conserve vos factures, clients, coordonnées SIRET/IBAN et signature exclusivement en local sur votre appareil. Les fichiers PDF sont générés hors-ligne sans aucun envoi serveur. Les achats Pro et Licence À vie sont gérés par l’App Store (StoreKit 2) ou Google Play.'
          : 'FactureFlash (com.jetuil.factureflash) stores all invoices, clients, business profile, and signatures locally on your device. PDFs are rendered offline with zero server uploads. Pro plans and Lifetime Unlock are billed via Apple App Store (StoreKit 2) or Google Play.'}
      </p>
      <button class="btn btn-primary btn-full" id="legal-ok">OK</button>
    </div>
  `;
  document.body.appendChild(overlay);
  const close = () => overlay.remove();
  overlay.querySelector('#legal-close').addEventListener('click', close);
  overlay.querySelector('#legal-ok').addEventListener('click', close);
}

function openOnboarding() {
  let step = 0;
  const slides = t('onboard');
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay open';

  const draw = () => {
    const s = slides[step];
    overlay.innerHTML = `
      <div class="modal-sheet" style="text-align:center;">
        <div style="font-size:42px;margin-bottom:8px;">${s.ico}</div>
        <h2 style="margin:6px 0 8px;">${s.title}</h2>
        <p class="muted-text">${s.body}</p>
        <div class="onboard-dots">
          ${slides.map((_, i) => `<span class="onboard-dot ${i === step ? 'active' : ''}"></span>`).join('')}
        </div>
        <div style="display:flex;gap:10px;margin-top:14px;">
          <button class="btn btn-secondary" style="flex:1;" id="ob-skip">${t('skip')}</button>
          <button class="btn btn-primary" style="flex:2;" id="ob-next">${step === slides.length - 1 ? t('start') : t('next')}</button>
        </div>
      </div>
    `;
    overlay.querySelector('#ob-skip').addEventListener('click', finish);
    overlay.querySelector('#ob-next').addEventListener('click', () => {
      haptic('Light');
      if (step < slides.length - 1) { step += 1; draw(); } else finish();
    });
  };
  const finish = () => { state.onboarded = true; saveState(); overlay.remove(); };
  document.body.appendChild(overlay);
  draw();
}

async function exportDocumentPDF(doc) {
  const ent = getEntitlement();
  const client = getClient(doc.clientId);
  const pdf = generateInvoicePDF(doc, state.issuer, client, {
    lang: state.lang,
    currency: state.currency,
    watermark: !ent.isPro,
    signatureStrokes: state.signatureStrokes
  });

  haptic('Medium');

  // Native Capacitor Filesystem + Share bridge when on iOS/Android
  const plugins = window.Capacitor?.Plugins;
  if (plugins?.Filesystem?.writeFile && plugins?.Share?.share) {
    try {
      const saved = await plugins.Filesystem.writeFile({
        path: pdf.filename,
        data: pdf.base64,
        directory: 'CACHE'
      });
      await plugins.Share.share({
        title: pdf.filename,
        url: saved.uri
      });
      showToast(t('pdf_ready').replace('{file}', pdf.filename));
      return;
    } catch {}
  }

  // Browser download fallback
  const blob = new Blob([pdf.bytes], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = pdf.filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
  showToast(t('pdf_ready').replace('{file}', pdf.filename));
}

function openDocBuilder(defaultType = 'invoice') {
  const ent = getEntitlement();
  const thisMonth = toISODate(new Date()).slice(0, 7);
  const monthDocs = state.documents.filter((d) => String(d.issueDate || '').startsWith(thisMonth)).length;
  if (!ent.isPro && monthDocs >= MONETIZATION_CONFIG.FREE_MONTHLY_DOC_LIMIT) {
    openPaywall(t('limit_msg'));
    return;
  }

  const today = toISODate(new Date());
  let draftItems = [{ description: '', qty: 1, unitPrice: 450, vatRate: state.issuer.vatExempt ? 0 : 20 }];
  let draftType = defaultType;
  let draftDiscount = 0;

  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay open';
  overlay.innerHTML = `
    <div class="modal-sheet" role="dialog" aria-modal="true">
      <div class="sheet-handle"></div>
      <button class="modal-close" id="builder-close">✕</button>
      <h3 style="margin:0 0 12px;" id="builder-heading">${defaultType === 'quote' ? t('new_quote') : t('new_invoice')}</h3>
      <form id="doc-form" class="field-grid">
        <div class="field-row-2">
          <label class="field">
            ${t('doc_type')}
            <select name="type" id="bf-type">
              <option value="invoice" ${defaultType === 'invoice' ? 'selected' : ''}>${t('invoice_lbl')}</option>
              <option value="quote" ${defaultType === 'quote' ? 'selected' : ''}>${t('quote_lbl')}</option>
            </select>
          </label>
          <label class="field">
            ${t('client_lbl')}
            <select name="clientId">
              ${state.clients.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}
            </select>
          </label>
        </div>
        <div class="field-row-2">
          <label class="field">${t('issue_date')}<input name="issueDate" type="date" value="${today}" /></label>
          <label class="field">${t('due_date')}<input name="dueDate" type="date" value="${addDaysISO(today, 30)}" /></label>
        </div>

        <div class="section-head" style="margin:4px 0 0;">
          <span class="eyebrow">${t('line_items')}</span>
          <button type="button" class="btn btn-secondary btn-sm" id="bf-add-line">${t('add_line')}</button>
        </div>
        <div id="bf-lines" class="field-grid"></div>

        <div class="field-row-2">
          <label class="field">${t('discount')}<input name="discount" id="bf-discount" type="number" min="0" max="100" step="1" value="0" /></label>
          <label class="field">${t('notes')}<input name="notes" placeholder="Virement 30j..." /></label>
        </div>

        <div class="totals-banner" id="bf-totals"></div>
        <button type="submit" class="btn btn-primary btn-full btn-lg">${t('save_doc')}</button>
      </form>
    </div>
  `;

  document.body.appendChild(overlay);
  overlay.querySelector('#builder-close').addEventListener('click', () => overlay.remove());

  const linesEl = overlay.querySelector('#bf-lines');
  const totalsEl = overlay.querySelector('#bf-totals');

  const updateTotals = () => {
    const res = calculateDocumentTotals(draftItems, {
      vatExempt: state.issuer.vatExempt,
      discountPercent: draftDiscount
    });
    totalsEl.innerHTML = `
      <div class="totals-row"><span>${t('subtotal_ht')}</span><strong>${formatMoney(res.subtotalHT, state.currency, state.lang)}</strong></div>
      <div class="totals-row"><span>${t('total_vat')} ${res.vatExempt ? '(Art. 293 B)' : ''}</span><strong>${formatMoney(res.totalVAT, state.currency, state.lang)}</strong></div>
      <div class="totals-row totals-ttc"><span>${t('total_ttc')}</span><span>${formatMoney(res.totalTTC, state.currency, state.lang)}</span></div>
    `;
  };

  const renderLines = () => {
    linesEl.innerHTML = draftItems.map((it, idx) => `
      <div class="line-item-box" data-idx="${idx}">
        <input data-field="description" placeholder="${t('desc_ph')}" value="${esc(it.description)}" required />
        <div class="field-row-3">
          <input data-field="qty" type="number" step="0.5" min="0.5" value="${it.qty}" aria-label="${t('qty')}" />
          <input data-field="unitPrice" type="number" step="0.01" min="0" value="${it.unitPrice}" aria-label="${t('unit_price')}" />
          <select data-field="vatRate" ${state.issuer.vatExempt ? 'disabled' : ''}>
            ${VAT_RATES.map((r) => `<option value="${r}" ${Number(it.vatRate) === r ? 'selected' : ''}>${r}%</option>`).join('')}
          </select>
        </div>
        ${draftItems.length > 1 ? `<button type="button" class="btn btn-danger btn-sm" data-rm="${idx}">${t('delete')}</button>` : ''}
      </div>
    `).join('');

    linesEl.querySelectorAll('.line-item-box').forEach((box) => {
      const idx = Number(box.dataset.idx);
      box.querySelectorAll('[data-field]').forEach((input) => {
        input.addEventListener('input', () => {
          const f = input.dataset.field;
          draftItems[idx][f] = f === 'description' ? input.value : Number(input.value);
          updateTotals();
        });
      });
      box.querySelector('[data-rm]')?.addEventListener('click', () => {
        draftItems.splice(idx, 1);
        renderLines();
      });
    });
    updateTotals();
  };

  overlay.querySelector('#bf-add-line').addEventListener('click', () => {
    draftItems.push({ description: '', qty: 1, unitPrice: 200, vatRate: state.issuer.vatExempt ? 0 : 20 });
    renderLines();
  });

  overlay.querySelector('#bf-discount').addEventListener('input', (e) => {
    draftDiscount = Number(e.target.value) || 0;
    updateTotals();
  });

  overlay.querySelector('#bf-type').addEventListener('change', (e) => {
    draftType = e.target.value;
    overlay.querySelector('#builder-heading').textContent = draftType === 'quote' ? t('new_quote') : t('new_invoice');
  });

  overlay.querySelector('#doc-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const form = e.target;
    const issueDate = form.issueDate.value || today;
    const number = generateDocumentNumber(draftType, state.documents, Number(issueDate.slice(0, 4)));
    const doc = {
      id: `doc_${Date.now().toString(36)}`,
      type: draftType,
      number,
      clientId: form.clientId.value,
      status: 'draft',
      issueDate,
      dueDate: form.dueDate.value || addDaysISO(issueDate, 30),
      vatExempt: state.issuer.vatExempt,
      discountPercent: draftDiscount,
      notes: form.notes.value.trim(),
      items: draftItems.map((it) => ({ ...it }))
    };
    state.documents.unshift(doc);
    saveState();
    haptic('Medium');
    overlay.remove();
    showToast(t('doc_saved'));
    currentTab = 'docs';
    render();
  });

  renderLines();
}

function openClientModal() {
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay open';
  overlay.innerHTML = `
    <div class="modal-sheet">
      <div class="sheet-handle"></div>
      <button class="modal-close" id="cli-close">✕</button>
      <h3 style="margin:0 0 12px;">${t('add_client')}</h3>
      <form id="cli-form" class="field-grid">
        <label class="field">${t('client_name')}<input name="name" required placeholder="Acme SAS" /></label>
        <label class="field">${t('client_email')}<input name="email" type="email" placeholder="billing@acme.fr" /></label>
        <label class="field">${t('client_address')}<input name="address" placeholder="12 avenue Jean Jaurès, Paris" /></label>
        <label class="field">${t('client_siret')}<input name="siret" placeholder="812 345 678 00012" /></label>
        <button type="submit" class="btn btn-primary btn-full btn-lg">${t('save_client')}</button>
      </form>
    </div>
  `;
  document.body.appendChild(overlay);
  overlay.querySelector('#cli-close').addEventListener('click', () => overlay.remove());
  overlay.querySelector('#cli-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const f = e.target;
    state.clients.unshift({
      id: `cli_${Date.now().toString(36)}`,
      name: f.name.value.trim(),
      email: f.email.value.trim(),
      address: f.address.value.trim(),
      siret: f.siret.value.trim()
    });
    saveState();
    haptic('Medium');
    overlay.remove();
    render();
  });
}

function renderDocCard(doc) {
  const client = getClient(doc.clientId);
  const totals = calculateDocumentTotals(doc.items, { vatExempt: doc.vatExempt, discountPercent: doc.discountPercent });
  const status = resolveDocumentStatus(doc);
  const statusLabels = { draft: t('draft'), sent: t('sent'), paid: t('paid'), overdue: t('st_overdue') };

  return `
    <div class="doc-card">
      <div class="doc-top">
        <div>
          <div class="doc-num">${esc(doc.number)} <span class="status-pill st-${status}">${statusLabels[status]}</span></div>
          <div class="doc-client">${esc(client.name)} • ${doc.issueDate}</div>
        </div>
        <div class="doc-amount">${formatMoney(totals.totalTTC, state.currency, state.lang)}</div>
      </div>
      <div class="doc-actions">
        <button type="button" class="btn btn-primary btn-sm" data-pdf="${doc.id}">📥 ${t('export_pdf')}</button>
        ${status === 'draft' ? `<button type="button" class="btn btn-secondary btn-sm" data-status="${doc.id}:sent">✉️ ${t('mark_sent')}</button>` : ''}
        ${status !== 'paid' && doc.type === 'invoice' ? `<button type="button" class="btn btn-paid btn-sm" data-status="${doc.id}:paid">✓ ${t('mark_paid')}</button>` : ''}
        ${doc.type === 'quote' ? `<button type="button" class="btn btn-secondary btn-sm" data-convert="${doc.id}">${t('to_invoice')}</button>` : ''}
        <button type="button" class="btn btn-danger btn-sm" style="margin-left:auto;" data-del-doc="${doc.id}">${t('delete')}</button>
      </div>
    </div>
  `;
}

function renderDashboard(stats) {
  return `
    <section class="card hero-card">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
        <span class="eyebrow">${t('revenue_paid')}</span>
        <div style="display:flex;gap:6px;">
          <button type="button" class="btn btn-secondary btn-sm" id="dash-quote">${t('new_quote')}</button>
          <button type="button" class="btn btn-primary btn-sm" id="dash-invoice">${t('new_invoice')}</button>
        </div>
      </div>
      <div class="big-figure">${formatMoney(stats.paidRevenue, state.currency, state.lang)}</div>
      <div class="kpi-row">
        <div class="kpi-box">
          <div class="kpi-label">${t('pending')}</div>
          <div class="kpi-val val-pending">${formatMoney(stats.pendingRevenue, state.currency, state.lang)}</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-label">${t('overdue')}</div>
          <div class="kpi-val val-overdue">${formatMoney(stats.overdueRevenue, state.currency, state.lang)}</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-label">${t('paid_rate')}</div>
          <div class="kpi-val val-paid">${stats.paidRate}%</div>
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-head"><h2 class="section-title">${t('rev_6m')}</h2></div>
      ${buildRevenueChartSVG(stats.monthlySeries, state.currency)}
    </section>

    <section class="card">
      <div class="section-head"><h2 class="section-title">${t('recent_docs')}</h2></div>
      <div class="doc-list">
        ${state.documents.slice(0, 4).map(renderDocCard).join('') || '<div class="muted-text">—</div>'}
      </div>
    </section>
  `;
}

function renderDocsTab() {
  const filtered = state.documents.filter((d) => {
    if (docFilter === 'all') return true;
    if (docFilter === 'invoice' || docFilter === 'quote') return d.type === docFilter;
    return resolveDocumentStatus(d) === docFilter;
  });

  return `
    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
      <h2 class="section-title" style="font-size:18px;">${t('nav_docs')} (${state.documents.length})</h2>
      <div style="display:flex;gap:6px;">
        <button type="button" class="btn btn-secondary btn-sm" id="docs-quote">${t('new_quote')}</button>
        <button type="button" class="btn btn-primary btn-sm" id="docs-invoice">${t('new_invoice')}</button>
      </div>
    </div>

    <div class="chip-row">
      ${[
        ['all', t('all')],
        ['invoice', t('invoices')],
        ['quote', t('quotes')],
        ['paid', t('paid')],
        ['sent', t('sent')],
        ['overdue', t('st_overdue')]
      ].map(([k, lbl]) => `<button type="button" class="chip ${docFilter === k ? 'active' : ''}" data-filter="${k}">${lbl}</button>`).join('')}
    </div>

    <div class="doc-list">
      ${filtered.map(renderDocCard).join('') || '<div class="card muted-text" style="text-align:center;">—</div>'}
    </div>
  `;
}

function renderClientsTab() {
  return `
    <div style="display:flex;justify-content:space-between;align-items:center;">
      <h2 class="section-title" style="font-size:18px;">${t('nav_clients')} (${state.clients.length})</h2>
      <button type="button" class="btn btn-primary btn-sm" id="btn-add-client">${t('add_client')}</button>
    </div>
    <div class="doc-list">
      ${state.clients.map((c) => {
        const billed = state.documents
          .filter((d) => d.clientId === c.id && d.type === 'invoice')
          .reduce((sum, d) => sum + calculateDocumentTotals(d.items, { vatExempt: d.vatExempt, discountPercent: d.discountPercent }).totalTTC, 0);
        return `
          <div class="card" style="padding:13px;">
            <div class="doc-top">
              <div>
                <div class="doc-num">${esc(c.name)}</div>
                <div class="doc-client">${esc(c.email || c.address || '—')}</div>
                ${c.siret ? `<div class="doc-client">SIRET: ${esc(c.siret)}</div>` : ''}
              </div>
              <div class="doc-amount">${formatMoney(billed, state.currency, state.lang)}</div>
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `;
}

function renderProfileTab() {
  const ent = getEntitlement();
  const iss = state.issuer;
  return `
    <section class="card hero-card">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
        <div>
          <div class="eyebrow">FACTUREFLASH</div>
          <div style="font-size:16px;font-weight:800;margin-top:2px;">${ent.isPro ? t('pro_active') : t('pro_free')}</div>
        </div>
        ${!ent.isPro ? `<button type="button" class="btn btn-primary btn-sm" id="prof-upgrade">${t('upgrade')}</button>` : '<span class="paywall-badge">PRO</span>'}
      </div>
      <div style="display:flex;gap:8px;margin-top:12px;">
        <button type="button" class="btn btn-secondary btn-sm" style="flex:1;" id="prof-restore">${t('restore')}</button>
        <button type="button" class="btn btn-secondary btn-sm" style="flex:1;" id="prof-legal">${t('legal')}</button>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">✍️ ${t('signature_title')}</h2>
        <button type="button" class="btn btn-secondary btn-sm" id="btn-clear-sig">${t('clear_sig')}</button>
      </div>
      <canvas id="sig-canvas" class="sig-canvas" width="420" height="140"></canvas>
      <div class="muted-text" style="font-size:11.5px;margin-top:6px;">${t('sig_hint')}</div>
    </section>

    <section class="card">
      <div class="section-head"><h2 class="section-title">${t('issuer_title')}</h2></div>
      <div class="field-grid">
        <label class="toggle-row">
          <span>${t('vat_exempt')}</span>
          <input type="checkbox" id="iss-vatExempt" ${iss.vatExempt ? 'checked' : ''} />
        </label>
        <label class="field">${t('company_name')}<input data-iss="companyName" value="${esc(iss.companyName)}" /></label>
        <label class="field">${t('full_name')}<input data-iss="fullName" value="${esc(iss.fullName)}" /></label>
        <div class="field-row-2">
          <label class="field">${t('siret')}<input data-iss="siret" value="${esc(iss.siret)}" /></label>
          <label class="field">${t('phone')}<input data-iss="phone" value="${esc(iss.phone)}" /></label>
        </div>
        <label class="field">${t('address')}<input data-iss="address" value="${esc(iss.address)}" /></label>
        <label class="field">${t('email')}<input data-iss="email" type="email" value="${esc(iss.email)}" /></label>
        <label class="field">${t('iban')}<input data-iss="iban" value="${esc(iss.iban)}" /></label>
        <label class="field">${t('bic')}<input data-iss="bic" value="${esc(iss.bic)}" /></label>
        <button type="button" class="btn btn-danger btn-full" id="prof-reset">🗑️ ${t('reset')}</button>
      </div>
    </section>
  `;
}

function initSignaturePad() {
  const canvas = document.getElementById('sig-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let drawing = false;
  let currentStroke = [];

  const redraw = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const stroke of state.signatureStrokes) {
      if (stroke.length < 2) continue;
      ctx.beginPath();
      ctx.moveTo(stroke[0].x * canvas.width, stroke[0].y * canvas.height);
      for (let i = 1; i < stroke.length; i += 1) {
        ctx.lineTo(stroke[i].x * canvas.width, stroke[i].y * canvas.height);
      }
      ctx.stroke();
    }
  };

  const getNormPoint = (e) => {
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: Math.max(0, Math.min(1, (clientX - rect.left) / rect.width)),
      y: Math.max(0, Math.min(1, (clientY - rect.top) / rect.height))
    };
  };

  const start = (e) => {
    e.preventDefault();
    drawing = true;
    currentStroke = [getNormPoint(e)];
    state.signatureStrokes.push(currentStroke);
  };
  const move = (e) => {
    if (!drawing) return;
    e.preventDefault();
    currentStroke.push(getNormPoint(e));
    redraw();
  };
  const end = () => {
    if (!drawing) return;
    drawing = false;
    saveState();
  };

  canvas.addEventListener('pointerdown', start);
  canvas.addEventListener('pointermove', move);
  window.addEventListener('pointerup', end, { once: false });
  redraw();

  document.getElementById('btn-clear-sig')?.addEventListener('click', () => {
    state.signatureStrokes = [];
    saveState();
    redraw();
  });
}

function bindEvents() {
  document.getElementById('dash-invoice')?.addEventListener('click', () => openDocBuilder('invoice'));
  document.getElementById('dash-quote')?.addEventListener('click', () => openDocBuilder('quote'));
  document.getElementById('docs-invoice')?.addEventListener('click', () => openDocBuilder('invoice'));
  document.getElementById('docs-quote')?.addEventListener('click', () => openDocBuilder('quote'));
  document.getElementById('btn-add-client')?.addEventListener('click', () => openClientModal());

  document.querySelectorAll('[data-filter]').forEach((btn) => {
    btn.addEventListener('click', () => { docFilter = btn.dataset.filter; render(); });
  });

  document.querySelectorAll('[data-pdf]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const doc = state.documents.find((d) => d.id === btn.dataset.pdf);
      if (doc) exportDocumentPDF(doc);
    });
  });

  document.querySelectorAll('[data-status]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const [id, st] = btn.dataset.status.split(':');
      const doc = state.documents.find((d) => d.id === id);
      if (doc) {
        doc.status = st;
        saveState();
        haptic('Light');
        render();
      }
    });
  });

  document.querySelectorAll('[data-convert]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const q = state.documents.find((d) => d.id === btn.dataset.convert);
      if (!q) return;
      const inv = convertQuoteToInvoice(q, state.documents);
      state.documents.unshift(inv);
      saveState();
      haptic('Medium');
      showToast(t('converted'));
      render();
    });
  });

  document.querySelectorAll('[data-del-doc]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.documents = state.documents.filter((d) => d.id !== btn.dataset.delDoc);
      saveState();
      render();
    });
  });

  document.getElementById('prof-upgrade')?.addEventListener('click', () => openPaywall());
  document.getElementById('prof-legal')?.addEventListener('click', () => openLegalModal('privacy'));
  document.getElementById('prof-restore')?.addEventListener('click', async () => {
    const res = await restorePurchases();
    showToast(res.restored ? t('restored_ok') : t('restored_none'));
    render();
  });

  document.getElementById('iss-vatExempt')?.addEventListener('change', (e) => {
    state.issuer.vatExempt = e.target.checked;
    saveState();
  });

  document.querySelectorAll('[data-iss]').forEach((el) => {
    el.addEventListener('input', () => {
      state.issuer[el.dataset.iss] = el.value;
      saveState();
    });
  });

  document.getElementById('prof-reset')?.addEventListener('click', () => {
    if (confirm(t('reset_confirm'))) {
      state = defaultState();
      state.documents = [];
      state.onboarded = true;
      setEntitlement(false, null);
      saveState();
      render();
    }
  });

  if (currentTab === 'profile') initSignaturePad();
}

function applyChrome() {
  document.documentElement.dataset.theme = state.theme;
  document.documentElement.lang = state.lang;
  document.getElementById('header-sub').textContent = t('tagline');
  document.getElementById('btn-theme').textContent = state.theme === 'dark' ? '☀️' : '🌙';
  document.getElementById('btn-lang').textContent = state.lang === 'fr' ? '🇫🇷' : '🇬🇧';

  const ent = getEntitlement();
  const proBtn = document.getElementById('btn-pro-header');
  proBtn.textContent = ent.isPro ? '✓ PRO' : 'PRO';
  proBtn.classList.toggle('active-pro', ent.isPro);

  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tab === currentTab);
    const lbl = btn.querySelector('.nav-lbl');
    lbl.textContent = t(lbl.dataset.i18n);
  });
}

function render() {
  applyChrome();
  const stats = computeRevenueStats(state.documents);
  const main = document.getElementById('main-content');
  if (currentTab === 'dashboard') main.innerHTML = renderDashboard(stats);
  else if (currentTab === 'docs') main.innerHTML = renderDocsTab();
  else if (currentTab === 'clients') main.innerHTML = renderClientsTab();
  else main.innerHTML = renderProfileTab();
  bindEvents();
}

document.getElementById('btn-lang').addEventListener('click', () => {
  haptic('Light');
  state.lang = state.lang === 'fr' ? 'en' : 'fr';
  saveState();
  render();
});

document.getElementById('btn-theme').addEventListener('click', () => {
  haptic('Light');
  state.theme = state.theme === 'dark' ? 'light' : 'dark';
  saveState();
  render();
});

document.getElementById('btn-pro-header').addEventListener('click', () => openPaywall());

document.querySelectorAll('.nav-item').forEach((btn) => {
  btn.addEventListener('click', () => {
    haptic('Light');
    currentTab = btn.dataset.tab;
    render();
  });
});

render();
if (!state.onboarded) openOnboarding();

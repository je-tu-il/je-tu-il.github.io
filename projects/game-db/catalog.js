"use strict";

const file = document.getElementById("catalog-file");
const fileDropzone = document.getElementById("file-dropzone");
const fileNameDisplay = document.getElementById("catalog-file-name");
const search = document.getElementById("catalog-search");
const sortSelect = document.getElementById("catalog-sort");
const status = document.getElementById("catalog-status");
const statsContainer = document.getElementById("catalog-stats");
const grid = document.getElementById("catalog-games");
const dialog = document.getElementById("game-dialog");
const dialogKicker = document.getElementById("dialog-kicker");
const dialogTitle = document.getElementById("dialog-title");
const dialogSubtitle = document.getElementById("dialog-subtitle");
const dialogBody = document.getElementById("dialog-body");
const dialogClose = document.getElementById("dialog-close");

let games = [];
let catalogReady = false;
let currentRequest = 0;
let lastTriggerElement = null;

function createSvgIcon(paths, viewBox = "0 0 24 24") {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("viewBox", viewBox);
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "2");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.innerHTML = paths;
  return svg;
}

const ICONS = {
  box: '<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/>',
  user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
  layers: '<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>',
  eye: '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>',
  external: '<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>',
  searchEmpty: '<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>',
  dice: '<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1" fill="currentColor"/><circle cx="15.5" cy="15.5" r="1" fill="currentColor"/>'
};

function safeHttpUrl(value) {
  if (typeof value !== "string" || !value.trim()) return null;
  try {
    const parsed = new URL(value, window.location.href);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.href;
    }
  } catch {
    return null;
  }
  return null;
}

function setStatus(message, state = "idle") {
  status.textContent = message;
  status.dataset.state = state;
}

function formatDesigners(game) {
  if (!Array.isArray(game.designer)) return "";
  return game.designer.filter((name) => typeof name === "string" && name.trim()).join(", ");
}

function getSortedGames(list) {
  const mode = sortSelect ? sortSelect.value : "default";
  if (mode === "name-asc") {
    return [...list].sort((a, b) => a.name.localeCompare(b.name, "fr"));
  }
  if (mode === "year-desc") {
    return [...list].sort((a, b) => (b.year_published || 0) - (a.year_published || 0));
  }
  if (mode === "editions-desc") {
    return [...list].sort((a, b) => {
      const countA = Number.isInteger(a.total_editions_count) ? a.total_editions_count : (Array.isArray(a.editions) ? a.editions.length : 0);
      const countB = Number.isInteger(b.total_editions_count) ? b.total_editions_count : (Array.isArray(b.editions) ? b.editions.length : 0);
      return countB - countA;
    });
  }
  return list;
}

function createStatChip(iconPath, label, value) {
  const chip = document.createElement("span");
  chip.className = "stat-chip";
  chip.append(createSvgIcon(iconPath));
  const strong = document.createElement("strong");
  strong.textContent = String(value);
  chip.append(strong, document.createTextNode(" " + label));
  return chip;
}

function renderStats(visible) {
  if (!statsContainer) return;
  if (!catalogReady) {
    statsContainer.replaceChildren();
    return;
  }
  let editionsTotal = 0;
  let rulesTotal = 0;
  let componentsTotal = 0;

  for (const game of visible) {
    if (Array.isArray(game.editions)) editionsTotal += game.editions.length;
    if (Array.isArray(game.rulebooks_pdf)) rulesTotal += game.rulebooks_pdf.length;
    if (Array.isArray(game.components)) componentsTotal += game.components.length;
  }

  statsContainer.replaceChildren(
    createStatChip(ICONS.dice, visible.length <= 1 ? "jeu" : "jeux", visible.length),
    createStatChip(ICONS.box, editionsTotal <= 1 ? "édition" : "éditions", editionsTotal),
    createStatChip(ICONS.book, rulesTotal <= 1 ? "règle PDF" : "règles PDF", rulesTotal),
    createStatChip(ICONS.layers, componentsTotal <= 1 ? "composant" : "composants", componentsTotal)
  );
}

function buildFallbackMedia() {
  const fallback = document.createElement("div");
  fallback.className = "card-media-fallback";
  fallback.append(createSvgIcon(ICONS.box));
  return fallback;
}

function createCardMedia(game) {
  const media = document.createElement("div");
  media.className = "card-media";

  const firstEditionWithImage = Array.isArray(game.editions)
    ? game.editions.find((ed) => safeHttpUrl(ed?.box_image?.url))
    : null;
  const imgUrl = firstEditionWithImage ? safeHttpUrl(firstEditionWithImage.box_image.url) : null;

  if (imgUrl) {
    const img = document.createElement("img");
    img.src = imgUrl;
    img.alt = "Boîte de " + game.name;
    img.loading = "lazy";
    img.decoding = "async";
    img.addEventListener("error", () => {
      img.replaceWith(buildFallbackMedia());
    }, { once: true });
    media.append(img);
  } else {
    media.append(buildFallbackMedia());
  }

  const overlay = document.createElement("div");
  overlay.className = "card-media-overlay";
  media.append(overlay);

  const badges = document.createElement("div");
  badges.className = "card-badges-top";

  if (Number.isInteger(game.year_published)) {
    const yearBadge = document.createElement("span");
    yearBadge.className = "badge-year";
    yearBadge.textContent = String(game.year_published);
    badges.append(yearBadge);
  } else {
    badges.append(document.createElement("span"));
  }

  if (Number.isInteger(game.bgg_id) || typeof game.id === "string") {
    const idBadge = document.createElement("span");
    idBadge.className = "badge-id";
    idBadge.textContent = Number.isInteger(game.bgg_id) ? "BGG #" + game.bgg_id : game.id;
    badges.append(idBadge);
  }

  media.append(badges);
  return media;
}

function createAssetPill(iconPath, text) {
  const pill = document.createElement("span");
  pill.className = "asset-pill";
  pill.append(createSvgIcon(iconPath), document.createTextNode(text));
  return pill;
}

function createLinkElement(url, label) {
  const link = document.createElement("a");
  link.className = "ext-link";
  link.href = url;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.append(document.createTextNode(label), createSvgIcon(ICONS.external));
  return link;
}

function openGameDialog(game, triggerButton) {
  if (!dialog) return;
  lastTriggerElement = triggerButton || null;

  const designers = formatDesigners(game);
  const kickerParts = [];
  if (Number.isInteger(game.year_published)) kickerParts.push(String(game.year_published));
  if (Number.isInteger(game.bgg_id)) kickerParts.push("BGG #" + game.bgg_id);
  if (Number.isInteger(game.total_editions_count)) kickerParts.push(game.total_editions_count + " éditions recensées");

  dialogKicker.textContent = kickerParts.join(" · ") || "Fiche Game-DB";
  dialogTitle.textContent = game.name;

  const subtitleParts = [];
  if (typeof game.original_name === "string" && game.original_name !== game.name) {
    subtitleParts.push("Titre original : " + game.original_name);
  }
  if (designers) {
    subtitleParts.push("Auteur(s) : " + designers);
  }
  dialogSubtitle.textContent = subtitleParts.join(" — ");
  dialogSubtitle.hidden = subtitleParts.length === 0;

  const sections = [];

  if (Array.isArray(game.editions) && game.editions.length > 0) {
    const sec = document.createElement("section");
    sec.className = "detail-section";
    const h3 = document.createElement("h3");
    h3.className = "detail-section-title";
    h3.append(createSvgIcon(ICONS.box), document.createTextNode(`Éditions & dimensions (${game.editions.length})`));
    const list = document.createElement("div");
    list.className = "detail-list";

    for (const ed of game.editions) {
      const item = document.createElement("div");
      const thumbUrl = safeHttpUrl(ed?.box_image?.url);
      item.className = thumbUrl ? "detail-item edition-item" : "detail-item";

      if (thumbUrl) {
        const img = document.createElement("img");
        img.className = "edition-thumb";
        img.src = thumbUrl;
        img.alt = ed.name || game.name;
        img.loading = "lazy";
        img.addEventListener("error", () => img.remove(), { once: true });
        item.append(img);
      }

      const content = document.createElement("div");
      content.className = "detail-list";
      content.style.gap = "6px";

      const header = document.createElement("div");
      header.className = "detail-item-header";
      const title = document.createElement("h4");
      title.className = "detail-item-title";
      title.textContent = ed.name || "Édition sans titre";
      header.append(title);

      if (Number.isInteger(ed.year)) {
        const yr = document.createElement("span");
        yr.className = "mono-tag";
        yr.textContent = String(ed.year);
        header.append(yr);
      }
      content.append(header);

      const meta = document.createElement("div");
      meta.className = "detail-meta-row";
      if (ed.publisher) meta.append(document.createTextNode(ed.publisher));
      if (ed.language) meta.append(document.createTextNode("Langue : " + ed.language));
      if (ed.ean13) meta.append(document.createTextNode("EAN : " + ed.ean13));
      else if (ed.upc) meta.append(document.createTextNode("UPC : " + ed.upc));
      if (meta.childNodes.length > 0) content.append(meta);

      const dim = ed.box_dimensions;
      if (dim && (dim.length_cm || dim.width_cm || dim.height_depth_cm || dim.weight_kg)) {
        const dimRow = document.createElement("div");
        dimRow.className = "detail-meta-row";
        const parts = [];
        if (dim.length_cm && dim.width_cm && dim.height_depth_cm) {
          parts.push(`${dim.length_cm} × ${dim.width_cm} × ${dim.height_depth_cm} cm`);
        }
        if (dim.weight_kg) {
          parts.push(`${dim.weight_kg} kg`);
        }
        if (parts.length > 0) {
          const tag = document.createElement("span");
          tag.className = "mono-tag";
          tag.textContent = "Boîte : " + parts.join(" · ");
          dimRow.append(tag);
          content.append(dimRow);
        }
      }

      item.append(content);
      list.append(item);
    }

    sec.append(h3, list);
    sections.push(sec);
  }

  if (Array.isArray(game.rulebooks_pdf) && game.rulebooks_pdf.length > 0) {
    const sec = document.createElement("section");
    sec.className = "detail-section";
    const h3 = document.createElement("h3");
    h3.className = "detail-section-title";
    h3.append(createSvgIcon(ICONS.book), document.createTextNode(`Règles PDF (${game.rulebooks_pdf.length})`));
    const list = document.createElement("div");
    list.className = "detail-list";

    for (const rule of game.rulebooks_pdf) {
      const item = document.createElement("div");
      item.className = "detail-item";

      const header = document.createElement("div");
      header.className = "detail-item-header";
      const title = document.createElement("h4");
      title.className = "detail-item-title";
      title.textContent = rule.title || "Règles PDF";
      header.append(title);

      if (rule.language) {
        const lang = document.createElement("span");
        lang.className = "mono-tag";
        lang.textContent = String(rule.language).toUpperCase();
        header.append(lang);
      }
      item.append(header);

      const meta = document.createElement("div");
      meta.className = "detail-meta-row";
      if (rule.source) meta.append(document.createTextNode("Source : " + rule.source));
      if (typeof rule.file_size_mb === "number") meta.append(document.createTextNode(`${rule.file_size_mb} Mo`));
      if (meta.childNodes.length > 0) item.append(meta);

      const url = safeHttpUrl(rule.url);
      if (url) {
        const links = document.createElement("div");
        links.className = "detail-links";
        links.append(createLinkElement(url, "Ouvrir le PDF"));
        item.append(links);
      }

      list.append(item);
    }

    sec.append(h3, list);
    sections.push(sec);
  }

  if (Array.isArray(game.components) && game.components.length > 0) {
    const sec = document.createElement("section");
    sec.className = "detail-section";
    const h3 = document.createElement("h3");
    h3.className = "detail-section-title";
    h3.append(createSvgIcon(ICONS.layers), document.createTextNode(`Composants 2D / 3D (${game.components.length})`));
    const list = document.createElement("div");
    list.className = "detail-list";

    for (const comp of game.components) {
      const item = document.createElement("div");
      item.className = "detail-item";

      const header = document.createElement("div");
      header.className = "detail-item-header";
      const title = document.createElement("h4");
      title.className = "detail-item-title";
      title.textContent = comp.name || "Composant";
      header.append(title);

      if (Number.isInteger(comp.quantity)) {
        const qty = document.createElement("span");
        qty.className = "mono-tag";
        qty.textContent = "× " + comp.quantity;
        header.append(qty);
      }
      item.append(header);

      if (comp.details) {
        const details = document.createElement("div");
        details.className = "detail-meta-row";
        details.textContent = comp.details;
        item.append(details);
      }

      const links = document.createElement("div");
      links.className = "detail-links";
      const meshUrl = safeHttpUrl(comp?.model_3d?.mesh_url);
      const thingUrl = safeHttpUrl(comp?.model_3d?.thingiverse_source);
      const printUrl = safeHttpUrl(comp?.model_3d?.printables_source);
      const img2dUrl = safeHttpUrl(comp?.image_2d?.url || comp?.image_2d?.tile_matrix_url);

      if (meshUrl) links.append(createLinkElement(meshUrl, "Modèle 3D"));
      if (thingUrl) links.append(createLinkElement(thingUrl, "Thingiverse"));
      if (printUrl) links.append(createLinkElement(printUrl, "Printables"));
      if (img2dUrl) links.append(createLinkElement(img2dUrl, "Ressource 2D"));

      if (links.childNodes.length > 0) item.append(links);
      list.append(item);
    }

    sec.append(h3, list);
    sections.push(sec);
  }

  if (sections.length === 0) {
    const empty = document.createElement("p");
    empty.className = "dialog-subtitle";
    empty.textContent = "Aucune donnée complémentaire (éditions, PDF ou composants) n’est renseignée pour ce jeu dans le fichier JSON.";
    sections.push(empty);
  }

  dialogBody.replaceChildren(...sections);
  dialog.showModal();
  dialogClose.focus();
}

function renderEmptySearch(query) {
  const box = document.createElement("div");
  box.className = "empty-state";

  const iconWrap = document.createElement("div");
  iconWrap.className = "empty-state-icon";
  iconWrap.append(createSvgIcon(ICONS.searchEmpty));

  const title = document.createElement("h2");
  title.textContent = "Aucun jeu trouvé";

  const text = document.createElement("p");
  text.textContent = `Aucun titre ne correspond à « ${query} » dans le catalogue chargé.`;

  const resetBtn = document.createElement("button");
  resetBtn.type = "button";
  resetBtn.className = "btn btn-primary";
  resetBtn.textContent = "Réinitialiser le filtre";
  resetBtn.addEventListener("click", () => {
    search.value = "";
    render();
    search.focus();
  });

  box.append(iconWrap, title, text, resetBtn);
  return box;
}

function renderLocalPrompt() {
  const box = document.createElement("div");
  box.className = "empty-state";

  const iconWrap = document.createElement("div");
  iconWrap.className = "empty-state-icon";
  iconWrap.append(createSvgIcon(ICONS.upload));

  const title = document.createElement("h2");
  title.textContent = "Mode local détecté";

  const text = document.createElement("p");
  text.textContent = "Sélectionnez ou déposez le fichier mega_boardgame_db_sample.json (ou tout autre export Game-DB) pour explorer le catalogue.";

  const pickBtn = document.createElement("button");
  pickBtn.type = "button";
  pickBtn.className = "btn btn-primary";
  pickBtn.append(createSvgIcon(ICONS.upload), document.createTextNode("Sélectionner un fichier JSON"));
  pickBtn.addEventListener("click", () => file.click());

  box.append(iconWrap, title, text, pickBtn);
  grid.replaceChildren(box);
}

function render() {
  const rawQuery = search.value.trim();
  const query = rawQuery.toLocaleLowerCase("fr");
  const filtered = games.filter((game) => game.name.toLocaleLowerCase("fr").includes(query));
  const visible = getSortedGames(filtered);

  const fragment = document.createDocumentFragment();

  if (visible.length === 0 && catalogReady) {
    fragment.append(renderEmptySearch(rawQuery));
  } else {
    for (const game of visible) {
      const card = document.createElement("article");
      card.className = "card";

      card.append(createCardMedia(game));

      const body = document.createElement("div");
      body.className = "card-body";

      const titleGroup = document.createElement("div");
      titleGroup.className = "card-title-group";

      const heading = document.createElement("h2");
      heading.textContent = game.name;
      titleGroup.append(heading);

      if (typeof game.original_name === "string" && game.original_name !== game.name) {
        const orig = document.createElement("p");
        orig.className = "card-original-name";
        orig.textContent = game.original_name;
        titleGroup.append(orig);
      }

      body.append(titleGroup);

      const designers = formatDesigners(game);
      if (designers) {
        const meta = document.createElement("p");
        meta.className = "card-meta";
        meta.append(createSvgIcon(ICONS.user), document.createTextNode(designers));
        body.append(meta);
      }

      const pills = document.createElement("div");
      pills.className = "card-pills";

      if (Array.isArray(game.editions) && game.editions.length > 0) {
        const edLabel = Number.isInteger(game.total_editions_count)
          ? `${game.editions.length} / ${game.total_editions_count} éditions`
          : `${game.editions.length} ${game.editions.length === 1 ? "édition" : "éditions"}`;
        pills.append(createAssetPill(ICONS.box, edLabel));
      }
      if (Array.isArray(game.rulebooks_pdf) && game.rulebooks_pdf.length > 0) {
        pills.append(createAssetPill(ICONS.book, `${game.rulebooks_pdf.length} PDF`));
      }
      if (Array.isArray(game.components) && game.components.length > 0) {
        pills.append(createAssetPill(ICONS.layers, `${game.components.length} composants`));
      }
      if (pills.childNodes.length > 0) {
        body.append(pills);
      }

      const actions = document.createElement("div");
      actions.className = "card-actions";
      const inspectBtn = document.createElement("button");
      inspectBtn.type = "button";
      inspectBtn.className = "btn btn-secondary";
      inspectBtn.append(createSvgIcon(ICONS.eye), document.createTextNode("Inspecter la fiche"));
      inspectBtn.addEventListener("click", () => openGameDialog(game, inspectBtn));
      actions.append(inspectBtn);

      body.append(actions);
      card.append(body);
      fragment.append(card);
    }
  }

  grid.replaceChildren(fragment);
  renderStats(visible);
  setStatus(visible.length + (visible.length === 1 ? " jeu affiché." : " jeux affichés."), "ready");
}

async function loadCatalog(getData, sourceLabel = "") {
  const request = ++currentRequest;
  const data = await getData();
  if (request !== currentRequest) return;
  if (!Array.isArray(data?.games) || !data.games.every((game) => typeof game?.name === "string")) {
    throw new Error("Le fichier doit contenir une liste de jeux avec un nom pour chacun.");
  }
  games = data.games;
  catalogReady = true;
  search.disabled = false;
  if (sortSelect) sortSelect.disabled = false;
  search.value = "";
  if (fileNameDisplay && sourceLabel) {
    fileNameDisplay.textContent = sourceLabel;
    fileNameDisplay.classList.add("has-file");
  }
  render();
}

async function handleSelectedFile(selected) {
  if (!selected) return;
  try {
    await loadCatalog(async () => JSON.parse(await selected.text()), selected.name);
  } catch {
    setStatus(
      "Catalogue JSON illisible." + (catalogReady ? " Le dernier catalogue chargé reste affiché." : ""),
      "error"
    );
  }
}

search.addEventListener("input", render);
if (sortSelect) sortSelect.addEventListener("change", render);

file.addEventListener("change", async () => {
  const selected = file.files[0];
  await handleSelectedFile(selected);
});

if (fileDropzone) {
  ["dragenter", "dragover"].forEach((evtName) => {
    fileDropzone.addEventListener(evtName, (evt) => {
      evt.preventDefault();
      fileDropzone.classList.add("is-dragover");
    });
  });

  ["dragleave", "drop"].forEach((evtName) => {
    fileDropzone.addEventListener(evtName, (evt) => {
      evt.preventDefault();
      fileDropzone.classList.remove("is-dragover");
    });
  });

  fileDropzone.addEventListener("drop", async (evt) => {
    const dropped = evt.dataTransfer?.files?.[0];
    if (dropped) {
      await handleSelectedFile(dropped);
    }
  });
}

if (dialog && dialogClose) {
  dialogClose.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (evt) => {
    if (evt.target === dialog) dialog.close();
  });
  dialog.addEventListener("close", () => {
    if (lastTriggerElement && typeof lastTriggerElement.focus === "function") {
      lastTriggerElement.focus();
    }
  });
}

if (location.protocol === "file:") {
  setStatus("Pour afficher l’échantillon en mode local, sélectionnez mega_boardgame_db_sample.json.", "idle");
  renderLocalPrompt();
} else {
  loadCatalog(async () => {
    const response = await fetch("./mega_boardgame_db_sample.json");
    if (!response.ok) throw new Error("Échantillon indisponible");
    return response.json();
  }, "mega_boardgame_db_sample.json").catch(() => {
    if (currentRequest === 1) {
      setStatus("Échantillon indisponible. Vous pouvez choisir un fichier JSON.", "error");
    }
  });
}

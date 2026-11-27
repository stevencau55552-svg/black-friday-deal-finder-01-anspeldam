// DealRadar UI: search, category/store/discount filters, sorting, deal cards
// and a detail dialog. State can be seeded from the URL (?q=&cat=&store=&min=
// &sort=&deal=) so a filtered view is shareable. No network calls anywhere —
// the only way off the page is a store link the visitor clicks.

(() => {
  const { money, discountPct, savings, dealScore, scoreWord } = window.Format;
  const DEALS = window.DEALS;

  const grid = document.getElementById("grid");
  const resultCount = document.getElementById("result-count");
  const statsLine = document.getElementById("stats-line");
  const searchInput = document.getElementById("search");
  const catSelect = document.getElementById("filter-category");
  const storeSelect = document.getElementById("filter-store");
  const minSelect = document.getElementById("filter-min");
  const sortSelect = document.getElementById("sort");
  const resetBtn = document.getElementById("reset");
  const dialog = document.getElementById("deal-dialog");
  const dialogBody = document.getElementById("dialog-body");

  const categories = [...new Set(DEALS.map((d) => d.category))].sort();
  const stores = [...new Set(DEALS.map((d) => d.store))].sort();

  const fillSelect = (select, values, allLabel) => {
    select.innerHTML =
      `<option value="">${allLabel}</option>` +
      values.map((v) => `<option value="${v}">${v}</option>`).join("");
  };
  fillSelect(catSelect, categories, "All categories");
  fillSelect(storeSelect, stores, "All stores");

  // ---- state -------------------------------------------------------------
  const params = new URLSearchParams(location.search);
  const state = {
    q: params.get("q") || "",
    cat: params.get("cat") || "",
    store: params.get("store") || "",
    min: Number(params.get("min") || 0),
    sort: params.get("sort") || "score",
  };
  searchInput.value = state.q;
  catSelect.value = state.cat;
  storeSelect.value = state.store;
  minSelect.value = String(state.min);
  sortSelect.value = state.sort;

  // Every sorter ends in a deterministic tie-break chain (deal score, then
  // savings, then name) so equal deals never shuffle between renders and
  // "Biggest discount %" puts the better-scored deal first on a tie.
  const byScoreThenSavings = (a, b) =>
    dealScore(b) - dealScore(a) ||
    savings(b) - savings(a) ||
    a.name.localeCompare(b.name);

  const SORTERS = {
    score: byScoreThenSavings,
    discount: (a, b) => discountPct(b) - discountPct(a) || byScoreThenSavings(a, b),
    price: (a, b) => a.sale - b.sale || byScoreThenSavings(a, b),
    savings: (a, b) => savings(b) - savings(a) || byScoreThenSavings(a, b),
    name: (a, b) => a.name.localeCompare(b.name),
  };

  const visibleDeals = () => {
    const q = state.q.trim().toLowerCase();
    return DEALS.filter((d) => {
      if (state.cat && d.category !== state.cat) return false;
      if (state.store && d.store !== state.store) return false;
      if (discountPct(d) < state.min) return false;
      if (q) {
        const hay = `${d.name} ${d.store} ${d.category} ${d.signal}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    }).sort(SORTERS[state.sort] || SORTERS.score);
  };

  // ---- rendering ---------------------------------------------------------
  const esc = (s) =>
    s.replace(/[&<>"']/g, (c) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    })[c]);

  const CATEGORY_ICON = {
    Gaming:
      '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="6" y="16" width="36" height="18" rx="9"/><circle cx="15" cy="25" r="2.4"/><circle cx="33" cy="22" r="2.4"/><circle cx="37" cy="27" r="2.4"/><path d="M11 25h8M15 21v8"/></svg>',
    Electronics:
      '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="14" y="6" width="20" height="36" rx="3"/><path d="M21 37h6"/></svg>',
    "Home & Kitchen":
      '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 22 24 8l16 14"/><path d="M13 20v20h22V20"/><path d="M20 40V29h8v11"/></svg>',
    Beauty:
      '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 6c5 8 10 13 10 21a10 10 0 1 1-20 0c0-8 5-13 10-21z"/><path d="M19 28a5 5 0 0 0 5 5"/></svg>',
    Fashion:
      '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M16 8l-9 9 6 4v19h22V21l6-4-9-9a8 8 0 0 1-16 0z"/></svg>',
  };

  const signalChip = (deal) =>
    `<span class="chip chip-${deal.signalKind}">${esc(deal.signal)}</span>`;

  const scoreBar = (deal) => {
    const s = dealScore(deal);
    return `<div class="score" title="Deal score ${s}/100 — ${scoreWord(s)}">
      <span class="score-label">Deal score</span>
      <span class="score-track"><span class="score-fill" style="width:${s}%"></span></span>
      <span class="score-num">${s}</span>
    </div>`;
  };

  const card = (deal) => {
    const pct = discountPct(deal);
    return `<article class="card" data-id="${deal.id}" tabindex="0" role="button"
      aria-label="Details for ${esc(deal.name)}">
      <div class="card-top">
        <span class="cat-icon">${CATEGORY_ICON[deal.category] || ""}</span>
        <span class="badge">-${pct}%</span>
      </div>
      <h3>${esc(deal.name)}</h3>
      <p class="meta">${esc(deal.store)} · ${esc(deal.category)}</p>
      <p class="prices"><span class="sale">${money(deal.sale)}</span>
        <span class="usual">${money(deal.usual)}</span>
        <span class="save">Save ${money(savings(deal))}</span></p>
      ${signalChip(deal)}
      ${scoreBar(deal)}
      <p class="checked">Checked ${esc(deal.checked)}</p>
      <div class="card-actions">
        <a class="btn btn-store" href="${deal.url}" target="_blank" rel="noopener noreferrer">View at ${esc(deal.store)}</a>
        <button class="btn btn-ghost" data-detail="${deal.id}">Why this deal?</button>
      </div>
    </article>`;
  };

  const render = () => {
    const list = visibleDeals();
    resultCount.textContent =
      list.length === DEALS.length
        ? `Showing all ${list.length} deals`
        : `Showing ${list.length} of ${DEALS.length} deals`;
    grid.innerHTML = list.length
      ? list.map(card).join("")
      : `<div class="empty">
           <h3>No deals match those filters</h3>
           <p>Try a shorter search, or clear the filters to see everything again.</p>
           <button class="btn btn-store" id="empty-reset">Clear all filters</button>
         </div>`;
    const emptyReset = document.getElementById("empty-reset");
    if (emptyReset) emptyReset.addEventListener("click", resetAll);
  };

  const renderStats = () => {
    const biggest = Math.max(...DEALS.map(discountPct));
    const totalSave = DEALS.reduce((sum, d) => sum + savings(d), 0);
    statsLine.innerHTML =
      `<strong>${DEALS.length} deals</strong> · ${stores.length} stores · ` +
      `${categories.length} categories · biggest cut <strong>-${biggest}%</strong> · ` +
      `up to <strong>${money(totalSave)}</strong> total savings · prices checked 27 Nov 2026`;
  };

  // ---- detail dialog -----------------------------------------------------
  // Remember which control opened the dialog so focus can return to it when
  // the dialog closes (keyboard and screen-reader users land back where
  // they were instead of at the top of the page).
  let lastOpener = null;

  const openDetail = (deal, opener) => {
    lastOpener = opener || document.activeElement;
    const pct = discountPct(deal);
    const s = dealScore(deal);
    dialogBody.innerHTML = `
      <div class="dialog-head">
        <span class="cat-icon big">${CATEGORY_ICON[deal.category] || ""}</span>
        <div>
          <h2>${esc(deal.name)}</h2>
          <p class="meta">${esc(deal.store)} · ${esc(deal.category)}</p>
        </div>
        <span class="badge big">-${pct}%</span>
      </div>
      <p class="prices big"><span class="sale">${money(deal.sale)}</span>
        <span class="usual">${money(deal.usual)}</span>
        <span class="save">You save ${money(savings(deal))}</span></p>
      <div class="verdict">
        <h3>Is it really a deal?</h3>
        ${signalChip(deal)}
        <p>${esc(deal.evidence)}</p>
        ${scoreBar(deal)}
        <p class="score-note">Deal score ${s}/100 (${scoreWord(s)}): the ${pct}% discount,
          ${s - pct >= 0 ? "plus" : "minus"} ${Math.abs(s - pct)} points for the
          “${esc(deal.signal)}” signal.</p>
      </div>
      ${
        deal.code
          ? `<div class="code-row"><span>Promo code</span>
               <code>${esc(deal.code)}</code>
               <button class="btn btn-ghost" id="copy-code">Copy</button></div>`
          : ""
      }
      <p class="checked">Price checked ${esc(deal.checked)} — read from ${esc(deal.source)}.
        Prices can change; the store page is the final word.</p>
      <div class="card-actions">
        <a class="btn btn-store" href="${deal.url}" target="_blank" rel="noopener noreferrer">View at ${esc(deal.store)}</a>
        <button class="btn btn-ghost" id="dialog-close" aria-label="Close deal details">Close</button>
      </div>`;
    dialog.showModal();
    const closeBtn = document.getElementById("dialog-close");
    closeBtn.addEventListener("click", () => dialog.close());
    // Move focus into the dialog so keyboard users start inside it; the
    // native <dialog> already handles Escape, and the "close" listener
    // below returns focus to the opener afterwards.
    closeBtn.focus();
    const copyBtn = document.getElementById("copy-code");
    if (copyBtn) {
      copyBtn.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(deal.code);
          copyBtn.textContent = "Copied";
        } catch {
          copyBtn.textContent = deal.code;
        }
      });
    }
  };

  grid.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-detail]");
    const cardEl = e.target.closest(".card");
    if (e.target.closest("a")) return; // store links just work
    const id = btn?.dataset.detail || cardEl?.dataset.id;
    const deal = DEALS.find((d) => d.id === id);
    if (deal) openDetail(deal, btn || cardEl);
  });
  grid.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    const cardEl = e.target.closest(".card");
    if (!cardEl) return;
    e.preventDefault();
    const deal = DEALS.find((d) => d.id === cardEl.dataset.id);
    if (deal) openDetail(deal, cardEl);
  });
  dialog.addEventListener("click", (e) => {
    if (e.target === dialog) dialog.close();
  });
  dialog.addEventListener("close", () => {
    if (lastOpener && document.contains(lastOpener)) lastOpener.focus();
    lastOpener = null;
  });

  // ---- controls ----------------------------------------------------------
  const syncFromControls = () => {
    state.q = searchInput.value;
    state.cat = catSelect.value;
    state.store = storeSelect.value;
    state.min = Number(minSelect.value || 0);
    state.sort = sortSelect.value;
    render();
  };
  const resetAll = () => {
    searchInput.value = "";
    catSelect.value = "";
    storeSelect.value = "";
    minSelect.value = "0";
    sortSelect.value = "score";
    syncFromControls();
  };
  searchInput.addEventListener("input", syncFromControls);
  catSelect.addEventListener("change", syncFromControls);
  storeSelect.addEventListener("change", syncFromControls);
  minSelect.addEventListener("change", syncFromControls);
  sortSelect.addEventListener("change", syncFromControls);
  resetBtn.addEventListener("click", resetAll);

  renderStats();
  render();

  const openId = params.get("deal");
  if (openId) {
    const deal = DEALS.find((d) => d.id === openId);
    if (deal) openDetail(deal);
  }
})();

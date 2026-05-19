const deals = [
  {
    id: "kaufland-bitburger",
    product: "Bitburger Pils krat 20 x 0,5L",
    category: "Bier",
    store: "Kaufland",
    city: "Kleve",
    price: 9.99,
    normal: 15.49,
    unit: "€1,00/L excl. statiegeld",
    valid: "t/m zaterdag",
    tags: ["bier", "bitburger", "pils", "krat"],
    art: ["#1a7d54", "#f0c94a"],
    storeColor: "#d1252a"
  },
  {
    id: "trinkgut-veltins",
    product: "Veltins Pilsener krat 20 x 0,5L",
    category: "Bier",
    store: "TrinkGut",
    city: "Emmerich",
    price: 10.49,
    normal: 16.29,
    unit: "€1,05/L excl. statiegeld",
    valid: "nog 5 dagen",
    tags: ["bier", "veltins", "pils", "krat"],
    art: ["#174d8f", "#d7e7f9"],
    storeColor: "#0b6aa8"
  },
  {
    id: "trinkgut-warsteiner",
    product: "Warsteiner krat 20 x 0,5L",
    category: "Bier",
    store: "TrinkGut",
    city: "Goch",
    price: 10.99,
    normal: 16.99,
    unit: "€1,10/L excl. statiegeld",
    valid: "weekendactie",
    tags: ["bier", "warsteiner", "pils", "krat"],
    art: ["#24323a", "#d7b45f"],
    storeColor: "#0b6aa8"
  },
  {
    id: "kaufland-coca-cola",
    product: "Coca-Cola 12 x 1L",
    category: "Frisdrank",
    store: "Kaufland",
    city: "Goch",
    price: 8.88,
    normal: 13.99,
    unit: "€0,74/L excl. statiegeld",
    valid: "vandaag populair",
    tags: ["cola", "coca-cola", "frisdrank"],
    art: ["#b91c1c", "#ffdf70"],
    storeColor: "#d1252a"
  },
  {
    id: "kaufland-fanta",
    product: "Fanta Orange 12 x 1L",
    category: "Frisdrank",
    store: "Kaufland",
    city: "Kleve",
    price: 8.49,
    normal: 12.99,
    unit: "€0,71/L excl. statiegeld",
    valid: "t/m maandag",
    tags: ["fanta", "frisdrank", "orange"],
    art: ["#f28a26", "#ffe29c"],
    storeColor: "#d1252a"
  },
  {
    id: "edeka-redbull",
    product: "Red Bull tray 24 x 250ml",
    category: "Energy",
    store: "EDEKA",
    city: "Emmerich",
    price: 21.99,
    normal: 31.99,
    unit: "€3,67/L excl. statiegeld",
    valid: "weekenddeal",
    tags: ["red bull", "energy", "tray"],
    art: ["#223b8d", "#c7ccd8"],
    storeColor: "#f2c230"
  },
  {
    id: "trinkgut-monster",
    product: "Monster Energy 12 x 500ml",
    category: "Energy",
    store: "TrinkGut",
    city: "Kleve",
    price: 13.99,
    normal: 20.28,
    unit: "€2,33/L excl. statiegeld",
    valid: "t/m vrijdag",
    tags: ["monster", "energy", "tray"],
    art: ["#111914", "#7ac943"],
    storeColor: "#0b6aa8"
  },
  {
    id: "kaufland-gerolsteiner",
    product: "Gerolsteiner Sprudel 12 x 1L",
    category: "Water",
    store: "Kaufland",
    city: "Emmerich",
    price: 5.99,
    normal: 8.99,
    unit: "€0,50/L excl. statiegeld",
    valid: "t/m woensdag",
    tags: ["water", "gerolsteiner", "sprudel"],
    art: ["#2f75bb", "#d9f1ff"],
    storeColor: "#d1252a"
  }
];

const state = {
  category: "Alles",
  store: "Alle winkels",
  query: "",
  activeView: "dashboard",
  watchlist: [],
  trip: new Set(),
  route: {
    distance: null,
    fuelPrice: null,
    consumption: null
  }
};

const viewCopy = {
  dashboard: {
    kicker: "Overzicht",
    title: "Zoek Duitse aanbiedingen",
    subtitle: "Geen aannames vooraf. Zoek een product, vergelijk de deals en bouw zelf je ritlijst."
  },
  watchlist: {
    kicker: "Watchlist",
    title: "Volg alleen wat jij belangrijk vindt",
    subtitle: "Voeg producten toe die je actief wilt volgen. Zonder eigen triggers blijft deze pagina leeg."
  },
  route: {
    kicker: "Ritwaarde",
    title: "Bereken of rijden loont",
    subtitle: "Selecteer deals en vul afstand, brandstofprijs en verbruik in. Pas dan tonen we netto voordeel."
  }
};

const formatter = new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR" });
const categories = ["Alles", ...new Set(deals.map((deal) => deal.category))];
const stores = ["Alle winkels", ...new Set(deals.map((deal) => deal.store))];

const els = {
  pageKicker: document.querySelector("#pageKicker"),
  pageTitle: document.querySelector("#pageTitle"),
  pageSubtitle: document.querySelector("#pageSubtitle"),
  metricRow: document.querySelector(".metric-row"),
  categoryFilters: document.querySelector("#categoryFilters"),
  storeFilters: document.querySelector("#storeFilters"),
  dealGrid: document.querySelector("#dealGrid"),
  watchGrid: document.querySelector("#watchGrid"),
  watchTags: document.querySelector("#watchTags"),
  dealCount: document.querySelector("#dealCount"),
  searchInput: document.querySelector("#searchInput"),
  netSavings: document.querySelector("#netSavings"),
  bestStore: document.querySelector("#bestStore"),
  watchHits: document.querySelector("#watchHits"),
  tripList: document.querySelector("#tripList"),
  routeTitle: document.querySelector("#routeTitle"),
  routeCopy: document.querySelector("#routeCopy"),
  routeNet: document.querySelector("#routeNet"),
  watchForm: document.querySelector("#watchForm"),
  watchInput: document.querySelector("#watchInput"),
  distanceInput: document.querySelector("#distanceInput"),
  fuelPriceInput: document.querySelector("#fuelPriceInput"),
  consumptionInput: document.querySelector("#consumptionInput")
};

function discount(deal) {
  return deal.normal - deal.price;
}

function score(deal) {
  const percentage = discount(deal) / deal.normal;
  if (percentage >= 0.36) return "Topdeal";
  if (percentage >= 0.24) return "Goed";
  return "Normaal";
}

function selectedDeals() {
  return deals.filter((deal) => state.trip.has(deal.id));
}

function grossSavings() {
  return selectedDeals().reduce((sum, deal) => sum + discount(deal), 0);
}

function routeReady() {
  return state.route.distance > 0 && state.route.fuelPrice > 0 && state.route.consumption > 0;
}

function fuelCost() {
  if (!routeReady()) return null;
  return (state.route.distance * state.route.consumption * state.route.fuelPrice) / 100;
}

function netSavings() {
  const cost = fuelCost();
  if (cost === null || state.trip.size === 0) return null;
  return grossSavings() - cost;
}

function matchesWatchlist(deal) {
  const haystack = [deal.product, deal.category, deal.store, ...deal.tags].join(" ").toLowerCase();
  return state.watchlist.some((term) => haystack.includes(term.toLowerCase()));
}

function filteredDeals() {
  return deals
    .filter((deal) => state.category === "Alles" || deal.category === state.category)
    .filter((deal) => state.store === "Alle winkels" || deal.store === state.store)
    .filter((deal) => {
      const haystack = [deal.product, deal.category, deal.store, deal.city, ...deal.tags].join(" ").toLowerCase();
      return haystack.includes(state.query.toLowerCase());
    })
    .sort((a, b) => discount(b) - discount(a));
}

function emptyState(title, copy) {
  return `<div class="empty-state"><strong>${title}</strong><span>${copy}</span></div>`;
}

function makeFilterButtons(items, active) {
  return items
    .map((item) => `<button class="${item === active ? "active" : ""}" type="button" data-value="${item}">${item}</button>`)
    .join("");
}

function dealCard(deal) {
  const inTrip = state.trip.has(deal.id);
  const saving = discount(deal);
  return `
    <article class="deal-card">
      <div class="product-art" style="--art-a:${deal.art[0]};--art-b:${deal.art[1]}">
        <span class="score-badge">${score(deal)} · -${Math.round((saving / deal.normal) * 100)}%</span>
        <div class="packshot">${deal.product.split(" ").slice(0, 3).join("<br>")}</div>
      </div>
      <div class="deal-body">
        <div class="deal-top">
          <h3>${deal.product}</h3>
          <span class="store-pill" style="--store:${deal.storeColor}">${deal.store}</span>
        </div>
        <p class="deal-meta">${deal.city} · ${deal.valid}</p>
        <div class="price-row">
          <div>
            <div class="price">${formatter.format(deal.price)}</div>
            <div class="deal-meta">Besparing ${formatter.format(saving)}</div>
          </div>
          <div class="unit">${deal.unit}</div>
        </div>
        <button class="${inTrip ? "in-list" : ""}" type="button" data-trip="${deal.id}">
          ${inTrip ? "Verwijder uit ritlijst" : "Zet op ritlijst"}
        </button>
      </div>
    </article>
  `;
}

function renderHeader() {
  const copy = viewCopy[state.activeView];
  els.pageKicker.textContent = copy.kicker;
  els.pageTitle.textContent = copy.title;
  els.pageSubtitle.textContent = copy.subtitle;
}

function renderFilters() {
  els.categoryFilters.innerHTML = makeFilterButtons(categories, state.category);
  els.storeFilters.innerHTML = makeFilterButtons(stores, state.store);
}

function renderDeals() {
  const visible = filteredDeals();
  els.dealGrid.innerHTML = visible.length
    ? visible.map(dealCard).join("")
    : emptyState("Geen deals gevonden", "Pas je zoekterm of filter aan.");
  els.dealCount.textContent = `${visible.length} gevonden`;

  const watchMatches = deals.filter(matchesWatchlist);
  if (!state.watchlist.length) {
    els.watchGrid.innerHTML = emptyState("Je watchlist is leeg", "Voeg bijvoorbeeld Bitburger, Coca-Cola of Red Bull toe.");
  } else {
    els.watchGrid.innerHTML = watchMatches.length
      ? watchMatches.map(dealCard).join("")
      : emptyState("Geen matches", "Je triggers zijn opgeslagen, maar er is nu geen passende deal.");
  }
}

function renderWatchlist() {
  els.watchTags.innerHTML = state.watchlist.length
    ? state.watchlist
        .map((term) => `<span class="tag">${term}<button type="button" aria-label="${term} verwijderen" data-remove-watch="${term}">×</button></span>`)
        .join("")
    : emptyState("Nog geen triggers", "Gebruik de zoekbalk of voeg hier een merk/product toe.");
}

function renderMetrics() {
  const net = netSavings();
  els.metricRow.classList.toggle("is-empty", state.trip.size === 0 && state.watchlist.length === 0);
  els.netSavings.textContent = net === null ? "-" : formatter.format(net);
  els.bestStore.textContent = state.trip.size ? `${state.trip.size} geselecteerd` : "Geen selectie";
  els.watchHits.textContent = state.watchlist.length ? deals.filter(matchesWatchlist).length : "0";
}

function renderRoute() {
  const selected = selectedDeals();
  const gross = grossSavings();
  const cost = fuelCost();
  const net = netSavings();

  if (!selected.length) {
    els.routeTitle.textContent = "Nog geen ritlijst";
    els.routeCopy.textContent = "Zet eerst aanbiedingen op je ritlijst. Daarna kun je eerlijk rekenen.";
    els.routeNet.textContent = "-";
  } else if (cost === null) {
    els.routeTitle.textContent = "Ritgegevens nodig";
    els.routeCopy.textContent = `Geselecteerde besparing: ${formatter.format(gross)}. Vul retourafstand, literprijs en verbruik in voor netto voordeel.`;
    els.routeNet.textContent = "-";
  } else {
    els.routeTitle.textContent = net > 0 ? "Deze rit lijkt te lonen" : "Deze rit loont nog niet";
    els.routeCopy.textContent = `Besparing ${formatter.format(gross)} - brandstof ${formatter.format(cost)} = ${formatter.format(net)} netto.`;
    els.routeNet.textContent = formatter.format(net);
  }

  els.tripList.innerHTML = selected.length
    ? selected.map((deal) => `<div class="trip-row"><div><strong>${deal.product}</strong><br><span>${deal.store} · ${deal.city}</span></div><strong>${formatter.format(discount(deal))}</strong></div>`).join("")
    : emptyState("Ritlijst is leeg", "Klik in Overzicht op 'Zet op ritlijst' bij deals die je echt zou kopen.");
}

function renderView() {
  document.querySelectorAll(".nav-item").forEach((item) => item.classList.toggle("active", item.dataset.view === state.activeView));
  document.querySelectorAll(".view").forEach((view) => view.classList.remove("active"));
  document.querySelector(`#${state.activeView}View`).classList.add("active");
  document.querySelector(".toolbar").hidden = state.activeView !== "dashboard";
}

function render() {
  renderHeader();
  renderView();
  renderFilters();
  renderDeals();
  renderWatchlist();
  renderMetrics();
  renderRoute();
}

document.addEventListener("click", (event) => {
  const nav = event.target.closest("[data-view]");
  if (nav) {
    state.activeView = nav.dataset.view;
    render();
    document.querySelector("main").scrollIntoView({ block: "start" });
  }

  const category = event.target.closest("#categoryFilters [data-value]");
  if (category) {
    state.category = category.dataset.value;
    render();
  }

  const store = event.target.closest("#storeFilters [data-value]");
  if (store) {
    state.store = store.dataset.value;
    render();
  }

  const tripButton = event.target.closest("[data-trip]");
  if (tripButton) {
    const id = tripButton.dataset.trip;
    state.trip.has(id) ? state.trip.delete(id) : state.trip.add(id);
    render();
  }

  const removeWatch = event.target.closest("[data-remove-watch]");
  if (removeWatch) {
    state.watchlist = state.watchlist.filter((term) => term !== removeWatch.dataset.removeWatch);
    render();
  }
});

els.searchInput.addEventListener("input", (event) => {
  state.query = event.target.value;
  renderDeals();
});

els.watchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const value = els.watchInput.value.trim().toLowerCase();
  if (value && !state.watchlist.includes(value)) {
    state.watchlist.push(value);
    els.watchInput.value = "";
    render();
  }
});

[els.distanceInput, els.fuelPriceInput, els.consumptionInput].forEach((input) => {
  input.addEventListener("input", () => {
    state.route.distance = Number(els.distanceInput.value.replace(",", ".")) || null;
    state.route.fuelPrice = Number(els.fuelPriceInput.value.replace(",", ".")) || null;
    state.route.consumption = Number(els.consumptionInput.value.replace(",", ".")) || null;
    render();
  });
});

render();

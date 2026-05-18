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
    tags: ["bier", "bitburger", "krat"],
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
    tags: ["bier", "veltins", "krat"],
    art: ["#174d8f", "#d7e7f9"],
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
    id: "rewe-lavazza",
    product: "Lavazza Crema e Aroma 1kg",
    category: "Koffie",
    store: "REWE",
    city: "Kleve",
    price: 9.49,
    normal: 15.99,
    unit: "€9,49/kg",
    valid: "t/m zondag",
    tags: ["koffie", "lavazza", "bonen"],
    art: ["#3c2620", "#d8a24c"],
    storeColor: "#d71920"
  },
  {
    id: "dm-persil",
    product: "Persil wasmiddel 100 wasbeurten",
    category: "Wasmiddel",
    store: "dm",
    city: "Aachen",
    price: 17.95,
    normal: 26.99,
    unit: "€0,18/wasbeurt",
    valid: "alleen met app-coupon",
    tags: ["wasmiddel", "persil", "voorraad"],
    art: ["#0b6aa8", "#f4f8ff"],
    storeColor: "#0f64b3"
  },
  {
    id: "rossmann-pampers",
    product: "Pampers Baby-Dry megapack",
    category: "Luiers",
    store: "Rossmann",
    city: "Gronau",
    price: 18.49,
    normal: 25.95,
    unit: "vanaf €0,21/stuk",
    valid: "coupon combineerbaar",
    tags: ["luiers", "pampers", "baby"],
    art: ["#285d8f", "#f8d46d"],
    storeColor: "#c8222f"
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
    id: "kaufland-frosch",
    product: "Frosch allesreiniger 3-pack",
    category: "Drogist",
    store: "Kaufland",
    city: "Kleve",
    price: 4.79,
    normal: 7.47,
    unit: "€1,60/stuk",
    valid: "t/m woensdag",
    tags: ["schoonmaak", "frosch", "drogist"],
    art: ["#2f8a4d", "#bfe8c0"],
    storeColor: "#d1252a"
  }
];

const cityProfiles = {
  kleve: { name: "Kleve", cost: 11.2 },
  emmerich: { name: "Emmerich", cost: 12.6 },
  goch: { name: "Goch", cost: 13.8 },
  gronau: { name: "Gronau", cost: 15.4 },
  aachen: { name: "Aachen", cost: 18.9 }
};

const state = {
  category: "Alles",
  store: "Alle winkels",
  query: "",
  city: "kleve",
  maxCost: 14,
  watchlist: ["bier", "cola", "wasmiddel"],
  trip: new Set(["kaufland-bitburger", "kaufland-coca-cola", "rewe-lavazza", "kaufland-frosch"])
};

const formatter = new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR" });
const categories = ["Alles", ...new Set(deals.map((deal) => deal.category))];
const stores = ["Alle winkels", ...new Set(deals.map((deal) => deal.store))];

const els = {
  categoryFilters: document.querySelector("#categoryFilters"),
  storeFilters: document.querySelector("#storeFilters"),
  dealGrid: document.querySelector("#dealGrid"),
  watchGrid: document.querySelector("#watchGrid"),
  watchTags: document.querySelector("#watchTags"),
  dealCount: document.querySelector("#dealCount"),
  searchInput: document.querySelector("#searchInput"),
  citySelect: document.querySelector("#citySelect"),
  budgetInput: document.querySelector("#budgetInput"),
  netSavings: document.querySelector("#netSavings"),
  bestStore: document.querySelector("#bestStore"),
  watchHits: document.querySelector("#watchHits"),
  tripList: document.querySelector("#tripList"),
  routeTitle: document.querySelector("#routeTitle"),
  routeCopy: document.querySelector("#routeCopy"),
  routeNet: document.querySelector("#routeNet"),
  watchForm: document.querySelector("#watchForm"),
  watchInput: document.querySelector("#watchInput")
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

function makeFilterButtons(items, active, onClick) {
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
          ${inTrip ? "Op ritlijst" : "Op lijst"}
        </button>
      </div>
    </article>
  `;
}

function renderFilters() {
  els.categoryFilters.innerHTML = makeFilterButtons(categories, state.category);
  els.storeFilters.innerHTML = makeFilterButtons(stores, state.store);
}

function renderDeals() {
  const visible = filteredDeals();
  els.dealGrid.innerHTML = visible.map(dealCard).join("");
  els.dealCount.textContent = `${visible.length} gevonden`;
  els.watchGrid.innerHTML = deals.filter(matchesWatchlist).map(dealCard).join("");
}

function renderWatchlist() {
  els.watchTags.innerHTML = state.watchlist
    .map((term) => `<span class="tag">${term}<button type="button" aria-label="${term} verwijderen" data-remove-watch="${term}">×</button></span>`)
    .join("");
}

function renderMetrics() {
  const selected = deals.filter((deal) => state.trip.has(deal.id));
  const gross = selected.reduce((sum, deal) => sum + discount(deal), 0);
  const cost = cityProfiles[state.city].cost;
  const net = gross - cost;
  const byStore = selected.reduce((acc, deal) => {
    acc[deal.store] = (acc[deal.store] || 0) + discount(deal);
    return acc;
  }, {});
  const best = Object.entries(byStore).sort((a, b) => b[1] - a[1])[0]?.[0] || "-";

  els.netSavings.textContent = formatter.format(net);
  els.bestStore.textContent = best;
  els.watchHits.textContent = deals.filter(matchesWatchlist).length;
  els.routeNet.textContent = formatter.format(net);
  els.routeTitle.textContent = net > 0 ? `${cityProfiles[state.city].name} is de rit waard` : "Nog niet de rit waard";
  els.routeCopy.textContent = `Bruto besparing ${formatter.format(gross)} minus geschatte ritkosten ${formatter.format(cost)}. Je ingestelde maximum is ${formatter.format(state.maxCost)}.`;
  els.tripList.innerHTML = selected.length
    ? selected.map((deal) => `<div class="trip-row"><div><strong>${deal.product}</strong><br><span>${deal.store} · ${deal.city}</span></div><strong>${formatter.format(discount(deal))}</strong></div>`).join("")
    : `<div class="trip-row"><strong>Nog geen deals geselecteerd</strong><span>Kies aanbiedingen met "Op lijst".</span></div>`;
}

function render() {
  renderFilters();
  renderDeals();
  renderWatchlist();
  renderMetrics();
}

document.addEventListener("click", (event) => {
  const nav = event.target.closest("[data-view]");
  if (nav) {
    document.querySelectorAll(".nav-item").forEach((item) => item.classList.toggle("active", item === nav));
    document.querySelectorAll(".view").forEach((view) => view.classList.remove("active"));
    document.querySelector(`#${nav.dataset.view}View`).classList.add("active");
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

els.citySelect.addEventListener("change", (event) => {
  state.city = event.target.value;
  renderMetrics();
});

els.budgetInput.addEventListener("input", (event) => {
  state.maxCost = Number(event.target.value || 0);
  renderMetrics();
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

render();

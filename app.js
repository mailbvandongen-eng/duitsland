const stores = {
  kaufland: {
    name: "Kaufland Kleve",
    color: "#d1252a",
    folderUrl: "https://filiale.kaufland.de/prospekte.html",
    fallbackUrl: "https://filiale.kaufland.de/service/filiale.storeName%3DDE1510.html"
  },
  trinkgut: {
    name: "TrinkGut Kleve",
    color: "#0b6aa8",
    folderUrl: "https://www.meinprospekt.de/kleve/trinkgut-de",
    fallbackUrl: "https://www.meinprospekt.de/kleve/trinkgut-de"
  }
};

const curatedOffers = [
  {
    id: "kaufland-redbull",
    store: "kaufland",
    name: "Red Bull Energy Drink",
    price: 0.85,
    saving: 0.64,
    note: "0,25L blik, bron vermeldt 0,85 i.p.v. 1,49",
    sourceUrl: "https://www.meinprospekt.de/kleve/angebote/energydrink"
  },
  {
    id: "kaufland-crazy-wolf",
    store: "kaufland",
    name: "Crazy Wolf Energy Drink Classic",
    price: 0.33,
    saving: 0,
    note: "Goedkope energy-optie volgens Kleve energydrink-overzicht",
    sourceUrl: "https://www.meinprospekt.de/kleve/angebote/energydrink"
  },
  {
    id: "kaufland-havana-7",
    store: "kaufland",
    name: "Havana Club Añejo 7 Años",
    price: 19.99,
    saving: 7,
    note: "Sterke drank, bron vermeldt 19,99 i.p.v. 26,99",
    sourceUrl: "https://www.meinprospekt.de/angebote/spirituosen/kaufland/"
  },
  {
    id: "kaufland-jim-beam",
    store: "kaufland",
    name: "Jim Beam Kentucky Straight Bourbon",
    price: 10.99,
    saving: 0,
    note: "Bourbon, actuele Kaufland folderbron",
    sourceUrl: "https://www.meinprospekt.de/angebote/jim-beam/kaufland"
  },
  {
    id: "kaufland-tullamore",
    store: "kaufland",
    name: "Tullamore D.E.W. Irish Whiskey",
    price: 12.99,
    saving: 6,
    note: "Whiskey, bron vermeldt 12,99 i.p.v. 18,99",
    sourceUrl: "https://www.meinprospekt.de/angebote/whiskey/kaufland"
  },
  {
    id: "trinkgut-gonrgy",
    store: "trinkgut",
    name: "Gönrgy Energy Drink Apfel",
    price: 1.19,
    saving: 0,
    note: "TrinkGut Kleve energydrink-aanbieding",
    sourceUrl: "https://www.meinprospekt.de/kleve/angebote/energydrink"
  },
  {
    id: "trinkgut-effect",
    store: "trinkgut",
    name: "effect Energy Drink",
    price: 1.99,
    saving: 0,
    note: "TrinkGut Kleve energydrink-aanbieding",
    sourceUrl: "https://www.meinprospekt.de/kleve/angebote/energydrink"
  },
  {
    id: "trinkgut-28black",
    store: "trinkgut",
    name: "28 Black Peach Energy Drink",
    price: 0.99,
    saving: 0,
    note: "TrinkGut Kleve energydrink-aanbieding",
    sourceUrl: "https://www.meinprospekt.de/kleve/angebote/energydrink"
  },
  {
    id: "trinkgut-strothmann",
    store: "trinkgut",
    name: "Strothmann Weizenkorn",
    price: 5.49,
    saving: 0,
    note: "Sterke drank uit TrinkGut Kleve folderbron",
    sourceUrl: "https://www.meinprospekt.de/kleve/trinkgut-de"
  }
];

const state = {
  activeStore: "kaufland",
  items: [],
  distance: 320,
  fuelPrice: 1.89,
  usage: 6.5
};

const money = new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR" });

const els = {
  netValue: document.querySelector("#netValue"),
  folderTitle: document.querySelector("#folderTitle"),
  folderDescription: document.querySelector("#folderDescription"),
  storeTabs: document.querySelector("#storeTabs"),
  openFolderLink: document.querySelector("#openFolderLink"),
  offerGrid: document.querySelector("#offerGrid"),
  addForm: document.querySelector("#addForm"),
  productInput: document.querySelector("#productInput"),
  priceInput: document.querySelector("#priceInput"),
  savingInput: document.querySelector("#savingInput"),
  itemsList: document.querySelector("#itemsList"),
  clearItems: document.querySelector("#clearItems"),
  distanceInput: document.querySelector("#distanceInput"),
  fuelInput: document.querySelector("#fuelInput"),
  usageInput: document.querySelector("#usageInput"),
  totals: document.querySelector("#totals")
};

function parseAmount(value) {
  return Number(String(value).trim().replace(",", ".")) || 0;
}

function fuelCost() {
  return (state.distance * state.usage * state.fuelPrice) / 100;
}

function totals() {
  const spend = state.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const saving = state.items.reduce((sum, item) => sum + item.saving * item.quantity, 0);
  const fuel = fuelCost();
  return {
    count: state.items.reduce((sum, item) => sum + item.quantity, 0),
    spend,
    saving,
    fuel,
    net: state.items.length ? saving - fuel : 0
  };
}

function renderStores() {
  els.storeTabs.innerHTML = Object.entries(stores)
    .map(([key, store]) => `<button class="${state.activeStore === key ? "active" : ""}" style="--store:${store.color}" type="button" data-store="${key}">${store.name}</button>`)
    .join("");
}

function renderFolder() {
  const store = stores[state.activeStore];
  els.folderTitle.textContent = store.name;
  els.openFolderLink.href = store.folderUrl;
  els.folderDescription.textContent = `Klik interessante ${store.name}-aanbiedingen hieronder aan of open de bronfolder om te controleren.`;
}

function visibleOffers() {
  return curatedOffers.filter((offer) => offer.store === state.activeStore);
}

function renderOffers() {
  els.offerGrid.innerHTML = visibleOffers()
    .map((offer) => {
      const selected = state.items.some((item) => item.offerId === offer.id);
      return `
        <article class="offer-card">
          <div>
            <span class="store-label" style="--store:${stores[offer.store].color}">${stores[offer.store].name}</span>
            <h3>${offer.name}</h3>
            <p>${offer.note}</p>
          </div>
          <div class="offer-price">
            <strong>${money.format(offer.price)}</strong>
            <span>${offer.saving ? `voordeel ${money.format(offer.saving)}` : "voordeel onbekend"}</span>
          </div>
          <div class="offer-actions">
            <button type="button" data-offer="${offer.id}">${selected ? "Nogmaals toevoegen" : "Toevoegen"}</button>
            <a href="${offer.sourceUrl}" target="_blank" rel="noreferrer">Controleer bron</a>
          </div>
        </article>
      `;
    })
    .join("");
}

function renderItems() {
  if (!state.items.length) {
    els.itemsList.innerHTML = `<div class="empty">Nog niets geselecteerd. Blader door de folder en voeg rechts een item toe.</div>`;
    return;
  }

  els.itemsList.innerHTML = state.items
    .map((item) => `
      <article class="item-row">
        <div>
          <strong>${item.name}</strong>
          <span>${stores[item.store].name} · ${money.format(item.price)} · voordeel ${item.saving ? money.format(item.saving) : "onbekend"}</span>
        </div>
        <div class="stepper">
          <button type="button" data-minus="${item.id}">-</button>
          <b>${item.quantity}</b>
          <button type="button" data-plus="${item.id}">+</button>
        </div>
      </article>
    `)
    .join("");
}

function renderTotals() {
  const total = totals();
  els.netValue.textContent = money.format(total.net);
  els.netValue.classList.toggle("negative", total.net < 0);
  els.totals.innerHTML = `
    <div><span>Items</span><strong>${total.count}</strong></div>
    <div><span>Boodschappen</span><strong>${money.format(total.spend)}</strong></div>
    <div><span>Foldervoordeel</span><strong>${money.format(total.saving)}</strong></div>
    <div><span>Brandstof</span><strong>${money.format(total.fuel)}</strong></div>
    <div class="net"><span>Netto ritwaarde</span><strong>${money.format(total.net)}</strong></div>
  `;
}

function render() {
  renderStores();
  renderFolder();
  renderOffers();
  renderItems();
  renderTotals();
}

document.addEventListener("click", (event) => {
  const storeButton = event.target.closest("[data-store]");
  if (storeButton) {
    state.activeStore = storeButton.dataset.store;
    render();
  }

  const plus = event.target.closest("[data-plus]");
  if (plus) {
    const item = state.items.find((entry) => entry.id === plus.dataset.plus);
    if (item) item.quantity += 1;
    renderItems();
    renderTotals();
  }

  const minus = event.target.closest("[data-minus]");
  if (minus) {
    const item = state.items.find((entry) => entry.id === minus.dataset.minus);
    if (item && item.quantity > 1) {
      item.quantity -= 1;
    } else {
      state.items = state.items.filter((entry) => entry.id !== minus.dataset.minus);
    }
    renderItems();
    renderTotals();
  }

  const offerButton = event.target.closest("[data-offer]");
  if (offerButton) {
    const offer = curatedOffers.find((entry) => entry.id === offerButton.dataset.offer);
    if (!offer) return;
    state.items.push({
      id: crypto.randomUUID(),
      offerId: offer.id,
      store: offer.store,
      name: offer.name,
      price: offer.price,
      saving: offer.saving,
      quantity: 1
    });
    renderItems();
    renderTotals();
    renderOffers();
  }
});

els.addForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = els.productInput.value.trim();
  const price = parseAmount(els.priceInput.value);
  const saving = parseAmount(els.savingInput.value);

  if (!name || !price) return;

  state.items.push({
    id: crypto.randomUUID(),
    offerId: null,
    store: state.activeStore,
    name,
    price,
    saving,
    quantity: 1
  });

  els.productInput.value = "";
  els.priceInput.value = "";
  els.savingInput.value = "";
  els.productInput.focus();
  renderItems();
  renderTotals();
});

els.clearItems.addEventListener("click", () => {
  state.items = [];
  renderItems();
  renderTotals();
});

[els.distanceInput, els.fuelInput, els.usageInput].forEach((input) => {
  input.addEventListener("input", () => {
    state.distance = parseAmount(els.distanceInput.value);
    state.fuelPrice = parseAmount(els.fuelInput.value);
    state.usage = parseAmount(els.usageInput.value);
    renderTotals();
  });
});

render();

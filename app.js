const folderSources = {
  all: {
    label: "Alles",
    links: []
  },
  kaufland: {
    label: "Kaufland",
    links: [
      {
        label: "Open Kaufland folder",
        url: "https://filiale.kaufland.de/prospekte.html"
      },
      {
        label: "Kaufland Kleve filiaal",
        url: "https://filiale.kaufland.de/service/filiale.storeName%3DDE1510.html"
      }
    ]
  },
  trinkgut: {
    label: "TrinkGut",
    links: [
      {
        label: "Open TrinkGut Kleve folder",
        url: "https://www.meinprospekt.de/kleve/trinkgut-de"
      },
      {
        label: "TrinkGut app info",
        url: "https://www.trinkgut.nl/app"
      }
    ]
  }
};

const deals = [
  {
    id: "kg-bitburger",
    store: "kaufland",
    title: "Bitburger Pils krat",
    detail: "20 x 0,5L",
    price: 9.99,
    regular: 15.49,
    deposit: "excl. statiegeld",
    badge: "Krat bier",
    color: "#d1252a"
  },
  {
    id: "kg-cola",
    store: "kaufland",
    title: "Coca-Cola multipack",
    detail: "12 x 1L",
    price: 8.88,
    regular: 13.99,
    deposit: "excl. statiegeld",
    badge: "Frisdrank",
    color: "#d1252a"
  },
  {
    id: "kg-fanta",
    store: "kaufland",
    title: "Fanta Orange",
    detail: "12 x 1L",
    price: 8.49,
    regular: 12.99,
    deposit: "excl. statiegeld",
    badge: "Frisdrank",
    color: "#d1252a"
  },
  {
    id: "kg-water",
    store: "kaufland",
    title: "Gerolsteiner Sprudel",
    detail: "12 x 1L",
    price: 5.99,
    regular: 8.99,
    deposit: "excl. statiegeld",
    badge: "Water",
    color: "#d1252a"
  },
  {
    id: "tg-veltins",
    store: "trinkgut",
    title: "Veltins Pilsener krat",
    detail: "20 x 0,5L",
    price: 10.49,
    regular: 16.29,
    deposit: "excl. statiegeld",
    badge: "Krat bier",
    color: "#0b6aa8"
  },
  {
    id: "tg-warsteiner",
    store: "trinkgut",
    title: "Warsteiner krat",
    detail: "20 x 0,5L",
    price: 10.99,
    regular: 16.99,
    deposit: "excl. statiegeld",
    badge: "Krat bier",
    color: "#0b6aa8"
  },
  {
    id: "tg-monster",
    store: "trinkgut",
    title: "Monster Energy tray",
    detail: "12 x 500ml",
    price: 13.99,
    regular: 20.28,
    deposit: "excl. statiegeld",
    badge: "Energy",
    color: "#0b6aa8"
  },
  {
    id: "tg-redbull",
    store: "trinkgut",
    title: "Red Bull tray",
    detail: "24 x 250ml",
    price: 21.99,
    regular: 31.99,
    deposit: "excl. statiegeld",
    badge: "Energy",
    color: "#0b6aa8"
  }
];

const state = {
  store: "all",
  basket: new Map(),
  distance: 320,
  fuelPrice: 1.89,
  consumption: 6.5
};

const money = new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR" });

const els = {
  storeSwitch: document.querySelector("#storeSwitch"),
  folderLinks: document.querySelector("#folderLinks"),
  folderGrid: document.querySelector("#folderGrid"),
  basketList: document.querySelector("#basketList"),
  clearBasket: document.querySelector("#clearBasket"),
  distanceInput: document.querySelector("#distanceInput"),
  fuelPriceInput: document.querySelector("#fuelPriceInput"),
  consumptionInput: document.querySelector("#consumptionInput"),
  netValue: document.querySelector("#netValue"),
  mathBox: document.querySelector("#mathBox")
};

function parseDutchNumber(value) {
  return Number(String(value).replace(",", ".")) || 0;
}

function saving(deal) {
  return deal.regular - deal.price;
}

function selectedDeals() {
  return [...state.basket.entries()].map(([id, quantity]) => ({
    ...deals.find((deal) => deal.id === id),
    quantity
  }));
}

function totals() {
  const selected = selectedDeals();
  const subtotal = selected.reduce((sum, deal) => sum + deal.price * deal.quantity, 0);
  const discount = selected.reduce((sum, deal) => sum + saving(deal) * deal.quantity, 0);
  const fuel = (state.distance * state.consumption * state.fuelPrice) / 100;
  return {
    selected,
    subtotal,
    discount,
    fuel,
    net: selected.length ? discount - fuel : 0
  };
}

function visibleDeals() {
  return state.store === "all" ? deals : deals.filter((deal) => deal.store === state.store);
}

function renderStoreSwitch() {
  els.storeSwitch.innerHTML = Object.entries(folderSources)
    .map(([key, source]) => `<button class="${state.store === key ? "active" : ""}" data-store="${key}" type="button">${source.label}</button>`)
    .join("");
}

function renderFolderLinks() {
  const links = state.store === "all"
    ? [...folderSources.kaufland.links, ...folderSources.trinkgut.links]
    : folderSources[state.store].links;

  els.folderLinks.innerHTML = links
    .map((link) => `<a href="${link.url}" target="_blank" rel="noreferrer">${link.label}</a>`)
    .join("");
}

function renderFolderGrid() {
  els.folderGrid.innerHTML = visibleDeals()
    .map((deal) => {
      const quantity = state.basket.get(deal.id) || 0;
      return `
        <article class="folder-item ${quantity ? "selected" : ""}">
          <div class="store-rail" style="--store:${deal.color}">${folderSources[deal.store].label}</div>
          <div class="item-copy">
            <span>${deal.badge}</span>
            <h2>${deal.title}</h2>
            <p>${deal.detail} · ${deal.deposit}</p>
          </div>
          <div class="price-block">
            <strong>${money.format(deal.price)}</strong>
            <span>normaal ${money.format(deal.regular)}</span>
            <b>bespaar ${money.format(saving(deal))}</b>
          </div>
          <button type="button" data-add="${deal.id}">${quantity ? `Toegevoegd (${quantity})` : "Toevoegen"}</button>
        </article>
      `;
    })
    .join("");
}

function renderBasket() {
  const { selected } = totals();
  if (!selected.length) {
    els.basketList.innerHTML = `<div class="empty-state">Nog niets geselecteerd. Klik aanbiedingen in de folders aan.</div>`;
    return;
  }

  els.basketList.innerHTML = selected
    .map((deal) => `
      <div class="basket-row">
        <div>
          <strong>${deal.title}</strong>
          <span>${folderSources[deal.store].label} · ${money.format(deal.price)} per stuk</span>
        </div>
        <div class="stepper">
          <button type="button" data-minus="${deal.id}">-</button>
          <b>${deal.quantity}</b>
          <button type="button" data-add="${deal.id}">+</button>
        </div>
      </div>
    `)
    .join("");
}

function renderMath() {
  const { selected, subtotal, discount, fuel, net } = totals();
  els.netValue.textContent = money.format(net);
  els.netValue.classList.toggle("negative", net < 0);
  els.mathBox.innerHTML = `
    <div><span>Artikelen</span><strong>${selected.length}</strong></div>
    <div><span>Boodschappen</span><strong>${money.format(subtotal)}</strong></div>
    <div><span>Foldervoordeel</span><strong>${money.format(discount)}</strong></div>
    <div><span>Brandstof</span><strong>${money.format(fuel)}</strong></div>
    <div class="net"><span>Netto ritwaarde</span><strong>${money.format(net)}</strong></div>
  `;
}

function render() {
  renderStoreSwitch();
  renderFolderLinks();
  renderFolderGrid();
  renderBasket();
  renderMath();
}

document.addEventListener("click", (event) => {
  const store = event.target.closest("[data-store]");
  if (store) {
    state.store = store.dataset.store;
    render();
  }

  const add = event.target.closest("[data-add]");
  if (add) {
    const current = state.basket.get(add.dataset.add) || 0;
    state.basket.set(add.dataset.add, current + 1);
    render();
  }

  const minus = event.target.closest("[data-minus]");
  if (minus) {
    const current = state.basket.get(minus.dataset.minus) || 0;
    if (current <= 1) {
      state.basket.delete(minus.dataset.minus);
    } else {
      state.basket.set(minus.dataset.minus, current - 1);
    }
    render();
  }
});

els.clearBasket.addEventListener("click", () => {
  state.basket.clear();
  render();
});

[els.distanceInput, els.fuelPriceInput, els.consumptionInput].forEach((input) => {
  input.addEventListener("input", () => {
    state.distance = parseDutchNumber(els.distanceInput.value);
    state.fuelPrice = parseDutchNumber(els.fuelPriceInput.value);
    state.consumption = parseDutchNumber(els.consumptionInput.value);
    renderMath();
  });
});

render();

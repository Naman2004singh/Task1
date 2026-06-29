// listing.js — Task 1: fetch the catalog and render a searchable, filterable grid.

const API_LIST = "https://dummyjson.com/products?limit=194";

const grid = document.getElementById("grid");
const statusEl = document.getElementById("status");
const searchEl = document.getElementById("search");
const categoryEl = document.getElementById("category");
const countEl = document.getElementById("count");

let allProducts = [];

init();

async function init() {
  try {
    const res = await fetch(API_LIST);
    if (!res.ok) throw new Error("HTTP " + res.status);
    const data = await res.json();
    allProducts = data.products || [];
    statusEl.style.display = "none";
    buildCategoryOptions(allProducts);
    render();
  } catch (err) {
    statusEl.innerHTML =
      '<h2>Couldn\'t load products</h2><p>Check your connection and try again.</p>' +
      '<button class="btn btn-primary" onclick="location.reload()">Retry</button>';
  }
}

function buildCategoryOptions(products) {
  const cats = [...new Set(products.map((p) => p.category))].sort();
  for (const c of cats) {
    const opt = document.createElement("option");
    opt.value = c;
    opt.textContent = label(c);
    categoryEl.appendChild(opt);
  }
}

function render() {
  const q = searchEl.value.trim().toLowerCase();
  const cat = categoryEl.value;
  const list = allProducts.filter((p) => {
    const matchCat = !cat || p.category === cat;
    const matchQ =
      !q ||
      p.title.toLowerCase().includes(q) ||
      (p.brand || "").toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  countEl.textContent = `${list.length} of ${allProducts.length} products`;

  if (!list.length) {
    grid.innerHTML =
      '<div class="state" style="grid-column:1/-1"><h2>No matches</h2><p>Try a different search or category.</p></div>';
    return;
  }

  grid.innerHTML = list.map(cardHTML).join("");
}

function cardHTML(p) {
  const hasDiscount = p.discountPercentage >= 1;
  const was = hasDiscount
    ? `<span class="price-was">$${p.price.toFixed(2)}</span>`
    : "";
  const now = hasDiscount
    ? p.price * (1 - p.discountPercentage / 100)
    : p.price;
  const badge = hasDiscount
    ? `<span class="badge">-${Math.round(p.discountPercentage)}%</span>`
    : "";
  return `
    <a class="card" href="product.html?id=${p.id}">
      <div class="thumb">
        ${badge}
        <img src="${p.thumbnail}" alt="${escapeHtml(p.title)}" loading="lazy" />
      </div>
      <div class="body">
        <span class="cat">${label(p.category)}</span>
        <h3>${escapeHtml(p.title)}</h3>
        <div class="meta">
          <span class="price">$${now.toFixed(2)}</span>
          ${was}
          <span class="rating"><span class="star">★</span>${p.rating.toFixed(1)}</span>
        </div>
      </div>
    </a>`;
}

function label(s) {
  return s.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

function escapeHtml(s) {
  return s.replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])
  );
}

searchEl.addEventListener("input", render);
categoryEl.addEventListener("change", render);

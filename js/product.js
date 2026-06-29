// product.js — Task 2: read ?id= from the URL, fetch that single product, render details.

const content = document.getElementById("content");
const params = new URLSearchParams(location.search);
const id = params.get("id");

let product = null;

init();

async function init() {
  if (!id) {
    showError("No product selected.");
    return;
  }
  try {
    const res = await fetch(`https://dummyjson.com/products/${encodeURIComponent(id)}`);
    if (!res.ok) throw new Error("HTTP " + res.status);
    product = await res.json();
    document.title = `ShopCart — ${product.title}`;
    render(product);
  } catch (err) {
    showError("Couldn't load this product.");
  }
}

function render(p) {
  const hasDiscount = p.discountPercentage >= 1;
  const finalPrice = hasDiscount ? p.price * (1 - p.discountPercentage / 100) : p.price;
  const images = p.images && p.images.length ? p.images : [p.thumbnail];
  const lowStock = p.stock <= 10;

  content.innerHTML = `
    <div class="detail">
      <div class="gallery">
        <div class="main"><img id="mainImg" src="${images[0]}" alt="${escapeHtml(p.title)}" /></div>
        <div class="thumbs">
          ${images
            .map(
              (src, i) =>
                `<button class="${i === 0 ? "active" : ""}" data-src="${src}"><img src="${src}" alt="View ${i + 1}" /></button>`
            )
            .join("")}
        </div>
      </div>

      <div class="info">
        <span class="cat">${label(p.category)}${p.brand ? " · " + escapeHtml(p.brand) : ""}</span>
        <h1>${escapeHtml(p.title)}</h1>
        <p class="desc">${escapeHtml(p.description)}</p>

        <div class="price-row">
          <span class="price">$${finalPrice.toFixed(2)}</span>
          ${hasDiscount ? `<span class="price-was">$${p.price.toFixed(2)}</span><span class="discount-tag">Save ${Math.round(p.discountPercentage)}%</span>` : ""}
        </div>

        <ul class="facts">
          <li><span>Rating</span><span>★ ${p.rating.toFixed(1)} / 5</span></li>
          <li><span>Stock</span><span class="${lowStock ? "stock-low" : "stock-ok"}">${lowStock ? `Only ${p.stock} left` : "In stock"}</span></li>
          ${p.brand ? `<li><span>Brand</span><span>${escapeHtml(p.brand)}</span></li>` : ""}
          <li><span>Category</span><span>${label(p.category)}</span></li>
        </ul>

        <div class="buy-row">
          <button class="btn btn-primary" id="add">Add to cart</button>
          <a class="btn btn-ghost" href="cart.html">Go to cart</a>
        </div>
      </div>
    </div>`;

  // Gallery thumbnail switching
  const mainImg = document.getElementById("mainImg");
  content.querySelectorAll(".thumbs button").forEach((btn) => {
    btn.addEventListener("click", () => {
      mainImg.src = btn.dataset.src;
      content.querySelectorAll(".thumbs button").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
    });
  });

  document.getElementById("add").addEventListener("click", () => {
    addToCart(p, 1);
    showToast(`Added “${p.title}” to cart`);
  });
}

function showError(msg) {
  content.innerHTML = `<div class="state"><h2>${msg}</h2><a class="btn btn-primary" href="index.html">Back to products</a></div>`;
}

function label(s) {
  return s.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])
  );
}

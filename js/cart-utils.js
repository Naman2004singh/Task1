// cart-utils.js — shared cart state (localStorage) + helpers used by every page.

const CART_KEY = "shopcart.items.v1";

/** Read cart as an array of { id, title, price, discountPercentage, thumbnail, qty } */
function getCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY)) || [];
  } catch {
    return [];
  }
}

function saveCart(items) {
  localStorage.setItem(CART_KEY, JSON.stringify(items));
  updateCartBadge();
}

/** Add a product (or bump its quantity). `product` is a DummyJSON product object. */
function addToCart(product, qty = 1) {
  const items = getCart();
  const existing = items.find((i) => i.id === product.id);
  if (existing) {
    existing.qty += qty;
  } else {
    items.push({
      id: product.id,
      title: product.title,
      price: product.price,
      discountPercentage: product.discountPercentage || 0,
      thumbnail: product.thumbnail,
      qty,
    });
  }
  saveCart(items);
}

function setQty(id, qty) {
  let items = getCart();
  if (qty <= 0) {
    items = items.filter((i) => i.id !== id);
  } else {
    const item = items.find((i) => i.id === id);
    if (item) item.qty = qty;
  }
  saveCart(items);
}

function removeFromCart(id) {
  saveCart(getCart().filter((i) => i.id !== id));
}

function cartCount() {
  return getCart().reduce((n, i) => n + i.qty, 0);
}

/** Money math used on the cart page. Tax 5%, free shipping over $50. */
function cartTotals() {
  const items = getCart();
  let originalSubtotal = 0; // before per-item discount
  let subtotal = 0; // after per-item discount
  for (const i of items) {
    const discounted = i.price * (1 - i.discountPercentage / 100);
    originalSubtotal += i.price * i.qty;
    subtotal += discounted * i.qty;
  }
  const savings = originalSubtotal - subtotal;
  const tax = subtotal * 0.05;
  const shipping = subtotal === 0 || subtotal > 50 ? 0 : 4.99;
  const total = subtotal + tax + shipping;
  return { originalSubtotal, subtotal, savings, tax, shipping, total };
}

function money(n) {
  return "$" + n.toFixed(2);
}

/** Keep the header badge in sync on every page that has one. */
function updateCartBadge() {
  const badge = document.querySelector("[data-cart-badge]");
  if (!badge) return;
  const n = cartCount();
  badge.textContent = n;
  badge.setAttribute("data-empty", String(n === 0));
}

/** Small confirmation toast. */
function showToast(message) {
  let el = document.querySelector(".toast");
  if (!el) {
    el = document.createElement("div");
    el.className = "toast";
    document.body.appendChild(el);
  }
  el.textContent = message;
  requestAnimationFrame(() => el.classList.add("show"));
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.remove("show"), 1800);
}

document.addEventListener("DOMContentLoaded", updateCartBadge);

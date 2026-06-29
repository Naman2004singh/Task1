// cart.js — Task 3: render cart items with quantity controls + a full bill summary.

const content = document.getElementById("content");

render();

function render() {
  const items = getCart();

  if (!items.length) {
    content.innerHTML = `
      <div class="state">
        <h2>Your cart is empty</h2>
        <p>Browse the catalog and add a few things you like.</p>
        <a class="btn btn-primary" href="index.html">Start shopping</a>
      </div>`;
    return;
  }

  const t = cartTotals();

  content.innerHTML = `
    <div class="cart-layout">
      <div class="cart-items">
        ${items.map(itemHTML).join("")}
      </div>

      <aside class="summary">
        <h2>Bill summary</h2>
        <div class="row"><span>Subtotal (${cartCount()} items)</span><span>${money(t.originalSubtotal)}</span></div>
        ${t.savings > 0.005 ? `<div class="row save"><span>Discount</span><span>−${money(t.savings)}</span></div>` : ""}
        <div class="row"><span>Tax (5%)</span><span>${money(t.tax)}</span></div>
        <div class="row"><span>Shipping</span><span>${t.shipping === 0 ? "Free" : money(t.shipping)}</span></div>
        <hr />
        <div class="row total"><span>Total</span><span class="price">${money(t.total)}</span></div>
        <button class="btn btn-primary" id="checkout">Checkout</button>
        <p class="note">${t.shipping === 0 ? "You’ve unlocked free shipping." : "Free shipping on orders over $50."}</p>
      </aside>
    </div>`;

  wireEvents();
}

function itemHTML(i) {
  const discounted = i.price * (1 - i.discountPercentage / 100);
  const lineTotal = discounted * i.qty;
  const hasDiscount = i.discountPercentage >= 1;
  return `
    <div class="cart-item" data-id="${i.id}">
      <a class="pic" href="product.html?id=${i.id}"><img src="${i.thumbnail}" alt="${escapeHtml(i.title)}" /></a>
      <div>
        <h3><a href="product.html?id=${i.id}">${escapeHtml(i.title)}</a></h3>
        <div class="unit">${money(discounted)} each ${hasDiscount ? `<s>${money(i.price)}</s>` : ""}</div>
      </div>
      <div class="right">
        <span class="line-total">${money(lineTotal)}</span>
        <div class="qty">
          <button data-act="dec" aria-label="Decrease quantity">−</button>
          <span>${i.qty}</span>
          <button data-act="inc" aria-label="Increase quantity">+</button>
        </div>
        <button class="remove" data-act="remove">Remove</button>
      </div>
    </div>`;
}

function wireEvents() {
  content.querySelectorAll(".cart-item").forEach((row) => {
    const id = Number(row.dataset.id);
    const item = getCart().find((i) => i.id === id);
    row.querySelectorAll("[data-act]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const act = btn.dataset.act;
        const current = getCart().find((i) => i.id === id);
        if (!current) return render();
        if (act === "inc") setQty(id, current.qty + 1);
        if (act === "dec") setQty(id, current.qty - 1);
        if (act === "remove") removeFromCart(id);
        render();
      });
    });
  });

  const checkout = document.getElementById("checkout");
  if (checkout) {
    checkout.addEventListener("click", () => showToast("This is a demo — checkout isn’t wired up."));
  }
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])
  );
}

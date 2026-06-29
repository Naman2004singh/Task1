# ShopCart

A small e-commerce front end built with **plain HTML, CSS, and JavaScript** — no frameworks, no build step. Open the files in a browser and it runs.

## Pages

| Task | Page | What it does |
|------|------|--------------|
| **Task 1** | `index.html` | Listing page. Fetches the full catalog and renders a responsive product grid with search + category filter. |
| **Task 2** | `product.html?id=<id>` | Product detail page. Clicking a card navigates here; it fetches that single product and shows the gallery, price, stock, and an **Add to cart** button. |
| **Task 3** | `cart.html` | Cart page. Lists all cart items with quantity controls and a full **bill summary** (subtotal, discount, tax, shipping, total). |

## APIs

- Listing: `https://dummyjson.com/products?limit=194`
- Single product: `https://dummyjson.com/products/{id}`

## How the cart works

There's no router or framework, so shared state lives in **`localStorage`** (`js/cart-utils.js`). The cart persists across pages and page reloads, and the header badge stays in sync everywhere.

Bill summary rules: per-item discounts applied first, **5% tax**, and **free shipping over $50** (otherwise $4.99).

## Structure

```
.
├── index.html          # Task 1 — listing
├── product.html        # Task 2 — detail
├── cart.html           # Task 3 — cart + bill summary
├── css/
│   └── style.css
└── js/
    ├── cart-utils.js   # shared cart state + money helpers
    ├── listing.js
    ├── product.js
    └── cart.js
```

## Run it

Open `index.html` directly, or serve the folder:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

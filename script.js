
const products = [
  {
    id: "tk-001",
    name: "Air Pulse Red",
    category: "Running",
    price: 4290,
    color: "Varsity red",
    image: "photo-1542291026-7eec264c27ff",
    tag: "BESTSELLER",
  },
  {
    id: "tk-002",
    name: "Cloud Runner",
    category: "Running",
    price: 3890,
    color: "Cloud white",
    image: "photo-1552346154-21d32810aba3",
    tag: "LIGHTWEIGHT",
  },
  {
    id: "tk-003",
    name: "Court Classic Low",
    category: "Lifestyle",
    price: 3490,
    color: "Sail / green",
    image: "photo-1600185365483-26d7a4cc7519",
    tag: "EVERYDAY",
  },
  {
    id: "tk-004",
    name: "Street Form 88",
    category: "Skate",
    price: 3190,
    color: "Black / gum",
    image: "photo-1525966222134-fcfa99b8ae77",
    tag: "NEW",
  },
  {
    id: "tk-005",
    name: "Skyline High",
    category: "Basketball",
    price: 5290,
    color: "White / blue",
    image: "photo-1552346154-5d7a5a1a2e8c",
    tag: "COURT READY",
  },
  {
    id: "tk-006",
    name: "Retro Dash 72",
    category: "Lifestyle",
    price: 3790,
    color: "Cream / tan",
    image: "photo-1542291026-7eec264c27ff",
    tag: "STAFF PICK",
  },
  {
    id: "tk-007",
    name: "Track Star Pro",
    category: "Running",
    price: 4890,
    color: "Volt / black",
    image: "photo-1495555961986-6d4c1ecb7be3",
    tag: "MADE TO MOVE",
  },
  {
    id: "tk-008",
    name: "Hoop Dream Mid",
    category: "Basketball",
    price: 4990,
    color: "Red / white",
    image: "photo-1460353581641-37bADDab0fa2",
    tag: "COURT READY",
  },
  {
    id: "tk-009",
    name: "Sidewalk Era",
    category: "Skate",
    price: 2990,
    color: "Navy / white",
    image: "photo-1525966222134-fcfa99b8ae77",
    tag: "ALL DAY",
  },
  {
    id: "tk-010",
    name: "Easy Days Canvas",
    category: "Lifestyle",
    price: 2690,
    color: "Natural / white",
    image: "photo-1600185365483-26d7a4cc7519",
    tag: "EASY ON",
  },
];

// ADMIN LOGIN
const ADMIN_USERNAME = "admin";
const ADMIN_PASSWORD = "kicks2026";
const ADMIN_SESSION_KEY = "tabangkicks-admin-authenticated";
const CUSTOMER_SESSION_KEY = "tabangkicks-customer";

let signedInCustomer = null;

const readStored = (key, fallback) => {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
};

signedInCustomer = readStored(CUSTOMER_SESSION_KEY, null);

let orders = readStored("tabangkicks-orders", []);
let cart = readStored("tabangkicks-cart", []);

let activeCategory = "All";
let activeAdminView = "overview";
let orderStatusFilter = "all";
let orderSearch = "";
let toastTimer;

// GENERAL FUNCTIONS
const peso = (value) =>
  new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    maximumFractionDigits: 0,
  }).format(value);

const saveOrders = () =>
  localStorage.setItem("tabangkicks-orders", JSON.stringify(orders));

const saveCart = () =>
  localStorage.setItem("tabangkicks-cart", JSON.stringify(cart));

const productImage = (id, width = 620) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=80`;

const escapeHtml = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (character) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[character],
  );

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(toastTimer);

  toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2800);
}

// PRODUCTS
function renderProducts() {
  const search = document
    .getElementById("product-search")
    .value.trim()
    .toLowerCase();

  const filtered = products.filter((product) => {
    const categoryMatches =
      activeCategory === "All" ||
      product.category === activeCategory;

    const searchMatches =
      `${product.name} ${product.category} ${product.color}`
        .toLowerCase()
        .includes(search);

    return categoryMatches && searchMatches;
  });

  document.getElementById("product-grid").innerHTML = filtered
    .map(
      (product) => `
    <article class="product-card">
      <div class="product-image-wrap">
        <img
          src="${productImage(product.image)}"
          alt="${escapeHtml(product.name)} sneakers"
          loading="lazy"
        >
        <span class="product-tag">${escapeHtml(product.tag)}</span>
        <button
          class="quick-add"
          data-add="${product.id}"
          aria-label="Add ${escapeHtml(product.name)} to bag"
        >+</button>
      </div>

      <div class="product-meta">
        <span>${escapeHtml(product.category)}</span>
        <span>${escapeHtml(product.color)}</span>
      </div>

      <div class="product-title-row">
        <div>
          <h3>${escapeHtml(product.name)}</h3>
          <span class="product-sizes">Sizes 6–12</span>
        </div>
        <strong>${peso(product.price)}</strong>
      </div>

      <button class="add-button" data-add="${product.id}">
        Add to bag <span>↗</span>
      </button>
    </article>`,
    )
    .join("");

  document
    .getElementById("empty-products")
    .classList.toggle("hidden", filtered.length > 0);
}

// CART
function renderCart() {
  const count = cart.reduce(
    (total, item) => total + item.quantity,
    0,
  );

  document.getElementById("cart-count").textContent = count;
  document.getElementById("drawer-count").textContent = `(${count})`;

  document.getElementById("cart-total").textContent = peso(
    cart.reduce(
      (total, item) => total + item.price * item.quantity,
      0,
    ),
  );

  const container = document.getElementById("cart-items");

  if (!cart.length) {
    container.innerHTML = `
      <div class="cart-empty">
        <span>◇</span>
        <h3>Your bag is taking a breather.</h3>
        <p>Add a pair you love and it will show up here.</p>
        <button class="text-link" data-close-cart>
          Back to the lineup →
        </button>
      </div>`;
  } else {
    container.innerHTML = cart
      .map(
        (item) => `
      <article class="cart-item">
        <img
          src="${productImage(item.image, 240)}"
          alt="${escapeHtml(item.name)}"
        >

        <div class="cart-item-info">
          <span>${escapeHtml(item.category)}</span>
          <h3>${escapeHtml(item.name)}</h3>
          <strong>${peso(item.price)}</strong>

          <div class="quantity-control">
            <button
              data-quantity="${item.id}"
              data-change="-1"
              aria-label="Remove one ${escapeHtml(item.name)}"
            >−</button>

            <span>${item.quantity}</span>

            <button
              data-quantity="${item.id}"
              data-change="1"
              aria-label="Add one ${escapeHtml(item.name)}"
            >+</button>
          </div>
        </div>

        <button
          class="remove-item"
          data-remove="${item.id}"
          aria-label="Remove ${escapeHtml(item.name)}"
        >×</button>
      </article>`,
      )
      .join("");
  }
}

function addToCart(productId) {
  const product = products.find(
    (entry) => entry.id === productId,
  );

  if (!product) return;

  const existing = cart.find(
    (item) => item.id === product.id,
  );

  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({
      ...product,
      quantity: 1,
    });
  }

  saveCart();
  renderCart();

  showToast(`${product.name} added to your bag.`);
}

function openCart() {
  document
    .getElementById("cart-overlay")
    .classList.remove("hidden");

  document.body.classList.add("no-scroll");
}

function closeCart() {
  document
    .getElementById("cart-overlay")
    .classList.add("hidden");

  document.body.classList.remove("no-scroll");
}

// DATE AND SALES FUNCTIONS
function formatDate(value) {
  if (!value) return "—";

  return new Date(value).toLocaleString("en-PH", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function getSales() {
  return orders
    .filter((order) => order.status === "confirmed")
    .reduce((sum, order) => sum + order.total, 0);
}

function statusPill(status) {
  const labels = {
    pending: "Pending",
    confirmed: "Confirmed",
    cancelled: "Cancelled",
  };

  return `
    <span class="status-pill ${status}">
      <i></i>${labels[status] || "Pending"}
    </span>`;
}

// ADMIN DASHBOARD
function renderAdmin() {
  const pending = orders.filter(
    (order) => order.status === "pending",
  ).length;

  document.getElementById("pending-count").textContent = pending;

  const viewNames = {
    overview: "Overview",
    orders: "Orders",
    products: "Products",
    sales: "Sales",
  };

  document.getElementById("admin-breadcrumb").textContent =
    viewNames[activeAdminView];

  document.querySelectorAll(".admin-nav-item").forEach((button) => {
    button.classList.toggle(
      "active",
      button.dataset.view === activeAdminView,
    );
  });

  const view = document.getElementById("admin-view");

  if (activeAdminView === "overview") {
    view.innerHTML = renderOverview();
  }

  if (activeAdminView === "orders") {
    view.innerHTML = renderOrders();
  }

  if (activeAdminView === "products") {
    view.innerHTML = renderAdminProducts();
  }

  if (activeAdminView === "sales") {
    view.innerHTML = renderSales();
  }
}

function renderOverview() {
  const pending = orders.filter(
    (order) => order.status === "pending",
  ).length;

  const confirmed = orders.filter(
    (order) => order.status === "confirmed",
  ).length;

  const cancelled = orders.filter(
    (order) => order.status === "cancelled",
  ).length;

  const unitsSold = orders
    .filter((order) => order.status === "confirmed")
    .flatMap((order) => order.items)
    .reduce((sum, item) => sum + item.quantity, 0);

  const averageOrder = confirmed
    ? getSales() / confirmed
    : 0;

  const recentOrders = [...orders]
    .sort(
      (a, b) =>
        new Date(b.createdAt) - new Date(a.createdAt),
    )
    .slice(0, 5);

  return `
    <div class="admin-page-heading">
      <div>
        <p class="eyebrow">YOUR STORE AT A GLANCE</p>
        <h1>Good morning, <span>Admin.</span></h1>
        <p>Here's what's happening at TabangKicks today.</p>
      </div>

      <button
        class="button button-dark"
        data-admin-view="orders"
      >
        Manage orders <span>→</span>
      </button>
    </div>

    <div class="stats-grid">

      <article class="stat-card">
        <div class="stat-icon mint">₱</div>
        <span class="stat-label">Confirmed sales</span>
        <strong>${peso(getSales())}</strong>
        <small>From confirmed orders</small>
        <span class="stat-decoration">↗</span>
      </article>

      <article class="stat-card">
        <div class="stat-icon peach">☷</div>
        <span class="stat-label">Total orders</span>
        <strong>${orders.length}</strong>
        <small>${pending} waiting for confirmation</small>
        <span class="stat-decoration">↗</span>
      </article>

      <article class="stat-card">
        <div class="stat-icon lilac">✓</div>
        <span class="stat-label">Confirmed orders</span>
        <strong>${confirmed}</strong>
        <small>Ready to fulfill</small>
        <span class="stat-decoration">↗</span>
      </article>

      <article class="stat-card">
        <div class="stat-icon yellow">◇</div>
        <span class="stat-label">Products listed</span>
        <strong>${products.length}</strong>
        <small>Pairs in the collection</small>
        <span class="stat-decoration">↗</span>
      </article>

      <article class="stat-card">
        <div class="stat-icon peach">×</div>
        <span class="stat-label">Cancelled orders</span>
        <strong>${cancelled}</strong>
        <small>Customer cancellation requests</small>
      </article>

      <article class="stat-card">
        <div class="stat-icon mint">↗</div>
        <span class="stat-label">Pairs sold</span>
        <strong>${unitsSold}</strong>
        <small>Across confirmed orders</small>
      </article>

      <article class="stat-card">
        <div class="stat-icon lilac">₱</div>
        <span class="stat-label">Average order value</span>
        <strong>${peso(averageOrder)}</strong>
        <small>Confirmed orders only</small>
      </article>

    </div>

    <section class="admin-panel">
      <div class="panel-heading">
        <div>
          <h2>Recent orders</h2>
          <p>Your latest customer activity</p>
        </div>

        <button
          class="subtle-button"
          data-admin-view="orders"
        >
          See all orders <span>→</span>
        </button>
      </div>

      ${
        recentOrders.length
          ? orderTable(recentOrders, false)
          : emptyOrders(
              "No orders yet",
              "New customer orders will show up here.",
            )
      }
    </section>

    <div class="admin-footnote">
      <span>✳</span>
      Sales update automatically when you confirm a customer order.
    </div>`;
}

function renderOrders() {
  const matching = [...orders]
    .sort(
      (a, b) =>
        new Date(b.createdAt) - new Date(a.createdAt),
    )
    .filter((order) => {
      const matchesStatus =
        orderStatusFilter === "all" ||
        order.status === orderStatusFilter;

      const matchesSearch =
        `${order.customer} ${order.phone} ${order.email || ""} ${order.id}`
          .toLowerCase()
          .includes(orderSearch);

      return matchesStatus && matchesSearch;
    });

  return `
    <div class="admin-page-heading">
      <div>
        <p class="eyebrow">CUSTOMER ACTIVITY</p>
        <h1>Order <span>management.</span></h1>
        <p>Review incoming orders and confirm them to record the sale.</p>
      </div>
    </div>

    <section class="admin-panel">

      <div class="orders-toolbar">
        <div class="order-tabs">

          ${["all", "pending", "confirmed", "cancelled"]
            .map(
              (status) => `
                <button
                  class="order-tab ${
                    orderStatusFilter === status ? "active" : ""
                  }"
                  data-order-filter="${status}"
                >
                  ${status[0].toUpperCase() + status.slice(1)}
                  <span>
                    ${
                      status === "all"
                        ? orders.length
                        : orders.filter(
                            (order) => order.status === status,
                          ).length
                    }
                  </span>
                </button>`,
            )
            .join("")}

        </div>

        <label class="admin-search">
          <span>⌕</span>
          <input
            id="order-search"
            type="search"
            value="${escapeHtml(orderSearch)}"
            placeholder="Search name or order ID"
          >
        </label>
      </div>

      ${
        matching.length
          ? orderTable(matching, true)
          : emptyOrders(
              "No matching orders",
              "Try changing the status filter or search term.",
            )
      }

    </section>`;
}

function orderTable(items, showAction) {
  return `
    <div class="table-scroll">
      <table class="data-table">

        <thead>
          <tr>
            <th>ORDER</th>
            <th>CUSTOMER</th>
            <th>ITEMS</th>
            <th>ORDER / UPDATE TIME</th>
            <th>STATUS</th>
            <th>TOTAL</th>
            ${showAction ? "<th>ACTION</th>" : ""}
          </tr>
        </thead>

        <tbody>

          ${items
            .map(
              (order) => `
                <tr>

                  <td>
                    <strong class="order-id">
                      #${escapeHtml(order.id.slice(-6).toUpperCase())}
                    </strong>
                    <small>${escapeHtml(order.phone)}</small>
                  </td>

                  <td>
                    <strong>${escapeHtml(order.customer)}</strong>
                    <small>
                      ${order.items.length}
                      ${order.items.length === 1 ? "pair" : "pairs"}
                    </small>
                  </td>

                  <td>
                    <div class="order-item-list">
                      ${order.items
                        .map(
                          (item) =>
                            `${escapeHtml(item.name)} <span>×${item.quantity}</span>`,
                        )
                        .join("<br>")}
                    </div>
                  </td>

                  <td>
                    <strong>${formatDate(order.createdAt)}</strong>
                    <small>
                      ${
                        order.status === "cancelled"
                          ? `Cancelled: ${formatDate(order.cancelledAt)}`
                          : order.status === "confirmed"
                            ? `Confirmed: ${formatDate(order.confirmedAt)}`
                            : "Awaiting confirmation"
                      }
                    </small>
                  </td>

                  <td>${statusPill(order.status)}</td>

                  <td><strong>${peso(order.total)}</strong></td>

                  ${
                    showAction
                      ? `
                        <td class="order-actions">

                          ${
                            order.status === "pending"
                              ? `
                                <button
                                  class="confirm-button"
                                  data-confirm="${order.id}"
                                >
                                  Confirm order <span>✓</span>
                                </button>

                                <button
                                  class="cancel-order-button"
                                  data-admin-cancel="${order.id}"
                                >
                                  Cancel order
                                </button>
                              `
                              : order.status === "confirmed"
                                ? `
                                  <span class="confirmed-note">
                                    Sale recorded ✓
                                  </span>

                                  <button
                                    class="cancel-order-button"
                                    data-admin-cancel="${order.id}"
                                  >
                                    Cancel order
                                  </button>
                                `
                                : `
                                  <span class="cancelled-note">
                                    Cancelled ${formatDate(order.cancelledAt)}
                                  </span>
                                `
                          }

                        </td>
                      `
                      : ""
                  }

                </tr>
              `,
            )
            .join("")}

        </tbody>
      </table>
    </div>`;
}

function emptyOrders(title, description) {
  return `
    <div class="admin-empty">
      <span>☷</span>
      <h3>${title}</h3>
      <p>${description}</p>
    </div>`;
}

// ADMIN CANCEL ORDER
function cancelAdminOrder(orderId) {
  const order = orders.find(
    (item) => item.id === orderId,
  );

  if (!order) {
    showToast("Order not found.");
    return;
  }

  if (order.status === "cancelled") {
    showToast("This order is already cancelled.");
    return;
  }

  const confirmed = confirm(
    `Are you sure you want to cancel order #${order.id
      .slice(-6)
      .toUpperCase()}?`,
  );

  if (!confirmed) return;

  order.status = "cancelled";
  order.cancelledAt = new Date().toISOString();

  saveOrders();
  renderAdmin();
  renderCustomerOrders();

  showToast(
    `Order cancelled at ${formatDate(order.cancelledAt)}. It is no longer included in sales.`,
  );
}

// ADMIN PRODUCTS
function renderAdminProducts() {
  return `
    <div class="admin-page-heading">
      <div>
        <p class="eyebrow">THE COLLECTION</p>
        <h1>Your <span>products.</span></h1>
        <p>Every pair currently available on the TabangKicks storefront.</p>
      </div>

      <button class="store-shortcut" id="admin-shop-shortcut">
        View in shop ↗
      </button>
    </div>

    <section class="admin-panel">

      <div class="panel-heading">
        <div>
          <h2>
            All products
            <span class="heading-count">${products.length}</span>
          </h2>
          <p>Listed on the customer storefront</p>
        </div>
      </div>

      <div class="admin-product-list">

        ${products
          .map(
            (product) => `
              <div class="admin-product-row">

                <img
                  src="${productImage(product.image, 160)}"
                  alt="${escapeHtml(product.name)}"
                >

                <div class="admin-product-name">
                  <strong>${escapeHtml(product.name)}</strong>
                  <small>
                    ${escapeHtml(product.category)} ·
                    ${escapeHtml(product.color)}
                  </small>
                </div>

                <span class="product-stock">
                  <i></i> In stock
                </span>

                <strong>${peso(product.price)}</strong>

              </div>
            `,
          )
          .join("")}

      </div>
    </section>`;
}

// SALES DASHBOARD
function renderSales() {
  const confirmedOrders = [...orders]
    .filter((order) => order.status === "confirmed")
    .sort(
      (a, b) =>
        new Date(b.confirmedAt) - new Date(a.confirmedAt),
    );

  const totalsByProduct = {};

  confirmedOrders.forEach((order) =>
    order.items.forEach((item) => {
      totalsByProduct[item.name] =
        (totalsByProduct[item.name] || 0) + item.quantity;
    }),
  );

  const topProducts = Object.entries(totalsByProduct)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4);

  return `
    <div class="admin-page-heading">
      <div>
        <p class="eyebrow">MONEY IN THE MOVEMENT</p>
        <h1>Sales <span>overview.</span></h1>
        <p>Only confirmed orders count toward your sales total.</p>
      </div>

      <span class="sales-period">ALL TIME</span>
    </div>

    <section class="sales-hero">
      <div>
        <span class="sales-kicker">TOTAL CONFIRMED SALES</span>
        <strong>${peso(getSales())}</strong>
        <p>
          Revenue from ${confirmedOrders.length}
          confirmed ${confirmedOrders.length === 1 ? "order" : "orders"}
        </p>
      </div>

      <div class="sales-graphic">₱</div>
    </section>

    <div class="sales-metrics">

      <article>
        <span>Pending orders</span>
        <strong>
          ${orders.filter((o) => o.status === "pending").length}
        </strong>
      </article>

      <article>
        <span>Cancelled orders</span>
        <strong>
          ${orders.filter((o) => o.status === "cancelled").length}
        </strong>
      </article>

      <article>
        <span>Cancelled value (not counted as sales)</span>
        <strong>
          ${peso(
            orders
              .filter((o) => o.status === "cancelled")
              .reduce((sum, o) => sum + o.total, 0),
          )}
        </strong>
      </article>

    </div>

    <div class="sales-secondary">

      <article class="admin-panel sales-breakdown">

        <div class="panel-heading">
          <div>
            <h2>Sales activity</h2>
            <p>Recent confirmed orders</p>
          </div>
        </div>

        ${
          confirmedOrders.length
            ? `
              <div class="sales-order-list">

                ${confirmedOrders
                  .slice(0, 8)
                  .map(
                    (order) => `
                      <div class="sales-order-row">

                        <div class="sales-order-icon">↗</div>

                        <div>
                          <strong>
                            Order #${escapeHtml(
                              order.id.slice(-6).toUpperCase(),
                            )}
                          </strong>

                          <small>
                            ${escapeHtml(order.customer)} ·
                            ${formatDate(order.confirmedAt)}
                          </small>
                        </div>

                        <strong>+ ${peso(order.total)}</strong>

                      </div>
                    `,
                  )
                  .join("")}

              </div>
            `
            : `
              <div class="sales-empty">
                No confirmed sales yet.
                Confirm an order to see it here.
              </div>
            `
        }

      </article>

      <article class="admin-panel top-pairs">

        <div class="panel-heading">
          <div>
            <h2>Popular pairs</h2>
            <p>Based on confirmed orders</p>
          </div>
        </div>

        ${
          topProducts.length
            ? topProducts
                .map(
                  ([name, quantity], index) => `
                    <div class="top-pair-row">
                      <span class="top-pair-rank">
                        0${index + 1}
                      </span>

                      <span>${escapeHtml(name)}</span>

                      <strong>${quantity} sold</strong>
                    </div>
                  `,
                )
                .join("")
            : `
              <div class="sales-empty">
                Your top pairs will appear when orders are confirmed.
              </div>
            `
        }

      </article>

    </div>`;
}

// PAGE NAVIGATION
function showAdmin(viewName = "overview") {
  activeAdminView = viewName;

  document
    .getElementById("storefront")
    .classList.add("hidden");

  document
    .querySelector(".site-header")
    .classList.add("hidden");

  document
    .querySelector(".site-footer")
    .classList.add("hidden");

  const isAuthenticated =
    sessionStorage.getItem(ADMIN_SESSION_KEY) === "true";

  document
    .getElementById("admin-login")
    .classList.toggle("hidden", isAuthenticated);

  document
    .getElementById("admin-app")
    .classList.toggle("hidden", !isAuthenticated);

  if (!isAuthenticated) {
    document.getElementById("admin-login-form").reset();

    document
      .getElementById("login-error")
      .classList.add("hidden");

    window.scrollTo(0, 0);
    return;
  }

  renderAdmin();
  window.scrollTo(0, 0);
}

function showStorefront(section = "home") {
  document
    .getElementById("admin-app")
    .classList.add("hidden");

  document
    .getElementById("admin-login")
    .classList.add("hidden");

  document
    .getElementById("storefront")
    .classList.remove("hidden");

  document
    .querySelector(".site-header")
    .classList.remove("hidden");

  document
    .querySelector(".site-footer")
    .classList.remove("hidden");

  window.scrollTo(0, 0);

  if (section !== "home") {
    document
      .getElementById(section)
      ?.scrollIntoView({ behavior: "smooth" });
  }
}

// CATEGORY FILTERS
document
  .getElementById("category-filters")
  .addEventListener("click", (event) => {
    const button = event.target.closest("[data-category]");

    if (!button) return;

    activeCategory = button.dataset.category;

    document
      .querySelectorAll(".filter-chip")
      .forEach((chip) => {
        chip.classList.toggle(
          "active",
          chip === button,
        );
      });

    renderProducts();
  });

// PRODUCT SEARCH
document
  .getElementById("product-search")
  .addEventListener("input", renderProducts);

// ADD TO CART
document
  .getElementById("product-grid")
  .addEventListener("click", (event) => {
    const button = event.target.closest("[data-add]");

    if (button) {
      addToCart(button.dataset.add);
    }
  });

// OPEN CART
document
  .getElementById("cart-open")
  .addEventListener("click", openCart);

// CLOSE CART
document
  .getElementById("cart-overlay")
  .addEventListener("click", (event) => {
    if (
      event.target === event.currentTarget ||
      event.target.closest("[data-close-cart]")
    ) {
      closeCart();
    }
  });

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeCart();
  }
});

// CART QUANTITY AND REMOVE
document
  .getElementById("cart-items")
  .addEventListener("click", (event) => {
    const quantityButton =
      event.target.closest("[data-quantity]");

    const removeButton =
      event.target.closest("[data-remove]");

    if (quantityButton) {
      const item = cart.find(
        (entry) =>
          entry.id === quantityButton.dataset.quantity,
      );

      if (item) {
        item.quantity += Number(
          quantityButton.dataset.change,
        );
      }

      cart = cart.filter(
        (entry) => entry.quantity > 0,
      );

      saveCart();
      renderCart();
    }

    if (removeButton) {
      cart = cart.filter(
        (entry) =>
          entry.id !== removeButton.dataset.remove,
      );

      saveCart();
      renderCart();
    }
  });

// CHECKOUT AND PLACE ORDER
document
  .getElementById("checkout-form")
  .addEventListener("submit", (event) => {
    event.preventDefault();

    if (!cart.length) {
      showToast(
        "Add a pair to your bag before placing an order.",
      );
      return;
    }

    const formData = new FormData(event.currentTarget);

    const checkoutEmail = String(
      formData.get("email"),
    )
      .trim()
      .toLowerCase();

    if (!checkoutEmail) {
      showToast("Please enter your email address.");
      return;
    }

    const customerName =
      String(formData.get("name")).trim() ||
      checkoutEmail;

    saveCustomerSession({
      email: checkoutEmail,
      name: customerName,
    });

    const order = {
      id: `TK${Date.now().toString(36).toUpperCase()}`,

      customer: String(
        formData.get("name"),
      ).trim(),

      phone: String(
        formData.get("phone"),
      ).trim(),

      email: checkoutEmail,

      items: cart.map(
        ({ id, name, price, quantity }) => ({
          id,
          name,
          price,
          quantity,
        }),
      ),

      total: cart.reduce(
        (sum, item) =>
          sum + item.price * item.quantity,
        0,
      ),

      status: "pending",

      createdAt: new Date().toISOString(),
    };

    orders.push(order);

    saveOrders();

    cart = [];

    saveCart();

    renderCart();

    event.currentTarget.reset();

    closeCart();

    renderAdmin();

    showToast(
      `Order placed! Your order number is ${order.id
        .slice(-6)
        .toUpperCase()}.`,
    );
  });

// ADMIN OPEN
document
  .getElementById("admin-open")
  .addEventListener("click", () => showAdmin());

// ADMIN LOGIN
document
  .getElementById("admin-login-form")
  .addEventListener("submit", (event) => {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);

    const username = String(
      formData.get("username"),
    ).trim();

    const password = String(
      formData.get("password"),
    );

    if (
      username !== ADMIN_USERNAME ||
      password !== ADMIN_PASSWORD
    ) {
      document
        .getElementById("login-error")
        .classList.remove("hidden");

      return;
    }

    sessionStorage.setItem(
      ADMIN_SESSION_KEY,
      "true",
    );

    document
      .getElementById("login-error")
      .classList.add("hidden");

    showAdmin(activeAdminView);
  });

// BACK TO STORE
document
  .getElementById("login-back")
  .addEventListener("click", () => showStorefront());

document
  .getElementById("login-store-link")
  .addEventListener("click", (event) => {
    event.preventDefault();
    showStorefront();
  });

// ADMIN LOGOUT
document
  .getElementById("admin-logout")
  .addEventListener("click", () => {
    sessionStorage.removeItem(ADMIN_SESSION_KEY);

    showStorefront();

    showToast("You have been logged out.");
  });

// ADMIN BRAND
document
  .getElementById("admin-brand")
  .addEventListener("click", (event) => {
    event.preventDefault();
    showStorefront();
  });

// VIEW STORE
document
  .getElementById("view-store")
  .addEventListener("click", () => showStorefront());

// PROFILE SHORTCUT
document
  .getElementById("profile-shortcut")
  .addEventListener("click", () => showStorefront("profile"));

// ADMIN NAVIGATION
document
  .querySelector(".admin-nav")
  .addEventListener("click", (event) => {
    const button = event.target.closest("[data-view]");

    if (!button) return;

    activeAdminView = button.dataset.view;

    renderAdmin();
  });

// ADMIN CONFIRM AND CANCEL ORDER
document
  .getElementById("admin-view")
  .addEventListener("click", (event) => {
    const viewButton =
      event.target.closest("[data-admin-view]");

    const confirmButton =
      event.target.closest("[data-confirm]");

    const adminCancelButton =
      event.target.closest("[data-admin-cancel]");

    const shopButton =
      event.target.closest("#admin-shop-shortcut");

    if (viewButton) {
      activeAdminView = viewButton.dataset.adminView;
      renderAdmin();
    }

    // CONFIRM ORDER
    if (confirmButton) {
      const order = orders.find(
        (entry) =>
          entry.id === confirmButton.dataset.confirm,
      );

      if (order && order.status === "pending") {
        order.status = "confirmed";

        order.confirmedAt =
          new Date().toISOString();

        saveOrders();

        renderAdmin();

        showToast(
          `Order confirmed. ${peso(order.total)} added to sales.`,
        );
      }
    }

    // CANCEL PENDING OR CONFIRMED ORDER
    if (adminCancelButton) {
      cancelAdminOrder(
        adminCancelButton.dataset.adminCancel,
      );
    }

    if (shopButton) {
      showStorefront("shop");
    }
  });

// ADMIN ORDER SEARCH
document
  .getElementById("admin-view")
  .addEventListener("input", (event) => {
    if (event.target.id !== "order-search") return;

    const position = event.target.selectionStart;

    orderSearch = event.target.value
      .trim()
      .toLowerCase();

    renderAdmin();

    const input =
      document.getElementById("order-search");

    input.focus();

    input.setSelectionRange(position, position);
  });

// ADMIN ORDER FILTERS
document
  .getElementById("admin-view")
  .addEventListener("click", (event) => {
    const filter =
      event.target.closest("[data-order-filter]");

    if (!filter) return;

    orderStatusFilter = filter.dataset.orderFilter;

    renderAdmin();
  });

// CUSTOMER SESSION
function saveCustomerSession(customer) {
  signedInCustomer = customer;

  localStorage.setItem(
    CUSTOMER_SESSION_KEY,
    JSON.stringify(customer),
  );

  document.getElementById("profile-email").value =
    customer.email || "";

  document.getElementById("customer-email").value =
    customer.email || "";

  document.getElementById("account-status").textContent =
    `Signed in as ${customer.name || customer.email} (${customer.email})`;

  document
    .getElementById("customer-signout")
    .classList.remove("hidden");

  renderCustomerOrders();
}

// CUSTOMER ORDER HISTORY
function renderCustomerOrders() {
  const container =
    document.getElementById("profile-orders");

  if (!signedInCustomer?.email) {
    container.innerHTML = `
      <p class="profile-empty">
        Enter your email address to find and manage your orders.
      </p>`;
    return;
  }

  const matches = [...orders]
    .filter(
      (order) =>
        (order.email || "").toLowerCase() ===
        signedInCustomer.email.toLowerCase(),
    )
    .sort(
      (a, b) =>
        new Date(b.createdAt) - new Date(a.createdAt),
    );

  container.innerHTML = matches.length
    ? `
      <h3>Your orders</h3>

      ${matches
        .map(
          (order) => `
            <article class="profile-order-card">

              <div>
                <span>
                  ORDER #${escapeHtml(
                    order.id.slice(-6).toUpperCase(),
                  )}
                </span>

                <strong>
                  ${order.items
                    .map(
                      (item) =>
                        `${escapeHtml(item.name)} ×${item.quantity}`,
                    )
                    .join(", ")}
                </strong>

                <small>
                  Placed: ${formatDate(order.createdAt)}
                </small>

                ${
                  order.confirmedAt
                    ? `
                      <small>
                        Confirmed: ${formatDate(order.confirmedAt)}
                      </small>
                    `
                    : ""
                }

                ${
                  order.cancelledAt
                    ? `
                      <small class="cancelled-time">
                        Cancelled: ${formatDate(order.cancelledAt)}
                      </small>
                    `
                    : ""
                }

              </div>

              <div class="profile-order-actions">

                ${statusPill(order.status)}

                <strong>${peso(order.total)}</strong>

                ${
                  order.status === "pending" ||
                  order.status === "confirmed"
                    ? `
                      <button
                        class="cancel-order-button"
                        data-cancel-order="${order.id}"
                      >
                        Cancel order
                      </button>
                    `
                    : ""
                }

              </div>

            </article>
          `,
        )
        .join("")}
    `
    : `
      <p class="profile-empty">
        No orders were found for
        ${escapeHtml(signedInCustomer.email)}.
      </p>
    `;
}

// OPTIONAL GOOGLE BUTTON IS HIDDEN
// Customers can use any email address in this demo.
function initializeGoogleSignIn() {
  const googleButton =
    document.getElementById("google-signin-button");

  if (googleButton) {
    googleButton.classList.add("hidden");
  }

  const status =
    document.getElementById("account-status");

  if (status) {
    status.textContent =
      "Enter any email address below or at checkout to find and manage orders.";
  }
}

// CUSTOMER EMAIL LOOKUP
document
  .getElementById("profile-form")
  .addEventListener("submit", (event) => {
    event.preventDefault();

    const email = document
      .getElementById("profile-email")
      .value.trim()
      .toLowerCase();

    if (!email) {
      showToast("Please enter your email address.");
      return;
    }

    saveCustomerSession({
      email,
      name: email,
    });

    renderCustomerOrders();

    showToast("Orders loaded for " + email + ".");
  });

// CUSTOMER LOGOUT
document
  .getElementById("customer-signout")
  .addEventListener("click", () => {
    signedInCustomer = null;

    localStorage.removeItem(CUSTOMER_SESSION_KEY);

    document.getElementById("profile-orders").innerHTML = "";

    document.getElementById("profile-email").value = "";

    document.getElementById("account-status").textContent =
      "You are signed out.";

    document
      .getElementById("customer-signout")
      .classList.add("hidden");

    showToast("Signed out.");
  });

// CUSTOMER CANCEL ORDER
// Allows cancellation of pending and confirmed orders.
document
  .getElementById("profile-orders")
  .addEventListener("click", (event) => {
    const button =
      event.target.closest("[data-cancel-order]");

    if (!button || !signedInCustomer?.email) return;

    const order = orders.find(
      (entry) =>
        entry.id === button.dataset.cancelOrder,
    );

    if (
      !order ||
      !["pending", "confirmed"].includes(order.status) ||
      (order.email || "").toLowerCase() !==
        signedInCustomer.email.toLowerCase()
    ) {
      return;
    }

    const confirmed = confirm(
      "Cancel this order? If it was confirmed, it will be removed from confirmed sales.",
    );

    if (!confirmed) return;

    order.status = "cancelled";

    order.cancelledAt = new Date().toISOString();

    saveOrders();

    renderCustomerOrders();

    renderAdmin();

    showToast(
      `Order cancelled at ${formatDate(order.cancelledAt)}.`,
    );
  });

// MOBILE MENU
document
  .getElementById("menu-toggle")
  .addEventListener("click", () => {
    const expanded =
      document
        .getElementById("menu-toggle")
        .getAttribute("aria-expanded") === "true";

    document
      .getElementById("menu-toggle")
      .setAttribute(
        "aria-expanded",
        String(!expanded),
      );

    document
      .getElementById("main-nav")
      .classList.toggle("open", !expanded);
  });

document.querySelectorAll(".main-nav a").forEach((link) =>
  link.addEventListener("click", () => {
    document
      .getElementById("main-nav")
      .classList.remove("open");

    document
      .getElementById("menu-toggle")
      .setAttribute("aria-expanded", "false");
  }),
);

// INITIALIZE WEBSITE
renderProducts();
renderCart();
renderAdmin();

if (signedInCustomer?.email) {
  saveCustomerSession(signedInCustomer);
}

initializeGoogleSignIn();

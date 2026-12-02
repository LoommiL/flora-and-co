const products = [
  {
    id: 1,
    name: "Нежность утра",
    category: "peonies",
    categoryLabel: "Пионы",
    price: 4900,
    desc: "9 пионовидных роз и пионов Сара Бернар в матовой дизайнерской плёнке.",
    bg: "#fdecef",
    petal: "#f28482",
    center: "#ffd166"
  },
  {
    id: 2,
    name: "Бархатный вечер",
    category: "roses",
    categoryLabel: "Розы",
    price: 5500,
    desc: "15 эквадорских красных роз премиум-сорта с ароматным эвкалиптом.",
    bg: "#fbe4e8",
    petal: "#c9184a",
    center: "#ffccd5"
  },
  {
    id: 3,
    name: "Солнечный прованс",
    category: "author",
    categoryLabel: "Авторские",
    price: 4200,
    desc: "Ромашки, кустовые розы, маттиола и лаванда — лёгкий летний букет.",
    bg: "#fff6db",
    petal: "#f6bd60",
    center: "#84a59d"
  },
  {
    id: 4,
    name: "Шляпная коробка «Эстетика»",
    category: "boxes",
    categoryLabel: "В коробках",
    price: 6200,
    desc: "Гортензия, диантусы и пионовидные розы во флористической губке.",
    bg: "#eef6f0",
    petal: "#e5989b",
    center: "#ffb4a2"
  },
  {
    id: 5,
    name: "Белое облако",
    category: "roses",
    categoryLabel: "Розы",
    price: 4700,
    desc: "19 белых кустовых роз с воздушной гипсофилой и атласной лентой.",
    bg: "#f4f6f8",
    petal: "#d8e2dc",
    center: "#fec89a"
  },
  {
    id: 6,
    name: "Пионовый рай",
    category: "peonies",
    categoryLabel: "Пионы",
    price: 6900,
    desc: "11 пышных розовых пионов с нежным сладким ароматом.",
    bg: "#fce8f0",
    petal: "#ff758f",
    center: "#ffe5ec"
  }
];

let cart = JSON.parse(localStorage.getItem("flora_cart") || "[]");
let activeCategory = "all";

const productsGrid = document.getElementById("productsGrid");
const categoryFilters = document.getElementById("categoryFilters");
const cartCountEl = document.getElementById("cartCount");
const cartModal = document.getElementById("cartModal");
const cartItemsContainer = document.getElementById("cartItemsContainer");
const cartFooter = document.getElementById("cartFooter");
const cartTotalPriceEl = document.getElementById("cartTotalPrice");
const toastEl = document.getElementById("toast");

function formatPrice(value) {
  return value.toLocaleString("ru-RU") + " ₽";
}

function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.add("show");
  setTimeout(() => {
    toastEl.classList.remove("show");
  }, 2600);
}

function getFlowerSvg(petal, center) {
  return `
    <svg viewBox="0 0 140 140" xmlns="http://www.w3.org/2000/svg">
      <line x1="70" y1="128" x2="70" y2="62" stroke="#4a7c59" stroke-width="5" stroke-linecap="round"/>
      <ellipse cx="52" cy="100" rx="16" ry="7" transform="rotate(-25 52 100)" fill="#5c946e"/>
      <ellipse cx="88" cy="94" rx="16" ry="7" transform="rotate(25 88 94)" fill="#5c946e"/>
      <circle cx="70" cy="40" r="18" fill="${petal}"/>
      <circle cx="90" cy="54" r="18" fill="${petal}"/>
      <circle cx="82" cy="76" r="18" fill="${petal}"/>
      <circle cx="58" cy="76" r="18" fill="${petal}"/>
      <circle cx="50" cy="54" r="18" fill="${petal}"/>
      <circle cx="70" cy="58" r="15" fill="${center}"/>
    </svg>
  `;
}

function renderProducts() {
  const filtered = activeCategory === "all"
    ? products
    : products.filter((p) => p.category === activeCategory);

  productsGrid.innerHTML = filtered.map((product) => `
    <article class="product-card">
      <div class="product-thumb" style="background-color: ${product.bg};">
        ${getFlowerSvg(product.petal, product.center)}
      </div>
      <div class="product-body">
        <span class="product-category">${product.categoryLabel}</span>
        <h3 class="product-title">${product.name}</h3>
        <p class="product-desc">${product.desc}</p>
        <div class="product-footer">
          <span class="product-price">${formatPrice(product.price)}</span>
          <button class="add-btn" onclick="addToCart(${product.id})">В корзину</button>
        </div>
      </div>
    </article>
  `).join("");
}

function saveCart() {
  localStorage.setItem("flora_cart", JSON.stringify(cart));
  updateCartUI();
}

function addToCart(productId) {
  const existing = cart.find((item) => item.id === productId);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ id: productId, qty: 1 });
  }
  saveCart();
  const product = products.find((p) => p.id === productId);
  showToast(`Букет «${product.name}» добавлен в корзину`);
}

function changeQty(productId, delta) {
  const item = cart.find((i) => i.id === productId);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    cart = cart.filter((i) => i.id !== productId);
  }
  saveCart();
}

function updateCartUI() {
  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
  cartCountEl.textContent = totalItems;

  if (cart.length === 0) {
    cartItemsContainer.innerHTML = `<p class="empty-cart">Корзина пока пуста</p>`;
    cartFooter.style.display = "none";
    return;
  }

  let totalSum = 0;
  cartItemsContainer.innerHTML = cart.map((item) => {
    const product = products.find((p) => p.id === item.id);
    if (!product) return "";
    const itemTotal = product.price * item.qty;
    totalSum += itemTotal;
    return `
      <div class="cart-item">
        <div class="cart-item-info">
          <h4>${product.name}</h4>
          <span>${formatPrice(product.price)} &times; ${item.qty} = ${formatPrice(itemTotal)}</span>
        </div>
        <div class="qty-controls">
          <button class="qty-btn" onclick="changeQty(${product.id}, -1)">&minus;</button>
          <span>${item.qty}</span>
          <button class="qty-btn" onclick="changeQty(${product.id}, 1)">+</button>
        </div>
      </div>
    `;
  }).join("");

  cartTotalPriceEl.textContent = formatPrice(totalSum);
  cartFooter.style.display = "block";
}

categoryFilters.addEventListener("click", (e) => {
  if (!e.target.classList.contains("filter-btn")) return;
  document.querySelectorAll(".filter-btn").forEach((btn) => btn.classList.remove("active"));
  e.target.classList.add("active");
  activeCategory = e.target.dataset.category;
  renderProducts();
});

document.getElementById("openCartBtn").addEventListener("click", () => {
  cartModal.classList.add("open");
  cartModal.setAttribute("aria-hidden", "false");
});

document.getElementById("closeCartBtn").addEventListener("click", () => {
  cartModal.classList.remove("open");
  cartModal.setAttribute("aria-hidden", "true");
});

cartModal.addEventListener("click", (e) => {
  if (e.target === cartModal) {
    cartModal.classList.remove("open");
    cartModal.setAttribute("aria-hidden", "true");
  }
});

document.getElementById("checkoutForm").addEventListener("submit", (e) => {
  e.preventDefault();
  cart = [];
  saveCart();
  e.target.reset();
  cartModal.classList.remove("open");
  showToast("Заказ успешно оформлен! Скоро свяжемся с вами.");
});

document.getElementById("customOrderForm").addEventListener("submit", (e) => {
  e.preventDefault();
  e.target.reset();
  showToast("Заявка принята! Флорист позвонит вам в течение 10 минут.");
});

renderProducts();
updateCartUI();

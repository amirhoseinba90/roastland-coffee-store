document.addEventListener("DOMContentLoaded", () => {
  // State
  let activeCategory = "all";
  let searchQuery = "";
  let cart = JSON.parse(localStorage.getItem("roastland_cart")) || [];

  // DOM Elements
  const productsGrid = document.getElementById("productsGrid");
  const emptyState = document.getElementById("emptyState");
  const searchInput = document.getElementById("searchInput");
  const filterBtns = document.querySelectorAll(".filter-btn");
  const resetFiltersBtn = document.getElementById("resetFiltersBtn");

  // Cart DOM
  const cartDrawer = document.getElementById("cartDrawer");
  const cartBackdrop = document.getElementById("cartBackdrop");
  const openCartBtn = document.getElementById("openCartBtn");
  const closeCartBtn = document.getElementById("closeCartBtn");
  const cartItemsContainer = document.getElementById("cartItemsContainer");
  const cartCount = document.getElementById("cartCount");
  const cartTotal = document.getElementById("cartTotal");
  const checkoutBtn = document.getElementById("checkoutBtn");

  // Theme & Mobile Menu DOM
  const themeToggle = document.getElementById("themeToggle");
  const themeIcon = document.getElementById("themeIcon");
  const mobileMenuBtn = document.getElementById("mobileMenuBtn");
  const navMenu = document.getElementById("navMenu");
  const toastEl = document.getElementById("toast");

  // Brew Calculator DOM
  const brewMethod = document.getElementById("brewMethod");
  const cupCount = document.getElementById("cupCount");
  const cupCountLabel = document.getElementById("cupCountLabel");
  const coffeeGrams = document.getElementById("coffeeGrams");
  const waterMl = document.getElementById("waterMl");
  const brewTip = document.getElementById("brewTip");

  // Helpers
  const formatPrice = (num) => num.toLocaleString("fa-IR");

  let toastTimer;
  function showToast(message) {
    toastEl.textContent = message;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("show");
    }, 2600);
  }

  // Theme Handling
  const savedTheme = localStorage.getItem("roastland_theme") || "light";
  document.documentElement.setAttribute("data-theme", savedTheme);
  themeIcon.textContent = savedTheme === "dark" ? "☀️" : "🌙";

  themeToggle.addEventListener("click", () => {
    const current = document.documentElement.getAttribute("data-theme");
    const next = current === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem("roastland_theme", next);
    themeIcon.textContent = next === "dark" ? "☀️" : "🌙";
  });

  // Mobile Menu
  mobileMenuBtn.addEventListener("click", () => {
    const isOpen = navMenu.classList.toggle("open");
    mobileMenuBtn.setAttribute("aria-expanded", String(isOpen));
  });

  navMenu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navMenu.classList.remove("open");
      mobileMenuBtn.setAttribute("aria-expanded", "false");
    });
  });

  // Render Products
  function renderProducts() {
    const filtered = PRODUCTS.filter((product) => {
      const matchesCat = activeCategory === "all" || product.category === activeCategory;
      const matchesSearch =
        product.title.toLowerCase().includes(searchQuery.trim().toLowerCase()) ||
        product.description.toLowerCase().includes(searchQuery.trim().toLowerCase());
      return matchesCat && matchesSearch;
    });

    if (filtered.length === 0) {
      productsGrid.innerHTML = "";
      emptyState.classList.remove("hidden");
      return;
    }

    emptyState.classList.add("hidden");
    productsGrid.innerHTML = filtered
      .map(
        (item) => `
        <article class="product-card">
          <div class="product-media">
            <img src="${item.image}" alt="${item.title}" loading="lazy" />
            <span class="product-tag">${item.categoryLabel}</span>
          </div>
          <div class="product-body">
            <div class="product-meta">
              <span>${item.roast} • ${item.weight}</span>
              <span>⭐ ${item.rating}</span>
            </div>
            <h3 class="product-title">${item.title}</h3>
            <p class="product-desc">${item.description}</p>
            <div class="product-footer">
              <div class="product-price">
                ${formatPrice(item.price)} <small>تومان</small>
              </div>
              <button class="add-to-cart-btn" type="button" data-add-id="${item.id}">
                + افزودن به سبد
              </button>
            </div>
          </div>
        </article>
      `
      )
      .join("");
  }

  // Category & Search Events
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeCategory = btn.dataset.category;
      renderProducts();
    });
  });

  searchInput.addEventListener("input", (e) => {
    searchQuery = e.target.value;
    renderProducts();
  });

  resetFiltersBtn.addEventListener("click", () => {
    activeCategory = "all";
    searchQuery = "";
    searchInput.value = "";
    filterBtns.forEach((b) => b.classList.toggle("active", b.dataset.category === "all"));
    renderProducts();
  });

  // Cart Functions
  function saveCart() {
    localStorage.setItem("roastland_cart", JSON.stringify(cart));
  }

  function updateCartUI() {
    const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
    const totalAmount = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

    cartCount.textContent = totalItems.toLocaleString("fa-IR");
    cartTotal.textContent = `${formatPrice(totalAmount)} تومان`;

    if (cart.length === 0) {
      cartItemsContainer.innerHTML = `<p class="cart-empty-msg">سبد خرید شما در حال حاضر خالی است.</p>`;
      return;
    }

    cartItemsContainer.innerHTML = cart
      .map(
        (item) => `
        <div class="cart-item">
          <img src="${item.image}" alt="${item.title}" />
          <div class="cart-item-info">
            <div class="cart-item-title">${item.title}</div>
            <div class="cart-item-price">${formatPrice(item.price * item.qty)} تومان</div>
          </div>
          <div class="qty-controls">
            <button class="qty-btn" type="button" data-action="dec" data-id="${item.id}" aria-label="کاهش تعداد">−</button>
            <span>${item.qty.toLocaleString("fa-IR")}</span>
            <button class="qty-btn" type="button" data-action="inc" data-id="${item.id}" aria-label="افزایش تعداد">+</button>
          </div>
        </div>
      `
      )
      .join("");
  }

  function addToCart(productId) {
    const product = PRODUCTS.find((p) => p.id === productId);
    if (!product) return;

    const existing = cart.find((item) => item.id === productId);
    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({ ...product, qty: 1 });
    }

    saveCart();
    updateCartUI();
    showToast(`«${product.title}» به سبد خرید اضافه شد.`);
  }

  productsGrid.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-add-id]");
    if (!btn) return;
    addToCart(Number(btn.dataset.addId));
  });

  cartItemsContainer.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-action]");
    if (!btn) return;
    const id = Number(btn.dataset.id);
    const action = btn.dataset.action;
    const index = cart.findIndex((item) => item.id === id);
    if (index === -1) return;

    if (action === "inc") {
      cart[index].qty += 1;
    } else if (action === "dec") {
      cart[index].qty -= 1;
      if (cart[index].qty <= 0) {
        cart.splice(index, 1);
      }
    }

    saveCart();
    updateCartUI();
  });

  function openCart() {
    cartDrawer.classList.add("open");
    cartBackdrop.classList.add("open");
  }

  function closeCart() {
    cartDrawer.classList.remove("open");
    cartBackdrop.classList.remove("open");
  }

  openCartBtn.addEventListener("click", openCart);
  closeCartBtn.addEventListener("click", closeCart);
  cartBackdrop.addEventListener("click", closeCart);

  checkoutBtn.addEventListener("click", () => {
    if (cart.length === 0) {
      showToast("ابتدا محصولی به سبد خرید اضافه کنید.");
      return;
    }
    cart = [];
    saveCart();
    updateCartUI();
    closeCart();
    showToast("سفارش نمایشی شما با موفقیت ثبت شد!");
  });

  // Brew Calculator Logic
  const BREW_SPECS = {
    v60: {
      coffeePerCup: 12,
      ratio: 15,
      tip: "درجه آسیاب متوسط (مشابه نمک دریا) و دمای آب ۹۲ تا ۹۴ درجه سانتی‌گراد پیشنهاد می‌شود."
    },
    french: {
      coffeePerCup: 15,
      ratio: 12,
      tip: "درجه آسیاب درشت و زمان دم‌آوری ۴ دقیقه قبل از فشردن پیستون پیشنهاد می‌شود."
    },
    mokapot: {
      coffeePerCup: 10,
      ratio: 9,
      tip: "درجه آسیاب متوسط رو به ریز و استفاده از آب گرم در مخزن زیرین طعم بهتری می‌دهد."
    },
    espresso: {
      coffeePerCup: 18,
      ratio: 2,
      tip: "درجه آسیاب ریز (اسپرسویی) و زمان عصاره‌گیری ۲۵ تا ۳۰ ثانیه استاندارد است."
    }
  };

  function updateBrewCalculator() {
    const method = brewMethod.value;
    const cups = Number(cupCount.value);
    const spec = BREW_SPECS[method];

    const grams = spec.coffeePerCup * cups;
    const water = grams * spec.ratio;

    cupCountLabel.textContent = `${cups.toLocaleString("fa-IR")} فنجان`;
    coffeeGrams.textContent = `${grams.toLocaleString("fa-IR")} گرم`;
    waterMl.textContent = `${water.toLocaleString("fa-IR")} میلی‌لیتر`;
    brewTip.textContent = spec.tip;
  }

  brewMethod.addEventListener("change", updateBrewCalculator);
  cupCount.addEventListener("input", updateBrewCalculator);

  // Scroll Reveal Observer
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));

  // Initial Render
  renderProducts();
  updateCartUI();
  updateBrewCalculator();
});

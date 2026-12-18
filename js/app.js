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

  // Scroll Progress & Header
  const scrollProgress = document.getElementById("scrollProgress");
  const header = document.getElementById("header");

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
        (item, index) => `
        <article class="product-card" style="animation-delay: ${index * 60}ms">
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

  function bumpBadge() {
    cartCount.classList.remove("bump");
    void cartCount.offsetWidth;
    cartCount.classList.add("bump");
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
    bumpBadge();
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
    bumpBadge();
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

  function popValue(el) {
    el.classList.remove("pop");
    void el.offsetWidth;
    el.classList.add("pop");
  }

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
    popValue(coffeeGrams);
    popValue(waterMl);
  }

  brewMethod.addEventListener("change", updateBrewCalculator);
  cupCount.addEventListener("input", updateBrewCalculator);

  // Scroll Progress & Header Shadow
  function onScroll() {
    const doc = document.documentElement;
    const scrollable = doc.scrollHeight - doc.clientHeight;
    const pct = scrollable > 0 ? (doc.scrollTop / scrollable) * 100 : 0;
    if (scrollProgress) scrollProgress.style.width = pct + "%";
    if (header) header.classList.toggle("scrolled", doc.scrollTop > 12);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Hero 3D Tilt
  const tiltCard = document.querySelector("[data-tilt]");
  if (tiltCard && window.matchMedia("(hover: hover)").matches) {
    const maxTilt = 8;
    tiltCard.addEventListener("mousemove", (e) => {
      const rect = tiltCard.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      tiltCard.style.transform = `rotateY(${x * maxTilt}deg) rotateX(${-y * maxTilt}deg) translateY(-4px)`;
    });
    tiltCard.addEventListener("mouseleave", () => {
      tiltCard.style.transform = "";
    });
  }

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

// =========================================================
// v3.0 Motion & UX Layer
// =========================================================
document.addEventListener("DOMContentLoaded", () => {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canHover = window.matchMedia("(hover: hover)").matches;

  // Ripple effect on interactive controls
  document.addEventListener("pointerdown", (e) => {
    if (reduce) return;
    const target = e.target.closest(".btn, .add-to-cart-btn, .filter-btn, .icon-btn, .cart-trigger, .qty-btn");
    if (!target) return;
    const rect = target.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height) * 1.2;
    const span = document.createElement("span");
    span.className = "ripple";
    span.style.width = size + "px";
    span.style.height = size + "px";
    span.style.left = (e.clientX - rect.left - size / 2) + "px";
    span.style.top = (e.clientY - rect.top - size / 2) + "px";
    target.appendChild(span);
    span.addEventListener("animationend", () => span.remove());
  });

  // Cursor spotlight on cards
  if (canHover && !reduce) {
    document.addEventListener("pointermove", (e) => {
      const card = e.target.closest(".product-card, .feature-card");
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", ((e.clientX - r.left) / r.width) * 100 + "%");
      card.style.setProperty("--my", ((e.clientY - r.top) / r.height) * 100 + "%");
    }, { passive: true });
  }

  // Magnetic hero buttons
  if (canHover && !reduce) {
    document.querySelectorAll(".btn-primary, .btn-outline").forEach((btn) => {
      btn.addEventListener("pointermove", (e) => {
        const r = btn.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        btn.style.transform = `translate(${x * 8}px, ${y * 6}px)`;
      });
      btn.addEventListener("pointerleave", () => {
        btn.style.transform = "";
      });
    });
  }

  // Hero beans parallax
  const hero = document.getElementById("hero");
  if (hero && canHover && !reduce) {
    const beans = hero.querySelectorAll(".float-bean");
    hero.addEventListener("pointermove", (e) => {
      const r = hero.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      beans.forEach((b, i) => {
        const d = (i + 1) * 7;
        b.style.translate = `${-x * d}px ${-y * d}px`;
      });
    }, { passive: true });
    hero.addEventListener("pointerleave", () => {
      beans.forEach((b) => { b.style.translate = ""; });
    });
  }

  // Scroll spy for nav links
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));
  const spySections = navLinks
    .map((l) => document.querySelector(l.getAttribute("href")))
    .filter(Boolean);
  if (spySections.length) {
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          navLinks.forEach((l) =>
            l.classList.toggle("active", l.getAttribute("href") === "#" + entry.target.id)
          );
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    spySections.forEach((s) => spy.observe(s));
  }

  // Back to top button
  const toTop = document.createElement("button");
  toTop.className = "to-top";
  toTop.type = "button";
  toTop.setAttribute("aria-label", "بازگشت به بالای صفحه");
  toTop.textContent = "↑";
  document.body.appendChild(toTop);
  toTop.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  });
  window.addEventListener("scroll", () => {
    toTop.classList.toggle("show", window.scrollY > 520);
  }, { passive: true });

  // Image fade-in
  document.body.classList.add("img-ready");
  const markLoaded = (img) => {
    if (img.complete && img.naturalWidth > 0) {
      img.classList.add("loaded");
    } else {
      img.addEventListener("load", () => img.classList.add("loaded"), { once: true });
    }
  };
  const grid = document.getElementById("productsGrid");
  if (grid) {
    grid.querySelectorAll("img").forEach(markLoaded);
    const mo = new MutationObserver(() => {
      grid.querySelectorAll("img:not(.loaded)").forEach(markLoaded);
    });
    mo.observe(grid, { childList: true });
  }
  document.querySelectorAll(".hero-image-card img").forEach(markLoaded);

  // Cart drawer: lock body scroll + close on Escape
  const drawer = document.getElementById("cartDrawer");
  if (drawer) {
    const syncScrollLock = () => {
      document.body.style.overflow = drawer.classList.contains("open") ? "hidden" : "";
    };
    new MutationObserver(syncScrollLock).observe(drawer, {
      attributes: true,
      attributeFilter: ["class"]
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && drawer.classList.contains("open")) {
        const closeBtn = document.getElementById("closeCartBtn");
        if (closeBtn) closeBtn.click();
      }
    });
  }
});

// =========================================================
// v4.0 UI/UX Polish Layer
// =========================================================
document.addEventListener("DOMContentLoaded", () => {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canHover = window.matchMedia("(hover: hover)").matches;

  // 1. 3D tilt on product cards
  if (canHover && !reduce) {
    document.addEventListener("pointermove", (e) => {
      const card = e.target.closest(".product-card");
      if (!card) return;
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      card.style.setProperty("--ry", (x * 7).toFixed(2) + "deg");
      card.style.setProperty("--rx", (-y * 7).toFixed(2) + "deg");
    }, { passive: true });

    document.addEventListener("pointerout", (e) => {
      const card = e.target.closest(".product-card");
      if (!card) return;
      if (e.relatedTarget && card.contains(e.relatedTarget)) return;
      card.style.setProperty("--rx", "0deg");
      card.style.setProperty("--ry", "0deg");
    });
  }

  // 2. Add-to-cart success state
  document.addEventListener("click", (e) => {
    const btn = e.target.closest(".add-to-cart-btn");
    if (!btn) return;
    const original = btn.dataset.label || btn.textContent.trim();
    btn.dataset.label = original;
    btn.classList.add("added");
    btn.textContent = "✓ اضافه شد";
    clearTimeout(btn._addedTimer);
    btn._addedTimer = setTimeout(() => {
      btn.classList.remove("added");
      btn.textContent = original;
    }, 1300);
  });

  // 3. Search clear button
  const searchBox = document.querySelector(".search-box");
  const searchInput = document.getElementById("searchInput");
  if (searchBox && searchInput) {
    const clear = document.createElement("button");
    clear.type = "button";
    clear.className = "search-clear";
    clear.setAttribute("aria-label", "پاک کردن جستجو");
    clear.textContent = "✕";
    searchBox.appendChild(clear);

    const syncClear = () => clear.classList.toggle("show", searchInput.value.length > 0);
    searchInput.addEventListener("input", syncClear);
    clear.addEventListener("click", () => {
      searchInput.value = "";
      searchInput.dispatchEvent(new Event("input", { bubbles: true }));
      searchInput.focus();
    });
    syncClear();

    // 4. Keyboard shortcut: "/" focuses search
    document.addEventListener("keydown", (e) => {
      if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey) return;
      const tag = (document.activeElement && document.activeElement.tagName) || "";
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      e.preventDefault();
      searchInput.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
      searchInput.focus({ preventScroll: true });
    });
  }

  // 5. Range slider filled track
  const range = document.getElementById("cupCount");
  if (range) {
    const syncFill = () => {
      const min = Number(range.min || 1);
      const max = Number(range.max || 6);
      const val = Number(range.value);
      const pct = max > min ? ((val - min) / (max - min)) * 100 : 50;
      range.style.setProperty("--fill", pct + "%");
    };
    range.addEventListener("input", syncFill);
    syncFill();
  }

  // 6. Stagger reveal for feature cards
  document.querySelectorAll(".features-grid").forEach((grid) => {
    Array.from(grid.children).forEach((child, i) => {
      if (child.classList.contains("reveal")) {
        child.style.transitionDelay = i * 70 + "ms";
      }
    });
  });
});

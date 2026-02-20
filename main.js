// Porazitelny demo storefront
// Vanilla JS only, shared logic for all pages

(function () {
  const CART_KEY = "noir_cart";
  const USER_KEY = "noir_user";

  const SIZE_ORDER = ["XS", "S", "M", "L", "XL", "XXL"];

  function $(selector, root = document) {
    return root.querySelector(selector);
  }

  function $all(selector, root = document) {
    return Array.from(root.querySelectorAll(selector));
  }

  function safeParseInt(value) {
    const n = Number(value);
    return Number.isFinite(n) ? n : 0;
  }

  function getCart() {
    try {
      const raw = localStorage.getItem(CART_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveCart(cart) {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
      // ignore quota errors in demo
    }
  }

  function getCartCount() {
    return getCart().reduce((sum, item) => sum + (item.quantity || 0), 0);
  }

  function formatPrice(value) {
    return `${value.toLocaleString("ru-RU")} ₽`;
  }

  function updateCartBadge() {
    const count = getCartCount();
    $all("[data-cart-count]").forEach((el) => {
      el.textContent = String(count);
    });
  }

  function addToCart(product) {
    const cart = getCart();
    const existing = cart.find((item) => item.id === product.id);
    if (existing) {
      existing.quantity += product.quantity || 1;
    } else {
      cart.push({
        id: product.id,
        name: product.name,
        price: product.price,
        quantity: product.quantity || 1,
        category: product.category || null,
        color: product.color || null,
      });
    }
    saveCart(cart);
    updateCartBadge();
  }

  function setCurrentYear() {
    $all("[data-year]").forEach((el) => {
      el.textContent = String(new Date().getFullYear());
    });
  }

  function initNav() {
    const toggle = $(".nav-toggle");
    const navList = $(".nav-list");
    if (!toggle || !navList) return;

    toggle.addEventListener("click", () => {
      navList.classList.toggle("open");
    });

    navList.addEventListener("click", (event) => {
      const target = event.target;
      if (target instanceof HTMLElement && target.matches("a.nav-link")) {
        navList.classList.remove("open");
      }
    });
  }

  const CATALOG_PRODUCTS = [
    {
      id: "p1",
      name: "Oversize худи «Shadow»",
      description: "Плотный хлопок, глубокий чёрный.",
      price: 6900,
      category: "hoodie",
      color: "black",
    },
    {
      id: "p2",
      name: "Худи «Static»",
      description: "Текстурный флис, графитовый серый.",
      price: 7200,
      category: "hoodie",
      color: "gray",
    },
    {
      id: "p3",
      name: "Футболка «Core»",
      description: "Базовый крой, холодный белый.",
      price: 3200,
      category: "tshirt",
      color: "white",
    },
    {
      id: "p4",
      name: "Футболка «Night»",
      description: "Удлинённый силуэт, чёрный.",
      price: 3400,
      category: "tshirt",
      color: "black",
    },
    {
      id: "p5",
      name: "Карго-брюки «Line»",
      description: "Техническая ткань, антрацит.",
      price: 7400,
      category: "pants",
      color: "gray",
    },
    {
      id: "p6",
      name: "Прямые брюки «Axis»",
      description: "Смесовый твил, чёрный.",
      price: 7600,
      category: "pants",
      color: "black",
    },
    {
      id: "p7",
      name: "Куртка «Signal»",
      description: "Лёгкая куртка с защитой от ветра.",
      price: 11900,
      category: "outerwear",
      color: "black",
    },
    {
      id: "p8",
      name: "Парка «Cloud»",
      description: "Утеплённая парка, глубокий серый.",
      price: 13900,
      category: "outerwear",
      color: "gray",
    },
  ];

  function renderCatalog() {
    const grid = $("#catalog-grid");
    const countEl = $("[data-catalog-count]");
    if (!grid) return;

    const form = $("#filters-form");
    let currentCategory = "all";
    let currentColor = "all";

    function applyFilters() {
      return CATALOG_PRODUCTS.filter((product) => {
        const matchCategory =
          currentCategory === "all" || product.category === currentCategory;
        const matchColor = currentColor === "all" || product.color === currentColor;
        return matchCategory && matchColor;
      });
    }

    function createCard(product) {
      const article = document.createElement("article");
      article.className = "product-card";
      article.innerHTML = `
        <div class="product-image">
          <div class="image-placeholder" aria-hidden="true"></div>
        </div>
        <div class="product-body">
          <h3 class="product-title">${product.name}</h3>
          <p class="product-meta">${product.description}</p>
          <p class="product-meta">
            Категория: ${mapCategory(product.category)} · Цвет: ${mapColor(
              product.color
            )}
          </p>
          <div class="product-footer">
            <span class="product-price">${formatPrice(product.price)}</span>
            <button class="btn btn-small btn-secondary" data-add-to-cart
                    data-id="${product.id}" data-name="${product.name}"
                    data-price="${product.price}" data-category="${product.category}"
                    data-color="${product.color}">
              В корзину
            </button>
          </div>
        </div>
      `;
      return article;
    }

    function mapCategory(value) {
      switch (value) {
        case "hoodie":
          return "Худи и свитшоты";
        case "tshirt":
          return "Футболки";
        case "pants":
          return "Брюки";
        case "outerwear":
          return "Верхняя одежда";
        default:
          return "";
      }
    }

    function mapColor(value) {
      switch (value) {
        case "black":
          return "чёрный";
        case "gray":
          return "серый";
        case "white":
          return "белый";
        default:
          return "";
      }
    }

    function updateView() {
      const items = applyFilters();
      grid.innerHTML = "";

      if (items.length === 0) {
        const empty = document.createElement("p");
        empty.className = "cart-empty";
        empty.textContent = "По выбранным фильтрам товаров нет.";
        grid.appendChild(empty);
      } else {
        items.forEach((product) => {
          grid.appendChild(createCard(product));
        });
      }

      if (countEl) {
        const noun = items.length === 1 ? "товар" : items.length >= 2 && items.length <= 4 ? "товара" : "товаров";
        countEl.textContent = `${items.length} ${noun}`;
      }

      bindAddToCartButtons();
    }

    function bindAddToCartButtons() {
      $all("[data-add-to-cart]", grid).forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.getAttribute("data-id");
          const name = btn.getAttribute("data-name");
          const price = safeParseInt(btn.getAttribute("data-price") || "0");
          const category = btn.getAttribute("data-category");
          const color = btn.getAttribute("data-color");
          if (!id || !name || !price) return;
          addToCart({ id, name, price, category, color, quantity: 1 });
        });
      });
    }

    if (form) {
      form.addEventListener("change", () => {
        const categoryInput = form.querySelector('input[name="category"]:checked');
        const colorInput = form.querySelector('input[name="color"]:checked');
        currentCategory = categoryInput ? categoryInput.value : "all";
        currentColor = colorInput ? colorInput.value : "all";
        updateView();
      });

      const resetBtn = $("#reset-filters");
      if (resetBtn) {
        resetBtn.addEventListener("click", () => {
          currentCategory = "all";
          currentColor = "all";
          setTimeout(updateView, 0);
        });
      }
    }

    updateView();
  }

  function bindGlobalAddToCart() {
    $all("[data-add-to-cart]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-id");
        const name = btn.getAttribute("data-name");
        const price = safeParseInt(btn.getAttribute("data-price") || "0");
        if (!id || !name || !price) return;
        addToCart({ id, name, price, quantity: 1 });
      });
    });
  }

  function renderCartPage() {
    const list = $("#cart-list");
    const emptyMessage = $("#cart-empty-message");
    const countEl = $("#cart-items-count");
    const totalEl = $("#cart-total");
    const checkoutBtn = $("#checkout-button");
    const clearBtn = $("#clear-cart-button");
    const messageEl = $("#checkout-message");

    if (!list || !emptyMessage || !countEl || !totalEl || !checkoutBtn || !clearBtn) {
      return;
    }

    function render() {
      const cart = getCart();
      list.innerHTML = "";

      if (cart.length === 0) {
        emptyMessage.style.display = "block";
      } else {
        emptyMessage.style.display = "none";
      }

      let totalItems = 0;
      let totalPrice = 0;

      cart.forEach((item) => {
        const li = document.createElement("li");
        li.className = "cart-item";
        li.dataset.id = item.id;

        const quantity = item.quantity || 1;
        totalItems += quantity;
        totalPrice += item.price * quantity;

        li.innerHTML = `
          <div class="cart-thumb"></div>
          <div class="cart-item-info">
            <h3 class="cart-item-title">${item.name}</h3>
            <p class="cart-item-meta">По умолчанию размер M · Цвет: ${
              item.color || "—"
            }</p>
          </div>
          <div class="cart-item-actions">
            <div class="cart-qty">
              <button type="button" data-action="decrease">−</button>
              <span class="cart-qty-value">${quantity}</span>
              <button type="button" data-action="increase">+</button>
            </div>
            <div class="cart-item-price">${formatPrice(item.price * quantity)}</div>
            <button type="button" class="cart-remove-btn" data-action="remove">
              Удалить
            </button>
          </div>
        `;

        list.appendChild(li);
      });

      countEl.textContent = String(totalItems);
      totalEl.textContent = formatPrice(totalPrice);
      updateCartBadge();
    }

    list.addEventListener("click", (event) => {
      const target = event.target;
      if (!(target instanceof HTMLElement)) return;
      const action = target.getAttribute("data-action");
      if (!action) return;

      const itemEl = target.closest(".cart-item");
      if (!itemEl) return;
      const id = itemEl.getAttribute("data-id");
      if (!id) return;

      let cart = getCart();
      const item = cart.find((i) => i.id === id);
      if (!item) return;

      if (action === "increase") {
        item.quantity += 1;
      } else if (action === "decrease") {
        item.quantity = Math.max(1, (item.quantity || 1) - 1);
      } else if (action === "remove") {
        cart = cart.filter((i) => i.id !== id);
      }
      saveCart(cart);
      render();
    });

    checkoutBtn.addEventListener("click", () => {
      const cart = getCart();
      if (cart.length === 0) {
        if (messageEl) {
          messageEl.hidden = false;
          messageEl.textContent = "Добавьте товары в корзину, прежде чем оформлять заказ.";
        }
        return;
      }

      saveCart([]);
      render();
      if (messageEl) {
        messageEl.hidden = false;
        messageEl.textContent =
          "Спасибо! В демо-версии заказ не отправляется, но корзина очищена.";
      }
    });

    clearBtn.addEventListener("click", () => {
      saveCart([]);
      if (messageEl) {
        messageEl.hidden = true;
        messageEl.textContent = "";
      }
      render();
    });

    render();
  }

  function getUser() {
    try {
      const raw = localStorage.getItem(USER_KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }

  function saveUser(user) {
    try {
      localStorage.setItem(USER_KEY, JSON.stringify(user));
    } catch {
      // ignore
    }
  }

  function initProfilePage() {
    const loginForm = $("#login-form");
    const registerForm = $("#register-form");
    const logoutButton = $("#logout-button");
    const statusEl = $("[data-profile-status]");
    const nameEl = $("[data-profile-name]");
    const authMessage = $("#auth-message");
    const tabButtons = $all("[data-auth-tab]");

    if (!loginForm || !registerForm || !logoutButton || !statusEl || !nameEl) {
      return;
    }

    function updateSummary() {
      const user = getUser();
      if (user && user.email) {
        statusEl.textContent = "Вы авторизованы.";
        nameEl.textContent = `${user.name || "Без имени"} · ${user.email}`;
        logoutButton.disabled = false;
      } else {
        statusEl.textContent = "Вы не авторизованы.";
        nameEl.textContent = "";
        logoutButton.disabled = true;
      }
    }

    function showMessage(text, type) {
      if (!authMessage) return;
      authMessage.hidden = false;
      authMessage.textContent = text;
      authMessage.classList.remove("success", "error");
      authMessage.classList.add(type === "success" ? "success" : "error");
    }

    tabButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const tab = btn.getAttribute("data-auth-tab");
        tabButtons.forEach((b) => b.classList.toggle("active", b === btn));
        if (tab === "login") {
          loginForm.classList.remove("hidden");
          registerForm.classList.add("hidden");
        } else {
          registerForm.classList.remove("hidden");
          loginForm.classList.add("hidden");
        }
        if (authMessage) authMessage.hidden = true;
      });
    });

    loginForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const email = $("#login-email")?.value.trim().toLowerCase();
      const password = $("#login-password")?.value;
      const stored = getUser();

      if (!email || !password) {
        showMessage("Заполните e-mail и пароль.", "error");
        return;
      }

      if (!stored || stored.email !== email || stored.password !== password) {
        showMessage(
          "Неверные данные. В демо-версии войти можно только с ранее зарегистрированным e-mail.",
          "error"
        );
        return;
      }

      showMessage("Вы успешно вошли в профиль.", "success");
      updateSummary();
    });

    registerForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const nameInput = $("#register-name");
      const emailInput = $("#register-email");
      const passwordInput = $("#register-password");
      const name = nameInput?.value.trim();
      const email = emailInput?.value.trim().toLowerCase();
      const password = passwordInput?.value;

      if (!name || !email || !password) {
        showMessage("Заполните все поля формы регистрации.", "error");
        return;
      }
      if (password.length < 6) {
        showMessage("Пароль должен содержать не менее 6 символов.", "error");
        return;
      }

      const user = { name, email, password };
      saveUser(user);
      updateSummary();
      showMessage("Аккаунт создан. Теперь вы авторизованы.", "success");
      registerForm.reset();
    });

    logoutButton.addEventListener("click", () => {
      localStorage.removeItem(USER_KEY);
      updateSummary();
      if (authMessage) {
        authMessage.hidden = false;
        authMessage.textContent = "Вы вышли из профиля.";
        authMessage.classList.remove("error");
        authMessage.classList.add("success");
      }
    });

    updateSummary();
  }

  function getSizeForMeasurement(type, value) {
    if (type === "bust") {
      if (value < 80) return "XS";
      if (value <= 84) return "XS";
      if (value <= 88) return "S";
      if (value <= 92) return "M";
      if (value <= 96) return "L";
      if (value <= 100) return "XL";
      return "XXL";
    }
    if (type === "waist") {
      if (value < 60) return "XS";
      if (value <= 64) return "XS";
      if (value <= 68) return "S";
      if (value <= 72) return "M";
      if (value <= 76) return "L";
      if (value <= 80) return "XL";
      return "XXL";
    }
    if (type === "hips") {
      if (value < 86) return "XS";
      if (value <= 90) return "XS";
      if (value <= 94) return "S";
      if (value <= 98) return "M";
      if (value <= 102) return "L";
      if (value <= 106) return "XL";
      return "XXL";
    }
    return "M";
  }

  function pickLargestSize(sizes) {
    let maxIndex = 0;
    sizes.forEach((size) => {
      const idx = SIZE_ORDER.indexOf(size);
      if (idx > maxIndex) {
        maxIndex = idx;
      }
    });
    return SIZE_ORDER[maxIndex] || "M";
  }

  function highlightSizeRow(size) {
    $all("[data-size-row]").forEach((row) => {
      const rowSize = row.getAttribute("data-size-row");
      row.dataset.sizeHighlight = rowSize === size ? "true" : "false";
    });
  }

  function initSizeCalculator() {
    const form = $("#size-form");
    const resultEl = $("#size-result");
    if (!form || !resultEl) return;

    function setError(field, message) {
      const input = $(`#${field}`);
      const errorEl = $(`[data-error-for="${field}"]`);
      if (!input || !errorEl) return;
      input.classList.toggle("input-invalid", Boolean(message));
      errorEl.textContent = message || "";
    }

    function clearErrors() {
      ["bust", "waist", "hips", "sleeve", "height"].forEach((field) =>
        setError(field, "")
      );
    }

    function validate() {
      clearErrors();
      let isValid = true;

      function check(field, label, min, max) {
        const input = $(`#${field}`);
        if (!input) return;
        const value = Number(input.value);
        if (!input.value) {
          setError(field, `Укажите ${label}.`);
          isValid = false;
          return;
        }
        if (!Number.isFinite(value) || value <= 0) {
          setError(field, "Введите положительное число.");
          isValid = false;
          return;
        }
        if (value < min || value > max) {
          setError(field, `Ожидается значение от ${min} до ${max}.`);
          isValid = false;
        }
      }

      check("bust", "обхват груди", 70, 140);
      check("waist", "обхват талии", 50, 130);
      check("hips", "обхват бёдер", 80, 150);
      check("sleeve", "длину рукава", 50, 80);
      check("height", "рост", 140, 210);

      return isValid;
    }

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!validate()) {
        resultEl.innerHTML =
          '<p class="size-result-secondary">Исправьте ошибки в форме, чтобы мы могли рассчитать размер.</p>';
        highlightSizeRow("");
        return;
      }

      const bust = Number($("#bust").value);
      const waist = Number($("#waist").value);
      const hips = Number($("#hips").value);
      const sleeve = Number($("#sleeve").value);
      const height = Number($("#height").value);

      const sizeBust = getSizeForMeasurement("bust", bust);
      const sizeWaist = getSizeForMeasurement("waist", waist);
      const sizeHips = getSizeForMeasurement("hips", hips);

      const finalSize = pickLargestSize([sizeBust, sizeWaist, sizeHips]);

      resultEl.innerHTML = `
        <p class="size-result-strong">
          Ваш рекомендуемый размер: <strong>${finalSize}</strong>
        </p>
        <p class="size-result-secondary">
          Мы определяем размер по наибольшему требуемому значению среди трёх основных замеров:
          груди (${bust} см → ${sizeBust}), талии (${waist} см → ${sizeWaist}) и бёдер (${hips} см → ${sizeHips}).
          Дополнительно учитываем рост (${height} см) и длину рукава (${sleeve} см) для уточнения посадки.
        </p>
      `;

      highlightSizeRow(finalSize);
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    setCurrentYear();
    initNav();
    updateCartBadge();

    const page = document.body.getAttribute("data-page");

    if (page === "catalog") {
      renderCatalog();
    }

    bindGlobalAddToCart();

    if (page === "cart") {
      renderCartPage();
    }

    if (page === "profile") {
      initProfilePage();
    }

    if (page === "calculator") {
      initSizeCalculator();
    }
  });
})();



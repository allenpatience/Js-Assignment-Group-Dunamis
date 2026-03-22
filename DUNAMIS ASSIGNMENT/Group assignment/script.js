/* =============================================
   DUNAMIS BABY STORE — Main JavaScript (script.js)
   Demonstrates: DOM manipulation, event handling,
   arrays/objects, localStorage, error handling
   ============================================= */

// ============================================================
// PRODUCTS DATA — stored as an array of objects
// ============================================================
const products = [
  {
    id: 1,
    name: "Soft Plush Teddy Bear",
    price: 25000,
    category: "toys",
    description: "Super soft and huggable teddy bear, safe for newborns and toddlers.",
    image: "images/teddy-bear.jpg"
  },
  {
    id: 2,
    name: "Baby Activity Gym",
    price: 78000,
    category: "toys",
    description: "Interactive play mat with hanging toys to stimulate baby's senses.",
    image: "images/activity-gym.jpg"
  },
  {
    id: 3,
    name: "Wooden Stacking Rings",
    price: 32000,
    category: "toys",
    description: "Colourful wooden stacking rings that develop fine motor skills.",
    image: "images/stacking-rings.jpg"
  },
  {
    id: 4,
    name: "Baby Girl Floral Romper",
    price: 45000,
    category: "fashion",
    description: "Adorable floral print romper made from 100% organic cotton.",
    image: "images/floral-romper.jpg"
  },
  {
    id: 5,
    name: "Knit Baby Booties",
    price: 18000,
    category: "fashion",
    description: "Warm knitted booties with anti-slip sole, perfect for chilly nights.",
    image: "images/baby-booties.jpg"
  },
  {
    id: 6,
    name: "Newborn Gift Set (5pcs)",
    price: 95000,
    category: "fashion",
    description: "Complete 5-piece newborn clothing set — vest, romper, hat, mittens & socks.",
    image: "images/newborn-set.jpg"
  },
  {
    id: 7,
    name: "Anti-Colic Feeding Bottles (3pk)",
    price: 52000,
    category: "feeding",
    description: "BPA-free anti-colic bottles with slow-flow teat, ideal for 0–6 months.",
    image: "images/feeding-bottles.jpg"
  },
  {
    id: 8,
    name: "Baby Food Processor",
    price: 120000,
    category: "feeding",
    description: "Compact food processor for pureeing and steaming fresh baby meals.",
    image: "images/food-processor.jpg"
  },
  {
    id: 9,
    name: "Silicone Weaning Spoons Set",
    price: 22000,
    category: "feeding",
    description: "Soft-tipped silicone spoons set of 6 — gentle on gums during weaning.",
    image: "images/weaning-spoons.jpg"
  },
  {
    id: 10,
    name: "Baby Bath Tub with Support",
    price: 68000,
    category: "bath",
    description: "Ergonomic bath tub with built-in mesh seat for safe, comfortable bathing.",
    image: "images/bath-tub.jpg"
  },
  {
    id: 11,
    name: "Organic Baby Wash & Shampoo",
    price: 38000,
    category: "bath",
    description: "Tear-free, paraben-free organic body wash and shampoo in one bottle.",
    image: "images/baby-wash.jpg"
  },
  {
    id: 12,
    name: "Hooded Towel & Wash Set",
    price: 55000,
    category: "bath",
    description: "Extra-soft hooded towel with 4 matching wash cloths — keeps baby cozy.",
    image: "images/hooded-towel.jpg"
  }
];

// ============================================================
// UTILITY — format price to UGX
// ============================================================
/**
 * Formats a number as Ugandan Shillings
 * @param {number} amount
 * @returns {string} formatted price
 */
function formatPrice(amount) {
  return "UGX " + amount.toLocaleString("en-UG");
}

// ============================================================
// LOCAL STORAGE HELPERS
// Demonstrates: localStorage get/set with error handling
// ============================================================

/**
 * Retrieves cart from localStorage
 * @returns {Array} cart items array
 */
function getCart() {
  try {
    // Try to read from localStorage; return empty array if nothing found
    const stored = localStorage.getItem("dunamis_cart");
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    // Error handling: catch corrupt or unreadable localStorage data
    console.error("Error reading cart from localStorage:", error);
    showToast("Could not load cart data. Starting fresh.", "error");
    return [];
  }
}

/**
 * Saves cart to localStorage
 * @param {Array} cart
 */
function saveCart(cart) {
  try {
    localStorage.setItem("dunamis_cart", JSON.stringify(cart));
  } catch (error) {
    // Error handling: catch storage quota exceeded or write errors
    console.error("Error saving cart to localStorage:", error);
    showToast("Could not save cart. Storage may be full.", "error");
  }
}

// ============================================================
// CART COUNT — updates the navbar cart counter
// Demonstrates: document.getElementById, innerHTML
// ============================================================
function updateCartCount() {
  // Use querySelector to find all cart count elements (navbar on every page)
  const countEls = document.querySelectorAll(".cart-count");
  const cart = getCart();

  // Calculate total number of items (sum of quantities)
  const total = cart.reduce((sum, item) => sum + item.quantity, 0);

  // Update every cart count element on the page using innerHTML
  countEls.forEach(el => {
    el.innerHTML = total;
  });
}

// ============================================================
// TOAST NOTIFICATION
// Demonstrates: createElement, appendChild, addEventListener
// ============================================================
/**
 * Shows a toast notification at the bottom-right
 * @param {string} message
 * @param {"success"|"error"|"info"} type
 */
function showToast(message, type = "info") {
  try {
    // Create toast container if it doesn't exist
    let container = document.querySelector(".toast-container");
    if (!container) {
      container = document.createElement("div");    // createElement
      container.className = "toast-container";
      document.body.appendChild(container);          // appendChild
    }

    // Create a new toast element
    const toast = document.createElement("div");    // createElement
    toast.className = toast ${type};

    const icons = { success: "✅", error: "❌", info: "🍼" };
    toast.innerHTML = <span>${icons[type] || "ℹ️"}</span> ${message};

    container.appendChild(toast);                   // appendChild

    // Remove toast after 3 seconds
    setTimeout(() => {
      if (toast.parentNode) toast.parentNode.removeChild(toast);
    }, 3000);
  } catch (error) {
    // Error handling: catch any DOM errors in toast creation
    console.error("Toast error:", error);
  }
}

// ============================================================
// HOME PAGE — PRODUCT DISPLAY & FILTERING
// ============================================================
function initHomePage() {
  const grid = document.getElementById("productGrid");       // getElementById
  const searchInput = document.getElementById("searchInput"); // getElementById
  const countEl = document.getElementById("productCount");
  const filterBtns = document.querySelectorAll(".filter-btn"); // querySelectorAll

  if (!grid) return; // Not on home page

  let activeCategory = "all";
  let searchQuery = "";

  /**
   * Renders product cards based on current filter & search
   * Demonstrates: createElement, appendChild, innerHTML, DOM building
   */
  function renderProducts() {
    try {
      // Filter products by category and search query
      let filtered = products.filter(product => {
        const matchesCategory = activeCategory === "all" || product.category === activeCategory;
        const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                              product.category.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesCategory && matchesSearch;
      });

      // Update count display using innerHTML
      if (countEl) countEl.innerHTML = ${filtered.length} product${filtered.length !== 1 ? "s" : ""} found;

      // Clear existing grid content
      grid.innerHTML = "";

      if (filtered.length === 0) {
        // Show no-results message using innerHTML
        grid.innerHTML = `
          <div class="no-results">
            <div class="no-results-icon">🔍</div>
            <h3>No products found</h3>
            <p>Try a different search term or category.</p>
          </div>
        `;
        return;
      }

      // Loop through filtered products and build cards
      filtered.forEach((product, index) => {
        // createElement — create a div for each product card
        const card = document.createElement("div");
        card.className = "product-card";
        card.style.animationDelay = ${index * 0.05}s;

        // innerHTML — set the card's HTML content
        card.innerHTML = `
          <div class="product-image-wrap">
            <img src="${product.image}" alt="${product.name}" 
                 onerror="this.src='images/placeholder.jpg'" />
            <span class="product-badge ${product.category}">${capitalise(product.category)}</span>
          </div>
          <div class="product-info">
            <div class="product-name">${product.name}</div>
            <div class="product-desc">${product.description}</div>
            <div class="product-footer">
              <div class="product-price">${formatPrice(product.price)}</div>
              <button class="add-to-cart-btn" data-id="${product.id}">
                🛒 Add
              </button>
            </div>
          </div>
        `;

        grid.appendChild(card); // appendChild — add card to grid

        // addEventListener — attach click event to Add to Cart button
        const addBtn = card.querySelector(".add-to-cart-btn");
        addBtn.addEventListener("click", () => handleAddToCart(product, addBtn));
      });

    } catch (error) {
      // Error handling: catch render errors
      console.error("Error rendering products:", error);
      grid.innerHTML = <div class="no-results"><h3>Something went wrong loading products.</h3></div>;
    }
  }

  /**
   * Handles adding a product to the cart
   * @param {Object} product
   * @param {HTMLElement} btn
   */
  function handleAddToCart(product, btn) {
    try {
      const cart = getCart();

      // Check if product already in cart
      const existing = cart.find(item => item.id === product.id);

      if (existing) {
        // Increase quantity if already in cart
        existing.quantity += 1;
      } else {
        // Add new item to cart array
        cart.push({ ...product, quantity: 1 });
      }

      saveCart(cart);         // Save to localStorage
      updateCartCount();      // Update cart count in navbar

      // Visual feedback — temporarily change button text
      btn.textContent = "✓ Added!";
      btn.classList.add("added");
      btn.disabled = true;

      setTimeout(() => {
        btn.innerHTML = "🛒 Add";
        btn.classList.remove("added");
        btn.disabled = false;
      }, 1500);

      showToast(${product.name} added to cart!, "success");

    } catch (error) {
      // Error handling: catch cart add errors
      console.error("Error adding to cart:", error);
      showToast("Could not add item to cart. Please try again.", "error");
    }
  }

  // ---- Search Event ----
  // addEventListener — listen for input on search bar
  if (searchInput) {
    searchInput.addEventListener("input", () => {
      searchQuery = searchInput.value.trim();
      renderProducts(); // Re-render products on each keystroke
    });
  }

  // ---- Category Filter Buttons ----
  filterBtns.forEach(btn => {
    // addEventListener — each filter button gets a click listener
    btn.addEventListener("click", () => {
      activeCategory = btn.dataset.category;

      // Toggle active class using DOM manipulation
      filterBtns.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");

      renderProducts(); // Re-render with new category filter
    });
  });

  // ---- Category Cards on homepage ----
  const catCards = document.querySelectorAll(".category-card"); // querySelectorAll
  catCards.forEach(card => {
    card.addEventListener("click", () => {
      const category = card.dataset.category;
      // Scroll to products and apply filter
      document.getElementById("products").scrollIntoView({ behavior: "smooth" });
      activeCategory = category;
      filterBtns.forEach(b => {
        b.classList.toggle("active", b.dataset.category === category);
      });
      renderProducts();
    });
  });

  // Initial render
  renderProducts();
  updateCartCount();
}

// ============================================================
// CART PAGE
// ============================================================
function initCartPage() {
  const itemsWrap = document.getElementById("cartItems");   // getElementById
  if (!itemsWrap) return; // Not on cart page

  updateCartCount();

  /**
   * Renders all cart items and updates the order summary
   * Demonstrates: innerHTML, createElement, appendChild, querySelector
   */
  function renderCart() {
    try {
      const cart = getCart();
      const summaryItemsEl = document.getElementById("summaryItems");
      const subtotalEl = document.getElementById("summarySubtotal");
      const shippingEl = document.getElementById("summaryShipping");
      const totalEl = document.getElementById("summaryTotal");

      if (cart.length === 0) {
        // Show empty cart message
        itemsWrap.innerHTML = `
          <div class="cart-empty">
            <div class="empty-icon">🛒</div>
            <h3>Your cart is empty</h3>
            <p>Looks like you haven't added any items yet.</p>
            <a href="index.html" class="btn btn-primary">Shop Now 🍼</a>
          </div>
        `;
        // Clear summary
        if (summaryItemsEl) summaryItemsEl.innerHTML = "";
        if (subtotalEl) subtotalEl.innerHTML = formatPrice(0);
        if (totalEl) totalEl.innerHTML = formatPrice(0);
        return;
      }

      // Build cart items list
      itemsWrap.innerHTML = "";

      cart.forEach(item => {
        const itemEl = document.createElement("div");  // createElement
        itemEl.className = "cart-item";
        itemEl.dataset.id = item.id;

        // innerHTML — build cart item HTML
        itemEl.innerHTML = `
          <img class="cart-item-img" src="${item.image}" 
               alt="${item.name}" onerror="this.src='images/placeholder.jpg'" />
          <div class="cart-item-info">
            <div class="cart-item-name">${item.name}</div>
            <div class="cart-item-cat">${capitalise(item.category)}</div>
            <div class="cart-item-unit-price">${formatPrice(item.price)} each</div>
          </div>
          <div class="cart-item-controls">
            <button class="qty-btn minus-btn" data-id="${item.id}" title="Decrease">−</button>
            <span class="qty-display">${item.quantity}</span>
            <button class="qty-btn plus-btn" data-id="${item.id}" title="Increase">+</button>
          </div>
          <div class="cart-item-total">${formatPrice(item.price * item.quantity)}</div>
          <button class="remove-btn" data-id="${item.id}" title="Remove item">✕</button>
        `;

        itemsWrap.appendChild(itemEl);  // appendChild

        // ---- Quantity Controls ----
        // addEventListener on minus button
        itemEl.querySelector(".minus-btn").addEventListener("click", () => {
          changeQuantity(item.id, -1);
        });

        // addEventListener on plus button
        itemEl.querySelector(".plus-btn").addEventListener("click", () => {
          changeQuantity(item.id, 1);
        });

        // addEventListener on remove button
        itemEl.querySelector(".remove-btn").addEventListener("click", () => {
          removeFromCart(item.id, item.name);
        });
      });

      // Calculate totals
      const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
      const shipping = subtotal > 0 ? 15000 : 0;
      const total = subtotal + shipping;

      // Update summary panel using innerHTML
      if (subtotalEl) subtotalEl.innerHTML = formatPrice(subtotal);
      if (shippingEl) shippingEl.innerHTML = shipping === 0 ? "—" : formatPrice(shipping);
      if (totalEl) totalEl.innerHTML = formatPrice(total);

      // Build summary items list
      if (summaryItemsEl) {
        summaryItemsEl.innerHTML = cart
          .map(i => `<div class="summary-row">
            <span class="label">${i.name} ×${i.quantity}</span>
            <span class="value">${formatPrice(i.price * i.quantity)}</span>
          </div>`)
          .join("");
      }

    } catch (error) {
      // Error handling: catch render errors
      console.error("Error rendering cart:", error);
      itemsWrap.innerHTML = <div class="cart-empty"><h3>Error loading cart.</h3></div>;
    }
  }

  /**
   * Changes quantity of a cart item by delta (+1 or -1)
   * @param {number} id - product id
   * @param {number} delta - +1 or -1
   */
  function changeQuantity(id, delta) {
    try {
      const cart = getCart();
      const item = cart.find(i => i.id === id);

      if (!item) throw new Error(Item with id ${id} not found in cart);

      // Validate: prevent quantity going below 1
      if (item.quantity + delta < 1) {
        showToast("Minimum quantity is 1. Use remove to delete.", "info");
        return;
      }

      item.quantity += delta;
      saveCart(cart);
      updateCartCount();
      renderCart();

    } catch (error) {
      // Error handling: catch quantity change errors
      console.error("Error changing quantity:", error);
      showToast("Could not update quantity.", "error");
    }
  }

  /**
   * Removes an item from the cart
   * @param {number} id
   * @param {string} name
   */
  function removeFromCart(id, name) {
    try {
      let cart = getCart();
      cart = cart.filter(item => item.id !== id);
      saveCart(cart);
      updateCartCount();
      renderCart();
      showToast(${name} removed from cart., "info");

    } catch (error) {
      // Error handling
      console.error("Error removing item:", error);
      showToast("Could not remove item.", "error");
    }
  }

  // ---- Checkout button ----
  const checkoutBtn = document.getElementById("checkoutBtn"); // getElementById
  if (checkoutBtn) {
    checkoutBtn.addEventListener("click", () => {
      try {
        const cart = getCart();
        // Validate: cart must not be empty
        if (cart.length === 0) {
          throw new Error("Cart is empty");
        }
        window.location.href = "checkout.html";
      } catch (error) {
        // Error handling: empty cart checkout attempt
        console.error("Checkout error:", error);
        showToast("Your cart is empty! Add items before checking out.", "error");
      }
    });
  }

  renderCart();
}

// ============================================================
// CHECKOUT PAGE
// ============================================================
function initCheckoutPage() {
  const form = document.getElementById("checkoutForm");   // getElementById
  if (!form) return; // Not on checkout page

  updateCartCount();
  renderCheckoutSummary();

  /**
   * Renders order summary on checkout page
   */
  function renderCheckoutSummary() {
    try {
      const cart = getCart();
      const coItemsEl = document.getElementById("coItems");
      const coTotalEl = document.getElementById("coTotal");

      if (!coItemsEl) return;

      if (cart.length === 0) {
        coItemsEl.innerHTML = <p style="color:var(--text-muted);font-size:0.9rem">No items in cart.</p>;
        if (coTotalEl) coTotalEl.innerHTML = formatPrice(0);
        return;
      }

      // Build items list using innerHTML
      coItemsEl.innerHTML = cart.map(item => `
        <div class="co-item">
          <span class="co-name">${item.name}</span>
          <span class="co
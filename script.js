/**
 * Product Management Dashboard
 * Educational demo for students learning vanilla JavaScript
 *
 * This file demonstrates:
 * - DOM manipulation
 * - Array methods (map, filter, find, findIndex, forEach, some, every, reduce, sort)
 * - Destructuring, spread operator, template literals, default parameters
 * - localStorage persistence
 */

// ============================================
// Constants & State
// ============================================

const STORAGE_KEY = "productDashboard_products";
const THEME_STORAGE_KEY = "productDashboard_theme";

/** Categories available in the app */
const CATEGORIES = ["Electronics", "Clothes", "Books", "Food"];

/** In-memory product list (source of truth during session) */
let products = [];

/** ID of product being edited (null when adding new) */
let editingProductId = null;

// ============================================
// DOM Element References
// ============================================

const productForm = document.getElementById("productForm");
const formTitle = document.getElementById("formTitle");
const submitBtn = document.getElementById("submitBtn");
const cancelBtn = document.getElementById("cancelBtn");
const productsTableBody = document.getElementById("productsTableBody");
const emptyState = document.getElementById("emptyState");
const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
const sortSelect = document.getElementById("sortSelect");

// Form fields
const titleInput = document.getElementById("title");
const priceInput = document.getElementById("price");
const categoryInput = document.getElementById("category");
const stockInput = document.getElementById("stock");

// Stats elements
const totalProductsEl = document.getElementById("totalProducts");
const totalInventoryValueEl = document.getElementById("totalInventoryValue");
const mostExpensiveProductEl = document.getElementById("mostExpensiveProduct");
const themeToggle = document.getElementById("themeToggle");

// ============================================
// Sample Data (seeded when localStorage is empty)
// ============================================

const SAMPLE_PRODUCTS = [
  {
    id: crypto.randomUUID(),
    title: "Wireless Bluetooth Headphones",
    price: 79.99,
    category: "Electronics",
    stock: 45,
    createdAt: new Date("2025-01-15T10:30:00").toISOString(),
  },
  {
    id: crypto.randomUUID(),
    title: "Classic Cotton T-Shirt",
    price: 24.99,
    category: "Clothes",
    stock: 120,
    createdAt: new Date("2025-02-20T14:00:00").toISOString(),
  },
  {
    id: crypto.randomUUID(),
    title: "JavaScript: The Good Parts",
    price: 34.5,
    category: "Books",
    stock: 30,
    createdAt: new Date("2025-03-05T09:15:00").toISOString(),
  },
];

// ============================================
// Storage Functions
// ============================================

/**
 * Save the current products array to localStorage.
 * Uses JSON.stringify to convert the array to a string.
 */
function saveToStorage() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
}

/**
 * Load products from localStorage on page load.
 * If nothing is stored, seed with sample products.
 */
function loadFromStorage() {
  const stored = localStorage.getItem(STORAGE_KEY);

  if (stored) {
    products = JSON.parse(stored);
  } else {
    // Spread operator: copy sample products into a new array
    products = [...SAMPLE_PRODUCTS];
    saveToStorage();
  }
}

// ============================================
// CRUD Operations
// ============================================

/**
 * Create a new product object and add it to the list.
 * @param {Object} productData - { title, price, category, stock }
 */
function addProduct(productData) {
  const newProduct = {
    id: crypto.randomUUID(),
    ...productData, // Spread: copy all fields from productData
    createdAt: new Date().toISOString(),
  };

  products.push(newProduct);
  saveToStorage();
  renderProducts();
}

/**
 * Update an existing product by ID.
 * Uses findIndex() to locate the product in the array.
 * @param {string} id - Product ID to update
 * @param {Object} updatedData - New field values
 */
function updateProduct(id, updatedData) {
  const index = products.findIndex((product) => product.id === id);

  if (index === -1) return;

  // Spread: merge existing product with updated fields
  products[index] = { ...products[index], ...updatedData };
  saveToStorage();
  renderProducts();
}

/**
 * Remove a product from the list by ID.
 * Uses filter() to create a new array without the deleted item.
 * @param {string} id - Product ID to delete
 */
function deleteProduct(id) {
  products = products.filter((product) => product.id !== id);
  saveToStorage();
  renderProducts();
}

/**
 * Populate the form with a product's data for editing.
 * Uses find() to locate the product by ID.
 * @param {string} id - Product ID to edit
 */
function editProduct(id) {
  const product = products.find((item) => item.id === id);
  if (!product) return;

  // Destructuring: extract fields from the product object
  const { title, price, category, stock } = product;

  titleInput.value = title;
  priceInput.value = price;
  categoryInput.value = category;
  stockInput.value = stock;

  editingProductId = id;
  formTitle.textContent = "Edit Product";
  submitBtn.textContent = "Update Product";
  cancelBtn.classList.remove("hidden");
}

// ============================================
// Validation
// ============================================

/**
 * Validate form inputs before submit.
 * Uses some() to check if any field has an error.
 * @returns {boolean} true if all fields are valid
 */
function validateForm() {
  clearErrors();

  const title = titleInput.value.trim();
  const price = parseFloat(priceInput.value);
  const category = categoryInput.value;
  const stock = parseInt(stockInput.value, 10);

  const errors = {
    title: !title ? "Title is required" : "",
    price: isNaN(price) || price <= 0 ? "Price must be greater than 0" : "",
    category: !category ? "Category is required" : "",
    stock: isNaN(stock) || stock < 0 ? "Stock must be 0 or greater" : "",
  };

  // forEach: iterate over error entries and display messages
  Object.entries(errors).forEach(([field, message]) => {
    if (message) {
      document.getElementById(`${field}Error`).textContent = message;
      document.getElementById(field).classList.add("error");
    }
  });

  // some(): returns true if ANY error message is non-empty
  return !Object.values(errors).some((msg) => msg !== "");
}

function clearErrors() {
  ["title", "price", "category", "stock"].forEach((field) => {
    document.getElementById(`${field}Error`).textContent = "";
    document.getElementById(field).classList.remove("error");
  });
}

// ============================================
// Filter, Sort & Search
// ============================================

/**
 * Get products after applying search, category filter, and sort.
 * Demonstrates filter(), sort(), and default parameters.
 *
 * @param {Object} options - Filter/sort options
 * @param {string} options.search - Search term (default: "")
 * @param {string} options.category - Category filter (default: "All")
 * @param {string} options.sortBy - Sort option (default: "default")
 * @returns {Array} Filtered and sorted product array
 */
function getFilteredProducts({ search = "", category = "All", sortBy = "default" } = {}) {
  let result = [...products]; // Spread: work on a copy, not the original

  // filter(): keep products whose title matches search (case insensitive)
  if (search.trim()) {
    const term = search.trim().toLowerCase();
    result = result.filter((product) =>
      product.title.toLowerCase().includes(term)
    );
  }

  // filter(): keep products in selected category
  if (category !== "All") {
    result = result.filter((product) => product.category === category);
  }

  // sort(): reorder the filtered results
  switch (sortBy) {
    case "price-asc":
      result.sort((a, b) => a.price - b.price);
      break;
    case "price-desc":
      result.sort((a, b) => b.price - a.price);
      break;
    case "newest":
      result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      break;
    case "oldest":
      result.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
      break;
    default:
      // Keep original order (insertion order from products array)
      break;
  }

  return result;
}

// ============================================
// Statistics
// ============================================

/**
 * Calculate dashboard statistics from ALL products (not filtered).
 * Uses reduce() to sum inventory value and find the most expensive item.
 * @returns {Object} { totalProducts, totalInventoryValue, mostExpensive }
 */
function calculateStats() {
  const totalProducts = products.length;

  // reduce(): sum price * stock for every product
  const totalInventoryValue = products.reduce(
    (sum, product) => sum + product.price * product.stock,
    0
  );

  // Find most expensive product (handle empty array)
  let mostExpensive = null;
  if (products.length > 0) {
    mostExpensive = products.reduce((max, product) =>
      product.price > max.price ? product : max
    );
  }

  return { totalProducts, totalInventoryValue, mostExpensive };
}

/**
 * Update the statistics section in the DOM.
 */
function renderStats() {
  const { totalProducts, totalInventoryValue, mostExpensive } = calculateStats();

  totalProductsEl.textContent = totalProducts;
  totalInventoryValueEl.textContent = formatCurrency(totalInventoryValue);
  mostExpensiveProductEl.textContent = mostExpensive
    ? `${mostExpensive.title} (${formatCurrency(mostExpensive.price)})`
    : "—";
}

// ============================================
// Rendering
// ============================================

/**
 * Render the products table based on current filters.
 * Uses map() to build HTML rows from the filtered product list.
 */
function renderProducts() {
  const filtered = getFilteredProducts({
    search: searchInput.value,
    category: categoryFilter.value,
    sortBy: sortSelect.value,
  });

  // Show empty state or table
  const isEmpty = filtered.length === 0;
  emptyState.classList.toggle("hidden", !isEmpty);
  productsTableBody.closest("table").classList.toggle("hidden", isEmpty);

  // map(): transform each product into an HTML string
  const rows = filtered.map((product) => {
    const { id, title, price, category, stock, createdAt } = product;

    // Template literal: build table row HTML
    return `
      <tr data-id="${id}">
        <td>${escapeHtml(title)}</td>
        <td class="price-cell">${formatCurrency(price)}</td>
        <td><span class="category-badge">${escapeHtml(category)}</span></td>
        <td>${stock}</td>
        <td>${formatDate(createdAt)}</td>
        <td>
          <div class="actions-cell">
            <button class="btn btn-edit" data-action="edit" data-id="${id}">Edit</button>
            <button class="btn btn-delete" data-action="delete" data-id="${id}">Delete</button>
          </div>
        </td>
      </tr>
    `;
  });

  productsTableBody.innerHTML = rows.join("");
  renderStats();
}

/**
 * Reset the form to its default "Add Product" state.
 */
function resetForm() {
  productForm.reset();
  clearErrors();
  editingProductId = null;
  formTitle.textContent = "Add Product";
  submitBtn.textContent = "Add Product";
  cancelBtn.classList.add("hidden");
}

// ============================================
// Utility Helpers
// ============================================

/** Format a number as USD currency */
function formatCurrency(amount) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);
}

/** Format an ISO date string for display */
function formatDate(isoString) {
  return new Date(isoString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** Prevent XSS when inserting user text into HTML */
function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

// ============================================
// Theme (Dark Mode)
// ============================================

/**
 * Apply the selected theme to the page.
 * Uses a data attribute on <html> so CSS variables switch automatically.
 * @param {"light" | "dark"} theme
 */
function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);

  const isDark = theme === "dark";
  themeToggle.setAttribute(
    "aria-label",
    isDark ? "Switch to light mode" : "Switch to dark mode"
  );

  themeToggle.querySelector(".theme-icon-light").classList.toggle("hidden", isDark);
  themeToggle.querySelector(".theme-icon-dark").classList.toggle("hidden", !isDark);
}

/**
 * Save theme preference to localStorage.
 * @param {"light" | "dark"} theme
 */
function saveTheme(theme) {
  localStorage.setItem(THEME_STORAGE_KEY, theme);
}

/**
 * Load theme from localStorage, or fall back to system preference.
 * The inline script in index.html already sets the initial theme;
 * this function syncs the toggle button to match.
 */
function loadTheme() {
  const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const theme = savedTheme || (prefersDark ? "dark" : "light");

  applyTheme(theme);
  return theme;
}

/**
 * Toggle between light and dark mode.
 */
function toggleTheme() {
  const currentTheme = document.documentElement.getAttribute("data-theme") || "light";
  const nextTheme = currentTheme === "dark" ? "light" : "dark";

  applyTheme(nextTheme);
  saveTheme(nextTheme);
}

// ============================================
// Event Listeners
// ============================================

/** Handle form submit (add or update) */
productForm.addEventListener("submit", (event) => {
  event.preventDefault();

  if (!validateForm()) return;

  const productData = {
    title: titleInput.value.trim(),
    price: parseFloat(priceInput.value),
    category: categoryInput.value,
    stock: parseInt(stockInput.value, 10),
  };

  if (editingProductId) {
    updateProduct(editingProductId, productData);
  } else {
    addProduct(productData);
  }

  resetForm();
});

/** Cancel edit mode */
cancelBtn.addEventListener("click", resetForm);

/** Toggle dark / light mode */
themeToggle.addEventListener("click", toggleTheme);

/** Live search while typing */
searchInput.addEventListener("input", renderProducts);

/** Re-render when filter or sort changes */
categoryFilter.addEventListener("change", renderProducts);
sortSelect.addEventListener("change", renderProducts);

/** Event delegation for Edit and Delete buttons in the table */
productsTableBody.addEventListener("click", (event) => {
  const button = event.target.closest("[data-action]");
  if (!button) return;

  const { action, id } = button.dataset;

  if (action === "edit") {
    editProduct(id);
  } else if (action === "delete") {
    deleteProduct(id);

    // If we were editing the deleted product, reset the form
    if (editingProductId === id) {
      resetForm();
    }
  }
});

// ============================================
// Initialize App
// ============================================

/**
 * every(): demo check — verify all loaded products have required fields.
 * This runs once on startup as a teaching example.
 */
function validateProductData() {
  const requiredFields = ["id", "title", "price", "category", "stock", "createdAt"];
  return products.every((product) =>
    requiredFields.every((field) => product[field] !== undefined && product[field] !== "")
  );
}

loadFromStorage();

if (!validateProductData()) {
  console.warn("Some products have missing fields. Resetting to sample data.");
  products = [...SAMPLE_PRODUCTS];
  saveToStorage();
}

loadTheme();
renderProducts();

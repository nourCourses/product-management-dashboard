# Product Management Dashboard

A frontend-only educational demo for students learning **HTML**, **CSS**, and **vanilla JavaScript**. This project demonstrates DOM manipulation, form validation, array methods, and `localStorage` persistence — with no frameworks or backend required.

## Getting Started

1. Clone or download this folder.
2. Open `index.html` in any modern web browser.
3. That's it — no build step, no server, no dependencies.

> **Tip:** Use Live Server in VS Code if you want auto-refresh while editing.

## Project Structure

```
product-management-dashboard/
├── index.html    # Page structure and layout
├── style.css     # Responsive styling
├── script.js     # Application logic
└── README.md     # This file
```

## Features

| Feature | Description |
|---------|-------------|
| **Add Product** | Form with validation for title, price, category, and stock |
| **Display Products** | Responsive table with all product details |
| **Edit Product** | Click Edit to populate the form and update in place |
| **Delete Product** | Remove a product with immediate UI update |
| **Search** | Filter by title while typing (case insensitive) |
| **Category Filter** | All, Electronics, Clothes, Books, Food |
| **Sort** | Default, Price Asc/Desc, Newest/Oldest First |
| **Statistics** | Total products, inventory value, most expensive item |
| **Empty State** | "No Products Found" when filters return nothing |
| **Dark Mode** | Toggle light/dark theme; preference saved in `localStorage` |
| **Persistence** | Products saved in `localStorage` (search/filter reset on refresh) |

## Product Object

Each product follows this structure:

```javascript
{
  id: "uuid-string",
  title: "Product Name",
  price: 29.99,
  category: "Electronics",
  stock: 50,
  createdAt: "2025-01-15T10:30:00.000Z"
}
```

## Key JavaScript Concepts

This project intentionally uses these language features so students can study them in context:

### Array Methods

| Method | Used For |
|--------|----------|
| `map()` | Building HTML table rows from products |
| `filter()` | Search, category filter, and delete |
| `find()` | Locating a product to edit |
| `findIndex()` | Locating a product to update |
| `forEach()` | Displaying validation errors |
| `some()` | Checking if any validation error exists |
| `every()` | Validating product data on load |
| `reduce()` | Calculating inventory value and most expensive product |
| `sort()` | Ordering products by price or date |

### Modern JavaScript

- **Destructuring** — extracting fields from product objects
- **Spread operator (`...`)** — copying arrays and merging objects
- **Template literals** — building HTML strings
- **Default parameters** — `getFilteredProducts({ search = "", ... } = {})`

## Core Functions

| Function | Purpose |
|----------|---------|
| `addProduct()` | Create and save a new product |
| `updateProduct()` | Modify an existing product by ID |
| `deleteProduct()` | Remove a product by ID |
| `editProduct()` | Fill the form for editing |
| `renderProducts()` | Draw the table and stats |
| `getFilteredProducts()` | Apply search, filter, and sort |
| `calculateStats()` | Compute dashboard statistics |
| `saveToStorage()` | Persist to `localStorage` |
| `loadFromStorage()` | Load from `localStorage` (seeds 3 samples if empty) |
| `resetForm()` | Clear form and exit edit mode |
| `applyTheme()` | Switch CSS variables for light or dark mode |
| `toggleTheme()` | Toggle theme and save preference |
| `loadTheme()` / `saveTheme()` | Persist theme in `localStorage` |

## Sample Data

On first visit (empty `localStorage`), the app seeds three products:

1. Wireless Bluetooth Headphones (Electronics)
2. Classic Cotton T-Shirt (Clothes)
3. JavaScript: The Good Parts (Books)

## Assignment Ideas for Students

1. Add a "Low Stock" warning badge when stock is below 10.
2. Add a confirmation dialog before deleting a product.
3. Add pagination when the list grows beyond 10 items.
4. Add export/import buttons to download products as JSON.
5. Add input formatting so price always shows two decimal places.

## Browser Support

Works in all modern browsers that support ES6+ and `localStorage` (Chrome, Firefox, Safari, Edge).

## Deploy to GitHub Pages

This is a static site — no build step required. GitHub Pages can serve `index.html` directly from the repo root.

### One-time setup

1. Install [GitHub CLI](https://cli.github.com/) if needed.
2. Authenticate as **nourCourses** (the repo owner):

```bash
gh auth login -h github.com
```

3. From the project folder, run:

```bash
chmod +x setup-github.sh
./setup-github.sh
```

That script pushes to [nourCourses/product-management-dashboard](https://github.com/nourCourses/product-management-dashboard) and enables GitHub Pages from the `main` branch root.

### Manual setup (alternative)

```bash
git remote add origin https://github.com/nourCourses/product-management-dashboard.git
git push -u origin main
```

Then enable Pages in GitHub: **Settings → Pages → Deploy from branch `main` / folder `/`**.

Your live URL will be:

**https://nourcourses.github.io/product-management-dashboard/**

## License

Free to use for educational purposes.

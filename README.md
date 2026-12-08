# ☕ RoastLand | Specialty Coffee & Brewing Gear Web App

A modern, fast, and responsive web storefront for specialty coffee beans and brewing equipment built with pure **HTML5**, **CSS3**, and **Vanilla JavaScript (ES6+)**.

🔗 **Live Demo:** [View Live Site](https://amirhoseinba90.github.io/roastland-coffee-store/)  
🌐 **Designer Portfolio:** [amivo.ir](https://amivo.ir)

---

## ✨ Key Features

- **Dynamic Product Rendering:** Renders product cards dynamically from a structured data array in JavaScript without repeating HTML markup.
- **Category Filtering & Live Search:** Instant filtering by category (`Espresso`, `Pour-Over`, `Brewing Equipment`) and live search by product title or description.
- **Interactive Slide-over Cart:** Add items, adjust quantities, calculate totals automatically, and persist cart state in `localStorage`.
- **Golden Ratio Brew Calculator:** Calculates recommended coffee weight (grams) and water volume (ml) based on cup count and brewing method (`V60`, `French Press`, `Moka Pot`, `Espresso`).
- **Accessible Light & Dark Mode:** Designed with high-contrast color tokens (WCAG AA/AAA mindful) and saved theme preference.
- **Responsive Layout & Smooth Motion:** Adapts cleanly across mobile, tablet, and desktop screens with smooth hover states and scroll-reveal transitions.

---

## 🛠️ Tech Stack

- **HTML5** (Semantic structure with RTL support)
- **CSS3** (CSS Custom Properties, Grid, Flexbox, Smooth Transitions)
- **JavaScript (ES6+)** (DOM Manipulation, Event Delegation, `localStorage`, `IntersectionObserver`)
- **SVG Graphics** (Lightweight, crisp custom vector illustrations)

---

## 📂 Project Structure

```text
roastland-coffee-store/
├── index.html          # Main page markup and sections
├── css/
│   └── style.css       # Theme tokens, layout, responsive rules, and animations
├── js/
│   ├── products.js     # Product catalog data
│   └── app.js          # Filtering, search, cart state, theme switcher, and brew calculator
└── assets/
    └── images/         # Custom SVG product and hero illustrations

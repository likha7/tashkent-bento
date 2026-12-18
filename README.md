# Barakah Prep — Halal Meal Prep & Grocery Helper (UZ / RU / EN)

A lightweight, mobile-first, single-file web application (`index.html`) for planning fast daily 100% halal Uzbek and quick-prep meals, estimating grocery costs in **UZS**, syncing pantry inventory offline via `localStorage`, and finding nearby Tashkent markets with GPS and district fallback.

## Files in This Project
- **`index.html`** — Complete single-file mobile web app (no external JS/CSS libraries).
- **`presentation.html`** — Interactive 6-slide HTML presentation deck (`←` / `→` keyboard & button navigation).
- **`README.md`** — Project overview and handoff checklist.

## Key Features
- **Discover & Step-by-Step Cooking Mode**: Authentic 100% halal Uzbek & fast-prep dishes (Tashkent Lamb Palov, 15-Min Quick Lagman, Crispy Beef Somsa, Kazan Kebab, Mastava Rice Soup, 12-Min Shakshuka, Date & Qatiq Oats) with beginner-friendly steps, step photos (plus automatic inline SVG fallback), progress bar, and circular countdown timer.
- **AI Assistant ("What to Cook?")**: 2-column fridge checklist synced bidirectionally with Pantry, `% Match` meal recommendations, and an offline chat assistant supporting **UZ / RU / EN** queries.
- **UZS Grocery List & Pantry Memory**: Live estimated cost bar in **UZS** (`so'm` / `сум`), one-tap **Bought → Pantry (In Stock)** persistence in `localStorage`, plus **Mark as Used** and **Re-add to List**.
- **Tashkent GPS Markets**: Real Tashkent coordinates for **Chorsu Bazaar**, **Korzinka**, **Havas**, and **Makro**, Haversine distance & walking time calculation, live GPS (`navigator.geolocation`), Tashkent district fallback selector, and **Start Live Navigation** route preview.
- **UZ / RU / EN Switcher**: Instant trilingual UI switcher saved in `localStorage`.

## Quick Start
Open `index.html` directly in any modern browser (Chrome, Safari, Edge) — no build step or server required. Open `presentation.html` to view the 6-slide project deck.

---

## My handoff

- **App:** Barakah Prep — Halal Meal Prep & Grocery Helper (UZ / RU / EN)
- **Who uses it & what they do:** Busy students and home cooks in Uzbekistan who plan 3 fast daily halal meals, track what is in their pantry vs. already used, estimate grocery costs in UZS, and find nearby Tashkent markets.
- **Check 1 (Grocery List → Pantry Persistence in UZS):**
  - **Action:** Open `index.html`, click **Tashkent Lamb Palov (Osh)** on **Discover**, tap **Add Ingredients to List**, switch to the **List** tab, check an unchecked ingredient (e.g., *Yellow Carrots — 5 000 UZS*) as **Bought**, then open **Pantry** and refresh the page (`Cmd+R` / `F5`).
  - **Expected:** The recipe's ingredients appear in **List** with the terracotta **Total Estimated Cost** bar updating live in UZS; checking an item marks it **Bought** and moves it into **Pantry → Bought (In Stock)**, and both the list state and Pantry count persist after page reload.
  - **Observed:** Confirmed in `index.html` — `addRecipeIngredientsToList()` adds missing ingredients and recalculates the UZS total live (`formatPrice()`), `toggleGroceryBought()` moves checked items into `state.pantryInStock` and writes to `localStorage` (`barakah_halal_uzbek_v3`), and reloading restores the exact in-stock items and counts.
- **Check 2 (UZ/RU/EN Switcher + What to Cook? + Tashkent GPS / Area Selector):**
  - **Action:** Tap **UZ**, **RU**, and **EN** in the top bar; open **AI Assistant (What to Cook?)**, toggle fridge ingredients or ask *"What can I cook?"* / *"Nima pishirsam bo'ladi?"* / *"Что приготовить?"*; then open **GPS Map (Markets)**, click **Locate Me (GPS)** or choose a Tashkent district (e.g., *Mirobod (Oybek)* or *Chorsu / Eski Shahar*), and tap **Start Live Navigation**.
  - **Expected:** All UI labels, tabs, recipes, UZS currency labels (`so'm` / `сум` / `UZS`), and offline chat replies switch language immediately and persist across refresh; matching dishes show live `% Match` scores; and Tashkent stores (**Chorsu Bazaar**, **Korzinka**, **Havas**, **Makro**) sort nearest-first using Haversine distances with an active route line and navigation banner.
  - **Observed:** Confirmed in `index.html` — `applyLanguageUI()` translates the entire interface and chat prompts across UZ/RU/EN, `getRecipeMatch()` ranks matching dishes by `% Match` synced with Pantry, and `getMarketsWithDistance()` computes Haversine km & walk times from live GPS or the selected Tashkent area, sorting stores nearest-first and plotting the dashed route on the map.
- **Left out on purpose:** Live paid AI API, real-time supermarket inventory/prices, and backend user accounts (kept as a lightweight single-file app with `localStorage`).
- **Agent used:** Antigravity.

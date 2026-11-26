# 🍱 Tashkent Bento & Budget — AI Dorm Kitchen Manager

A clean, mobile-first, AI-powered personal meal planner and dormitory kitchen manager built specifically for living, studying, and teaching on a student budget in **Tashkent, Uzbekistan**.

---

## 💡 Why I Created This Project

Managing daily meals as a busy **university student, Machine Learning student, and teacher** living in a Tashkent student dormitory comes with very specific real-world constraints that generic meal-planning apps ignore:

1. **Tight Weekday Schedule (Leave Home by 1:30 PM, Back at 9:30 PM):**
   - On **Mon–Fri**, I only have time to cook in the morning until **12:45 PM** before leaving at **1:30 PM** (teaching at 2:00 PM on Tue/Thu, or commuting 30 mins to my ML course at 2:30 PM on Mon/Wed/Fri), followed by a 50-minute commute to university (classes **5:40 PM – 8:40 PM**) and returning home at **9:30 PM**.
   - Total active weekday cooking across **Breakfast + Home Lunch + Take-Away Dinner** must stay under **40–50 minutes**.
2. **Strict "Notebook-Safe" Backpack Rule:**
   - I carry my laptop, notebooks, and electronics in the same backpack. **Soups, broths, or liquid-heavy dishes can never be packed for weekday university dinners.**
   - Every weekday take-away dinner is strictly **100% Leak-Proof / Dry-Pack** (e.g., toasted lavash wraps, pan-seared chicken & rice/grechka bowls, dry-tossed chuchvara, potato & egg hash) while soups and 2–3 hour slow-cooked kazan stews (*Tovuq Sho‘rva*, *Mastava*, *Dimlama*, *Loviya*) are strictly **Dorm/Home-Only**.
3. **Real Dormitory Kitchen Constraints:**
   - Equipment is limited to **1 frying pan (skovorodka)**, **1 kazan**, a **shared oven (duxovka)**, and a **microwave**.
   - A **small shared dorm fridge** means no huge bulk groceries—only compact, fast-turnover Korzinka/bazaar packs and quick *polufabrikaty* (frozen barak/chuchvara, pelmeni, sausages, eggs, lavash, 1L Lactel milk).
4. **Tashkent Student Budget (~$100/month → 300,000 UZS/week):**
   - Built around real **Korzinka / local bazaar prices in UZS** (chicken fillet ~40,000 UZS/kg, Lactel milk ~15,500 UZS/L, eggs ~18,000 UZS/10pcs, potatoes ~4,500 UZS/kg, grechka ~10,500 UZS/900g) and nearby Tashkent street/fast-food options (**30k Street Hot-Dog**, **12k Tandir Somsa**, **Evos Roll/Shaurma**, **CTR Chicken**).
5. **Zero Food Waste with Fractional Fridge Memory:**
   - Instead of recommending recipes with ingredients I don't own, the app tracks exact fractional remainders (e.g., `1.0 L Lactel Milk` → use `0.4 L` → `0.6 L left`) and automatically subtracts what is already in my fridge from my **Sunday Korzinka Bazarlik** list.

---

## 📸 App Screenshots

### 1. My Day (3 Meals)
Clean 3-meal daily view (**Breakfast**, **Home Lunch before 1:30 PM**, and **Leak-Proof Uni Dinner**) with total active cooking time, a *"Woke up late (skip breakfast)"* toggle, and one-tap **Cooked (Deduct Ingredients)** buttons.

![My Day 3-Meal View](docs/screenshots/my-day.png)

### 2. Full-Screen Visual Cooking Mode
Tapping any meal opens a dedicated full-screen Cooking Mode page with a **sticky countdown timer**, cover dish photography, live **`In Fridge` / `Missing`** ingredient badges, **visual step-by-step cards** (with custom SVG cooking-action fallbacks so no broken images ever appear), and a bottom **Cooked (Deduct Ingredients from Fridge)** bar.

![Full-Screen Visual Cooking Mode](docs/screenshots/cooking-mode.png)

### 3. Week & Sunday Korzinka Bazarlik
Write your week's reality in plain text (e.g., *"Eating out Saturday, Tuesday buying 30k hot-dog, already have Olivie for 2 days"*), generate a 7-day 3-meal plan under **300,000 UZS/week**, see **only the missing ingredients** you need to buy at Korzinka, and move them straight into your fridge with one tap (**Bought Everything → Add to My Fridge**).

![Week and Sunday Korzinka Bazarlik](docs/screenshots/sunday-bazarlik.png)

### 4. My Dorm Fridge & Strict "Cook From My Fridge Only"
Tracks exact fractional quantities (`Lactel Milk: 0.6 L`, `Eggs: 6 pcs`, `Frozen Chuchvara: 1 pack`) with natural-language AI updates (e.g., *"Used 0.4L milk"* or *"Bought 1kg potatoes and lavash"*) and shows **ONLY 100%-match recipes** you can cook right now using strictly what is inside your fridge.

![My Dorm Fridge and 100% Match Recipes](docs/screenshots/dorm-fridge.png)

---

## ✨ Key Features

- **Minimal 3-Tab Navigation:** `My Day (3 Meals)`, `Week & Sunday Bazarlik`, and `My Dorm Fridge` — responsive desktop top tabs and mobile bottom bar.
- **40 Pre-Loaded Tashkent Dorm Recipes:**
  - 6 quick dorm breakfasts (5–9 min)
  - 6 home lunches before 1:30 PM (12–15 min)
  - 22 leak-proof backpack dinners (≤ 20 min, including 4 ultra-fast **10-Min Lazy / Polufabrikat** meals)
  - 6 weekend kazan slow-cook soups & stews (2–3 hr simmer)
- **Gemini 2.5 Flash AI + Smart Offline Fallback:**
  - Connect your own free Google AI Studio **Gemini API Key** (`gemini-2.5-flash`) directly in Settings (`⚙️`) — saved strictly in your browser's `localStorage` so it never leaks to GitHub.
  - Works immediately even without an API key via a built-in rule-based smart fallback parser.
- **Compact Header Budget Tracker (`300,000 UZS/week`):**
  - Always visible in the header (`Spent: X / 300,000 UZS`) with quick **+ Outside Food** logging (`Street Hot-Dog 30k`, `Tandir Somsa 12k`, `Evos 28k`, `CTR Chicken 32k`, or custom UZS).
- **Multi-Device Sync & Mobile PWA:**
  - Installable on iOS/Android home screens (`manifest.json` + service worker).
  - Sync your fridge, 7-day plan, and budget between phone and laptop using **Firebase Firestore**, **Supabase**, or a zero-setup **1-Click Copy/Paste Sync Backup Code (`TBB1:...`)**.

---

## 🛠️ Tech Stack

- **Frontend:** React 19, Vite 6, Tailwind CSS v4, Lucide React
- **AI Engine:** Google Gemini API (`gemini-2.5-flash` via browser REST + structured JSON output) with local fallback engine
- **Persistence & Sync:** Browser `localStorage`, optional Firebase Firestore / Supabase REST sync, Base64 backup codes
- **PWA:** Web App Manifest (`public/manifest.json`) & Service Worker (`public/sw.js`)

---

## 🚀 Getting Started Locally

```bash
# 1. Clone the repository
git clone https://github.com/<your-username>/<your-repo-name>.git
cd <your-repo-name>

# 2. Install dependencies
npm install

# 3. Run the development server
npm run dev
```

Open **http://localhost:5173/** in your browser.

### Optional: Enable Gemini 2.5 Flash AI
1. Click the **Settings (`⚙️`)** icon in the top-right corner.
2. Paste your Google AI Studio Gemini API Key and click **Save Settings**.
3. Your key is stored **only in your browser's `localStorage`** and never committed to git.

### Build for Production

```bash
npm run build
npm run preview
```

---

## 📁 Project Structure

```text
├── public/
│   ├── manifest.json          # PWA manifest for phone home screen install
│   ├── icon.svg               # App icon
│   └── sw.js                  # Lightweight PWA service worker
├── docs/screenshots/          # README screenshots
├── src/
│   ├── data/
│   │   ├── ingredients.js     # Korzinka/bazaar UZS catalog & outside food prices
│   │   └── recipes.js         # 40 dorm-tailored recipes (3 meals + slow-cook)
│   ├── utils/
│   │   ├── planner.js         # 3-meal planner, <=50m cap, fridge matching & deduction
│   │   ├── geminiService.js   # Gemini 2.5 Flash REST client + smart fallback parser
│   │   ├── cloudSync.js       # Firebase Firestore, Supabase & TBB1 backup codes
│   │   └── recipeVisuals.js   # Dish & step visual matcher
│   ├── components/
│   │   ├── MyDayView.jsx          # Tab 1: My Day (3 Meals)
│   │   ├── WeekBazarlikView.jsx   # Tab 2: Sunday Korzinka Bazarlik & 7-Day Overview
│   │   ├── MyDormFridgeView.jsx   # Tab 3: Fractional Fridge & 100%-Match Recipes
│   │   ├── CookingModePage.jsx    # Full-screen Visual Cooking Mode + sticky timer
│   │   ├── SmartCookingImage.jsx  # Resilient food photo + custom SVG action fallback
│   │   ├── BudgetModal.jsx        # Compact 300k UZS budget & outside food logger
│   │   └── SettingsModal.jsx      # Gemini API Key & Multi-Device Sync settings
│   └── App.jsx
└── .gitignore
```

// Realistic Tashkent Korzinka / Bazaar / Havas prices in UZS
// Monthly budget: $100 (~1,200,000 UZS) -> 300,000 UZS/week
// Sized for a SMALL SHARED DORM FRIDGE (compact, fast-turnover packs)

export const WEEKLY_BUDGET_TOTAL = 300000
export const WEEKLY_GROCERY_BUDGET = 235000
export const WEEKLY_TREATS_BUDGET = 65000

export const DORM_EQUIPMENT = [
  { id: 'pan', label: 'Frying Pan (Skovorodka)', icon: '🍳' },
  { id: 'kazan', label: 'Kazan', icon: '🥘' },
  { id: 'oven', label: 'Shared Oven (Duxovka)', icon: '🔥' },
  { id: 'microwave', label: 'Microwave (Mikrovalnovka)', icon: '⚡' },
]

export const OUTSIDE_FOOD_OPTIONS = [
  { id: 'hotdog', label: 'Street Hot-Dog', costUZS: 30000, rangeLabel: '30,000 UZS', emoji: '🌭', note: 'Nearby street stand' },
  { id: 'somsa', label: 'Tandir Somsa', costUZS: 12000, rangeLabel: '10k–15k UZS', emoji: '🥟', note: 'Local tandir (1–2 pcs)' },
  { id: 'evos', label: 'Evos Roll / Shaurma', costUZS: 28000, rangeLabel: '19k–34k UZS', emoji: '🌯', note: 'Evos fast food' },
  { id: 'ctr', label: 'CTR Chicken', costUZS: 32000, rangeLabel: '20k–45k UZS', emoji: '🍗', note: 'CTR Chicken combo' },
]

export const INGREDIENTS = {
  chicken_fillet: { id: 'chicken_fillet', name: 'Chicken Fillet', uzName: 'Tovuq filesi', unit: 'kg', pricePerUnit: 40000, minBuyStep: 0.25, maxDormBuy: 0.75, category: 'Meat & Eggs', marketHint: 'Korzinka (~40,000/kg)', matcherTag: 'chicken' },
  chicken_drumsticks: { id: 'chicken_drumsticks', name: 'Chicken Drumsticks', uzName: 'Tovuq oyog‘i', unit: 'kg', pricePerUnit: 38000, minBuyStep: 0.5, maxDormBuy: 1.0, category: 'Meat & Eggs', marketHint: 'Korzinka / Bazaar (~38,000/kg)', matcherTag: 'chicken' },
  eggs: { id: 'eggs', name: 'Eggs', uzName: 'Tuxum', unit: 'pcs', pricePerUnit: 1800, minBuyStep: 1, maxDormBuy: 10, category: 'Meat & Eggs', marketHint: 'Korzinka (~18,000 / 10 pcs)', matcherTag: 'eggs' },
  sausages: { id: 'sausages', name: 'Sausages (Sosiski)', uzName: 'Sosiska', unit: 'pack', pricePerUnit: 22000, minBuyStep: 0.5, maxDormBuy: 1, category: 'Polufabrikaty & Quick', marketHint: 'Korzinka small pack (~22,000)', matcherTag: 'sausages' },
  chuchvara: { id: 'chuchvara', name: 'Frozen Barak / Chuchvara', uzName: 'Muzlatilgan chuchvara', unit: 'pack', pricePerUnit: 24000, minBuyStep: 0.5, maxDormBuy: 1, category: 'Polufabrikaty & Quick', marketHint: 'Korzinka freezer (~24,000/pack)', matcherTag: 'polufabrikat' },
  pelmeni: { id: 'pelmeni', name: 'Frozen Pelmeni', uzName: 'Pelmeni', unit: 'pack', pricePerUnit: 24000, minBuyStep: 0.5, maxDormBuy: 1, category: 'Polufabrikaty & Quick', marketHint: 'Korzinka freezer (~24,000/pack)', matcherTag: 'polufabrikat' },
  milk: { id: 'milk', name: 'Lactel Milk', uzName: 'Lactel sut', unit: 'L', pricePerUnit: 15500, minBuyStep: 0.5, maxDormBuy: 1, category: 'Dairy & Pantry', marketHint: 'Korzinka (~15,500 / 1L)', matcherTag: 'milk' },
  potatoes: { id: 'potatoes', name: 'Potatoes', uzName: 'Kartoshka', unit: 'kg', pricePerUnit: 4500, minBuyStep: 0.5, maxDormBuy: 1.5, category: 'Produce', marketHint: 'Korzinka (~4,500/kg)', matcherTag: 'potatoes' },
  rice: { id: 'rice', name: 'Rice (Alanga / Lazer)', uzName: 'Guruch', unit: 'kg', pricePerUnit: 16500, minBuyStep: 0.25, maxDormBuy: 1, category: 'Grains & Bread', marketHint: 'Korzinka (~14k–19k/kg)', matcherTag: 'rice' },
  buckwheat: { id: 'buckwheat', name: 'Buckwheat (Grechka)', uzName: 'Grechka', unit: 'kg', pricePerUnit: 11500, minBuyStep: 0.25, maxDormBuy: 0.9, category: 'Grains & Bread', marketHint: 'Korzinka (~10,500 / 900g)', matcherTag: 'buckwheat' },
  oats: { id: 'oats', name: 'Rolled Oats (Gercules)', uzName: 'Suli yormasi', unit: 'kg', pricePerUnit: 11000, minBuyStep: 0.25, maxDormBuy: 0.5, category: 'Grains & Bread', marketHint: 'Korzinka (~11,000/kg)', matcherTag: 'oats' },
  pasta: { id: 'pasta', name: 'Pasta / Noodles', uzName: 'Makaron', unit: 'kg', pricePerUnit: 12000, minBuyStep: 0.25, maxDormBuy: 0.8, category: 'Grains & Bread', marketHint: 'Korzinka (~12,000/kg)', matcherTag: 'pasta' },
  lavash: { id: 'lavash', name: 'Lavash Flatbread', uzName: 'Yupqa lavash', unit: 'pack', pricePerUnit: 9000, minBuyStep: 0.5, maxDormBuy: 1, category: 'Grains & Bread', marketHint: 'Korzinka (~9,000/pack)', matcherTag: 'lavash' },
  bread_non: { id: 'bread_non', name: 'Tashkent Non / Toast Bread', uzName: 'Non / Baton', unit: 'pcs', pricePerUnit: 5000, minBuyStep: 1, maxDormBuy: 2, category: 'Grains & Bread', marketHint: 'Neighborhood Tandir', matcherTag: 'bread' },
  carrots: { id: 'carrots', name: 'Carrots', uzName: 'Sabzi', unit: 'kg', pricePerUnit: 5000, minBuyStep: 0.25, maxDormBuy: 0.75, category: 'Produce', marketHint: 'Korzinka / Bazaar (~5,000/kg)', matcherTag: 'carrots' },
  onions: { id: 'onions', name: 'Yellow Onions', uzName: 'Piyoz', unit: 'kg', pricePerUnit: 4500, minBuyStep: 0.25, maxDormBuy: 0.75, category: 'Produce', marketHint: 'Korzinka / Bazaar (~4,500/kg)', matcherTag: 'onions' },
  cabbage: { id: 'cabbage', name: 'White Cabbage (Small Head)', uzName: 'Karam', unit: 'kg', pricePerUnit: 4000, minBuyStep: 0.5, maxDormBuy: 1, category: 'Produce', marketHint: 'Small head (~4,000/kg)', matcherTag: 'cabbage' },
  seasonal_veggies: { id: 'seasonal_veggies', name: 'Tomatoes / Cucumbers / Greens', uzName: 'Pomidor, bodring, ko‘kat', unit: 'kg', pricePerUnit: 14000, minBuyStep: 0.25, maxDormBuy: 0.75, category: 'Produce', marketHint: 'Small fresh batch', matcherTag: 'veggies' },
  cheese: { id: 'cheese', name: 'Hard Cheese (Small Pack)', uzName: 'Pishloq', unit: 'kg', pricePerUnit: 88000, minBuyStep: 0.1, maxDormBuy: 0.2, category: 'Dairy & Pantry', marketHint: 'Korzinka 150–200g pack', matcherTag: 'cheese' },
  tvorog: { id: 'tvorog', name: 'Tvorog (Small Pack)', uzName: 'Tvorog', unit: 'kg', pricePerUnit: 28000, minBuyStep: 0.2, maxDormBuy: 0.4, category: 'Dairy & Pantry', marketHint: 'Korzinka 200g pack', matcherTag: 'cheese' },
  beans: { id: 'beans', name: 'White Beans / Red Lentils', uzName: 'Loviya / Yasmiq', unit: 'kg', pricePerUnit: 22000, minBuyStep: 0.25, maxDormBuy: 0.5, category: 'Grains & Bread', marketHint: 'Dry shelf-stable (~22,000/kg)', matcherTag: 'beans' },
  pantry_basics: { id: 'pantry_basics', name: 'Oil, Soy Sauce, Tomato Paste & Spices', uzName: 'Yog‘, zira, sous, tomat', unit: 'week', pricePerUnit: 12000, minBuyStep: 1, maxDormBuy: 1, category: 'Dairy & Pantry', marketHint: 'Shared dorm shelf pantry share', matcherTag: 'pantry' },
}

export const DAILY_SNACKS = [
  { id: 'snack-apples-honeycake', name: '2 Crisp Tashkent Apples + Mini Medovik Slice', type: 'Fruit & Cake', costUZS: 10000, where: 'Bazaar + local bakery', energyNote: 'Steady glucose boost before 5:40 PM lecture' },
  { id: 'snack-banana-halva', name: '1 Banana + Sunflower Halva Bar', type: 'Fruit & Sweet', costUZS: 8000, where: 'Korzinka / shop', energyNote: 'Zero mess in backpack' },
  { id: 'snack-tangerines-napoleon', name: '2 Tangerines + Mini Napoleon Pastry', type: 'Fruit & Cake', costUZS: 10500, where: 'Korzinka bakery', energyNote: 'Refreshes after 50-min uni commute' },
  { id: 'snack-vatrushka-apple', name: 'Sweet Tvorog Vatrushka + 1 Red Apple', type: 'Pastry & Fruit', costUZS: 9000, where: 'Neighborhood bakery', energyNote: 'Keeps you full until 9:30 PM' },
  { id: 'snack-chakchak-pear', name: 'Honey Chak-Chak Pack + Juicy Pear', type: 'Local Sweet & Fruit', costUZS: 9500, where: 'Korzinka', energyNote: 'Compact dry-pack energy' },
  { id: 'snack-darkchoc-apple', name: 'Dark Chocolate Squares + Sliced Apple', type: 'Sweet & Fruit', costUZS: 8500, where: 'Korzinka / Havas', energyNote: 'Brain fuel for evening seminar' },
  { id: 'snack-grapes-biscuit', name: 'Sweet Uzbek Grapes (250g) + Butter Biscuit', type: 'Fruit & Treat', costUZS: 8500, where: 'Bazaar + Korzinka', energyNote: 'Instant pick-me-up' },
]

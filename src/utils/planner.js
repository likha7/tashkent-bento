import { INGREDIENTS, DAILY_SNACKS } from '../data/ingredients.js'
import {
  ALL_RECIPES,
  BACKPACK_RECIPES,
  LAZY_RECIPES,
  SLOWCOOK_RECIPES,
  BREAKFAST_RECIPES,
  HOME_LUNCH_RECIPES,
} from '../data/recipes.js'

export const WEEK_DAYS = [
  { key: 'mon', short: 'Mon', name: 'Monday', isWeekend: false, scheduleLabel: 'ML Course 2:30 PM → Uni 5:40–8:40 PM', leaveBy: '1:30 PM', cookBy: '12:45 PM', commuteNote: '30m to ML + 50m to Uni • Home 9:30 PM' },
  { key: 'tue', short: 'Tue', name: 'Tuesday', isWeekend: false, scheduleLabel: 'Teaching 2:00 PM → Uni 5:40–8:40 PM', leaveBy: '1:30 PM', cookBy: '12:45 PM', commuteNote: 'Teach 2:00 PM + 50m to Uni • Home 9:30 PM' },
  { key: 'wed', short: 'Wed', name: 'Wednesday', isWeekend: false, scheduleLabel: 'ML Course 2:30 PM → Uni 5:40–8:40 PM', leaveBy: '1:30 PM', cookBy: '12:45 PM', commuteNote: '30m to ML + 50m to Uni • Home 9:30 PM' },
  { key: 'thu', short: 'Thu', name: 'Thursday', isWeekend: false, scheduleLabel: 'Teaching 2:00 PM → Uni 5:40–8:40 PM', leaveBy: '1:30 PM', cookBy: '12:45 PM', commuteNote: 'Teach 2:00 PM + 50m to Uni • Home 9:30 PM' },
  { key: 'fri', short: 'Fri', name: 'Friday', isWeekend: false, scheduleLabel: 'ML Course 2:30 PM → Uni 5:40–8:40 PM', leaveBy: '1:30 PM', cookBy: '12:45 PM', commuteNote: '30m to ML + 50m to Uni • Home 9:30 PM' },
  { key: 'sat', short: 'Sat', name: 'Saturday', isWeekend: true, scheduleLabel: 'Weekend Slow-Cook Day (Kazan 2–3 hr Simmer)', leaveBy: 'At Dorm', cookBy: 'Flexible', commuteNote: 'Simmer 2–3 servings in dorm kazan' },
  { key: 'sun', short: 'Sun', name: 'Sunday', isWeekend: true, scheduleLabel: 'Dorm Rest + Slow-Cook Leftovers & Sunday Bazarlik', leaveBy: 'At Dorm', cookBy: 'Flexible', commuteNote: 'Enjoy leftovers + Korzinka Bazarlik' },
]

export function formatUZS(amount) {
  return `${Math.round(amount).toLocaleString('en-US')} UZS`
}

export function getRecipeById(id) {
  return ALL_RECIPES.find((r) => r.id === id) || null
}

export function getSnackById(id) {
  return DAILY_SNACKS.find((s) => s.id === id) || DAILY_SNACKS[0]
}

export function estimateRecipeCost(recipe) {
  if (!recipe) return 0
  return recipe.ingredients.reduce((sum, item) => {
    const ing = INGREDIENTS[item.id]
    if (!ing) return sum
    return sum + ing.pricePerUnit * item.qty
  }, 0)
}

export function isRecipeDisliked(recipe, dislikes = []) {
  if (!recipe || !dislikes || dislikes.length === 0) return false
  const lowerDislikes = dislikes.map((d) => String(d).toLowerCase().trim()).filter(Boolean)
  if (lowerDislikes.includes(recipe.id.toLowerCase())) return true
  const searchable = [
    recipe.name,
    recipe.mainCarb,
    recipe.flavorProfile,
    ...recipe.ingredients.map((i) => INGREDIENTS[i.id]?.name || i.id),
    ...recipe.ingredients.map((i) => INGREDIENTS[i.id]?.uzName || ''),
  ].join(' ').toLowerCase()
  return lowerDislikes.some((term) => term.length >= 3 && searchable.includes(term))
}

export function getDayActiveCookMinutes(dayPlan) {
  if (!dayPlan) return 0
  const mode = dayPlan.dayMode || 'normal'
  if (mode === 'outside' || mode === 'leftover') return 0
  const bf = dayPlan.breakfastId ? getRecipeById(dayPlan.breakfastId) : null
  const lunch = dayPlan.homeLunchId ? getRecipeById(dayPlan.homeLunchId) : null
  const dinner = dayPlan.dinnerId ? getRecipeById(dayPlan.dinnerId) : null
  const bfMins = mode === 'brunch' ? 0 : bf?.prepMinutes || 0
  const lunchMins = dayPlan.isSlowCookLeftover ? 3 : lunch?.prepMinutes || 0
  const dinnerMins = dinner?.prepMinutes || 0
  return bfMins + lunchMins + dinnerMins
}

function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)]
}

export function generateWeeklyPlan(cookedHistoryIds = [], options = {}) {
  const { dislikes = [] } = options
  const usedDinnerIds = new Set()
  const recentSet = new Set(cookedHistoryIds.slice(-6))
  const backpackPool = BACKPACK_RECIPES.filter((r) => !isRecipeDisliked(r, dislikes)).length >= 5
    ? BACKPACK_RECIPES.filter((r) => !isRecipeDisliked(r, dislikes))
    : BACKPACK_RECIPES
  const slowPool = SLOWCOOK_RECIPES.filter((r) => !isRecipeDisliked(r, dislikes)).length >= 1
    ? SLOWCOOK_RECIPES.filter((r) => !isRecipeDisliked(r, dislikes))
    : SLOWCOOK_RECIPES
  const bfPool = BREAKFAST_RECIPES.filter((r) => !isRecipeDisliked(r, dislikes)).length >= 2
    ? BREAKFAST_RECIPES.filter((r) => !isRecipeDisliked(r, dislikes))
    : BREAKFAST_RECIPES
  const lunchPool = HOME_LUNCH_RECIPES.filter((r) => !isRecipeDisliked(r, dislikes)).length >= 2
    ? HOME_LUNCH_RECIPES.filter((r) => !isRecipeDisliked(r, dislikes))
    : HOME_LUNCH_RECIPES

  const days = []
  let prevCarb = null

  for (let i = 0; i < 5; i++) {
    let dinnerCandidates = backpackPool.filter(
      (r) => r.leakProof && r.prepMinutes <= 20 && !usedDinnerIds.has(r.id) && r.mainCarb !== prevCarb
    )
    const fresh = dinnerCandidates.filter((r) => !recentSet.has(r.id))
    if (fresh.length > 0) dinnerCandidates = fresh
    if (dinnerCandidates.length === 0) dinnerCandidates = backpackPool.filter((r) => r.leakProof && !usedDinnerIds.has(r.id))
    const chosenDinner = pickRandom(dinnerCandidates)
    usedDinnerIds.add(chosenDinner.id)
    prevCarb = chosenDinner.mainCarb

    const chosenBreakfast = bfPool[i % bfPool.length]
    const remainingBudget = 50 - chosenDinner.prepMinutes - chosenBreakfast.prepMinutes
    let lunchCandidates = lunchPool.filter((l) => l.prepMinutes <= remainingBudget && l.mainCarb !== chosenDinner.mainCarb)
    if (lunchCandidates.length === 0) lunchCandidates = lunchPool.filter((l) => l.prepMinutes <= remainingBudget)
    if (lunchCandidates.length === 0) lunchCandidates = lunchPool
    const chosenLunch = lunchCandidates[i % lunchCandidates.length]

    days.push({
      dayKey: WEEK_DAYS[i].key,
      breakfastId: chosenBreakfast.id,
      homeLunchId: chosenLunch.id,
      dinnerId: chosenDinner.id,
      snackId: DAILY_SNACKS[i % DAILY_SNACKS.length].id,
      isSlowCookLeftover: false,
      dayMode: 'normal',
      outsideNote: null,
      outsideCostUZS: 0,
      leftoverLabel: null,
    })
  }

  let slowCandidates = slowPool.filter((r) => !recentSet.has(r.id) && r.mainCarb !== prevCarb)
  if (slowCandidates.length === 0) slowCandidates = slowPool
  const weekendSlowCook = pickRandom(slowCandidates)

  let sunCandidates = backpackPool.filter((r) => !usedDinnerIds.has(r.id) && r.mainCarb !== weekendSlowCook.mainCarb)
  if (sunCandidates.length === 0) sunCandidates = backpackPool.filter((r) => !usedDinnerIds.has(r.id))
  const sunDinner = pickRandom(sunCandidates)

  days.push({
    dayKey: 'sat',
    breakfastId: bfPool[5 % bfPool.length].id,
    homeLunchId: null,
    dinnerId: weekendSlowCook.id,
    snackId: DAILY_SNACKS[5 % DAILY_SNACKS.length].id,
    isSlowCookLeftover: false,
    dayMode: 'normal',
    outsideNote: null,
    outsideCostUZS: 0,
    leftoverLabel: null,
  })

  days.push({
    dayKey: 'sun',
    breakfastId: bfPool[0].id,
    homeLunchId: weekendSlowCook.id,
    dinnerId: sunDinner.id,
    snackId: DAILY_SNACKS[6 % DAILY_SNACKS.length].id,
    isSlowCookLeftover: true,
    dayMode: 'normal',
    outsideNote: null,
    outsideCostUZS: 0,
    leftoverLabel: null,
  })

  return { generatedAt: new Date().toISOString(), days }
}

export function swapDayDish(plan, dayIndex, slot = 'dinner', cookedHistoryIds = [], dislikes = []) {
  const nextDays = plan.days.map((d) => ({ ...d }))
  const currentDay = nextDays[dayIndex]
  const usedDinnerIds = new Set(nextDays.map((d) => d.dinnerId))
  const recentSet = new Set(cookedHistoryIds.slice(-5))

  if (slot === 'breakfast') {
    const options = BREAKFAST_RECIPES.filter((r) => r.id !== currentDay.breakfastId && !isRecipeDisliked(r, dislikes))
    if (options.length > 0) currentDay.breakfastId = pickRandom(options).id
    return { ...plan, days: nextDays }
  }
  if (slot === 'homeLunch') {
    const dinner = getRecipeById(currentDay.dinnerId)
    const bf = getRecipeById(currentDay.breakfastId)
    const maxLunchMins = dayIndex < 5 ? 50 - (dinner?.prepMinutes || 18) - (bf?.prepMinutes || 8) : 30
    let options = HOME_LUNCH_RECIPES.filter((r) => r.id !== currentDay.homeLunchId && r.prepMinutes <= maxLunchMins && !isRecipeDisliked(r, dislikes))
    if (options.length === 0) options = HOME_LUNCH_RECIPES.filter((r) => r.id !== currentDay.homeLunchId)
    if (options.length > 0) {
      currentDay.homeLunchId = pickRandom(options).id
      currentDay.isSlowCookLeftover = false
    }
    return { ...plan, days: nextDays }
  }
  if (slot === 'lazy') {
    const options = LAZY_RECIPES.filter((r) => r.id !== currentDay.dinnerId && !isRecipeDisliked(r, dislikes))
    currentDay.dinnerId = (options.length > 0 ? pickRandom(options) : pickRandom(LAZY_RECIPES)).id
    currentDay.dayMode = 'lazy'
    return { ...plan, days: nextDays }
  }
  if (dayIndex === 5) {
    const options = SLOWCOOK_RECIPES.filter((r) => r.id !== currentDay.dinnerId && !isRecipeDisliked(r, dislikes))
    if (options.length > 0) {
      const chosen = pickRandom(options)
      nextDays[5].dinnerId = chosen.id
      nextDays[6].homeLunchId = chosen.id
      nextDays[6].isSlowCookLeftover = true
    }
    return { ...plan, days: nextDays }
  }

  const prevCarb = dayIndex > 0 ? getRecipeById(nextDays[dayIndex - 1].dinnerId)?.mainCarb : null
  const nextCarb = dayIndex < 6 ? getRecipeById(nextDays[dayIndex + 1].dinnerId)?.mainCarb : null
  const pool = BACKPACK_RECIPES.filter((r) => !isRecipeDisliked(r, dislikes))
  let candidates = pool.filter((r) => r.leakProof && r.prepMinutes <= 20 && r.id !== currentDay.dinnerId && !usedDinnerIds.has(r.id) && r.mainCarb !== prevCarb && r.mainCarb !== nextCarb)
  const fresh = candidates.filter((r) => !recentSet.has(r.id))
  if (fresh.length > 0) candidates = fresh
  if (candidates.length === 0) candidates = pool.filter((r) => r.leakProof && r.prepMinutes <= 20 && r.id !== currentDay.dinnerId && r.mainCarb !== prevCarb)
  if (candidates.length > 0) currentDay.dinnerId = pickRandom(candidates).id
  return { ...plan, days: nextDays }
}

export function consolidateGroceries(plan) {
  const totals = {}
  const addRecipeIngredients = (recipeId) => {
    const recipe = getRecipeById(recipeId)
    if (!recipe) return
    recipe.ingredients.forEach(({ id, qty }) => {
      totals[id] = (totals[id] || 0) + qty
    })
  }
  plan.days.forEach((day, idx) => {
    const mode = day.dayMode || 'normal'
    if (mode === 'outside' || mode === 'leftover') return
    if (day.breakfastId && mode !== 'brunch') addRecipeIngredients(day.breakfastId)
    if (day.homeLunchId && !(idx === 6 && day.isSlowCookLeftover)) addRecipeIngredients(day.homeLunchId)
    if (day.dinnerId) addRecipeIngredients(day.dinnerId)
  })
  totals.pantry_basics = 1

  const items = Object.entries(totals)
    .map(([id, rawQty]) => {
      const ing = INGREDIENTS[id]
      if (!ing) return null
      const roundedQty = ing.unit === 'pcs' || ing.unit === 'week'
        ? Math.ceil(rawQty)
        : Math.max(ing.minBuyStep, Math.ceil(rawQty / ing.minBuyStep) * ing.minBuyStep)
      return {
        id,
        name: ing.name,
        uzName: ing.uzName,
        category: ing.category,
        marketHint: ing.marketHint,
        unit: ing.unit,
        qty: Number(roundedQty.toFixed(2)),
        pricePerUnit: ing.pricePerUnit,
        estimatedCost: Math.round(roundedQty * ing.pricePerUnit),
      }
    })
    .filter(Boolean)
    .sort((a, b) => a.category.localeCompare(b.category) || b.estimatedCost - a.estimatedCost)

  const treatsTotal = plan.days.reduce((sum, day) => sum + (getSnackById(day.snackId)?.costUZS || 0), 0)
  const outsideTotal = plan.days.reduce((sum, day) => sum + (day.outsideCostUZS || 0), 0)
  const groceriesTotal = items.reduce((sum, item) => sum + item.estimatedCost, 0)
  return { items, groceriesTotal, treatsTotal, outsideTotal, grandTotal: groceriesTotal + treatsTotal + outsideTotal }
}

export function formatQty(qty, unit) {
  if (unit === 'kg') return qty < 1 ? `${Math.round(qty * 1000)} g` : `${qty} kg`
  if (unit === 'L') return qty < 1 ? `${Math.round(qty * 1000)} ml` : `${qty} L`
  if (unit === 'pcs') return `${qty} pcs`
  if (unit === 'pack') return `${qty} ${qty === 1 ? 'pack' : 'packs'}`
  if (unit === 'week') return '1 weekly share'
  return `${qty} ${unit}`
}

export function findFridgeItemForIngredient(ingredientId, inventory = []) {
  const ing = INGREDIENTS[ingredientId]
  if (!ing) return null
  const idBase = ingredientId.replace(/_/g, ' ').toLowerCase()
  const nameLow = ing.name.toLowerCase()
  const tagLow = (ing.matcherTag || '').toLowerCase()

  return (
    inventory.find((inv) => {
      if (!inv || inv.qty <= 0) return false
      const invLow = inv.name.toLowerCase()
      if (inv.ingredientId && inv.ingredientId === ingredientId) return true
      if (invLow.includes(nameLow) || nameLow.includes(invLow)) return true
      if (invLow.includes(idBase) || idBase.includes(invLow)) return true
      if (tagLow && tagLow.length >= 4 && invLow.includes(tagLow)) return true
      if (ingredientId === 'chuchvara' && (invLow.includes('barak') || invLow.includes('chuchvara'))) return true
      if (ingredientId === 'sausages' && (invLow.includes('sausage') || invLow.includes('sosisk'))) return true
      if (ingredientId === 'bread_non' && (invLow.includes('non') || invLow.includes('bread'))) return true
      if (ingredientId === 'milk' && invLow.includes('milk')) return true
      if (ingredientId === 'eggs' && invLow.includes('egg')) return true
      return false
    }) || null
  )
}

export function isRecipe100PercentInFridge(recipe, inventory = []) {
  if (!recipe || !Array.isArray(recipe.ingredients) || recipe.ingredients.length === 0) return false
  return recipe.ingredients.every(({ id, qty }) => {
    if (id === 'pantry_basics') return true
    const found = findFridgeItemForIngredient(id, inventory)
    return found && found.qty >= qty - 0.001
  })
}

export function getMissingKorzinkaList(plan, inventory = []) {
  const full = consolidateGroceries(plan)
  const missingItems = []
  full.items.forEach((item) => {
    if (item.id === 'pantry_basics') return
    const inFridge = findFridgeItemForIngredient(item.id, inventory)
    const haveQty = inFridge ? inFridge.qty : 0
    const needed = Number((item.qty - haveQty).toFixed(2))
    if (needed > 0.01) {
      const ing = INGREDIENTS[item.id]
      const buyQty = ing.unit === 'pcs'
        ? Math.ceil(needed)
        : Math.max(ing.minBuyStep, Math.ceil(needed / ing.minBuyStep) * ing.minBuyStep)
      const roundedBuy = Number(buyQty.toFixed(2))
      missingItems.push({
        ...item,
        haveQty,
        qty: roundedBuy,
        estimatedCost: Math.round(roundedBuy * ing.pricePerUnit),
      })
    }
  })
  return {
    items: missingItems,
    totalCost: missingItems.reduce((sum, i) => sum + i.estimatedCost, 0),
    treatsTotal: full.treatsTotal,
    outsideTotal: full.outsideTotal,
  }
}

export function deductRecipeFromInventory(recipe, inventory = []) {
  if (!recipe) return inventory
  const next = inventory.map((item) => ({ ...item }))
  recipe.ingredients.forEach(({ id, qty }) => {
    if (id === 'pantry_basics') return
    const match = findFridgeItemForIngredient(id, next)
    if (match) match.qty = Math.max(0, Number((match.qty - qty).toFixed(2)))
  })
  return next.filter((item) => item.qty > 0.001)
}

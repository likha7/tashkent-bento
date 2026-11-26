import { RECIPES, BACKPACK_RECIPES, LAZY_RECIPES } from '../data/recipes.js'
import { isRecipeDisliked } from './planner.js'

const GEMINI_ENDPOINT =
  'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent'

const DAY_NAME_MAP = {
  mon: 0, monday: 0, tue: 1, tues: 1, tuesday: 1, wed: 2, wednesday: 2,
  thu: 3, thur: 3, thurs: 3, thursday: 3, fri: 4, friday: 4, sat: 5, saturday: 5, sun: 6, sunday: 6,
}

function buildSystemInstruction(context) {
  const { inventory, leftovers, dislikes, plan, totalSpentUZS } = context
  const recipeCatalog = RECIPES.map((r) => ({
    id: r.id, name: r.name, category: r.category, leakProof: r.leakProof,
    prepMinutes: r.prepMinutes, equipment: r.equipment, mainCarb: r.mainCarb,
  }))
  return `You are the AI Dormitory Kitchen & Food Manager for a student in Tashkent, Uzbekistan.
Equipment ONLY: 1 frying pan (skovorodka), 1 kazan, shared oven (duxovka), microwave. Small shared dorm fridge (no bulk).
Budget: 300,000 UZS/week. Korzinka prices: chicken fillet 40k/kg, Lactel milk 15.5k/L, eggs 18k/10pcs, potatoes 4.5k/kg, rice 14-19k/kg, grechka 10.5k/900g, lavash 9k, chuchvara/pelmeni 24k/pack. Outside food: Hot-dog 30k, Somsa 10-15k, Evos 19-34k, CTR Chicken 20-45k.
STRICT NOTEBOOK-SAFE BACKPACK RULE: Mon-Fri take-away dinners MUST ONLY use leakProof=true & prepMinutes<=20.
CURRENT STATE: Spent ${totalSpentUZS}/300,000 UZS | Fridge: ${JSON.stringify(inventory)} | Leftovers: ${JSON.stringify(leftovers)} | Dislikes: ${JSON.stringify(dislikes)} | Plan: ${JSON.stringify(plan.days.map((d, i) => ({ dayIndex: i, dayMode: d.dayMode, dinnerId: d.dinnerId })))} | Catalog: ${JSON.stringify(recipeCatalog)}
Return STRICT JSON ONLY:
{"reply":"concise reply","actions":{"addInventory":[{"name":"","qty":1,"unit":"L","expiresInDays":3,"category":"Dairy"}],"consumeInventory":[{"name":"","qtyUsed":0.4,"unit":"L"}],"addLeftover":{"name":"","daysCount":2,"startDayIndex":0},"addDislikes":[],"planUpdates":[{"dayIndex":1,"dayMode":"outside","outsideNote":"","outsideCostUZS":30000,"recipeId":null,"leftoverLabel":null}]}}`
}

export async function sendToDormAI({ apiKey, userMessage, mode = 'chat', context }) {
  const trimmedKey = (apiKey || '').trim()
  if (!trimmedKey) return runSmartFallbackAI(userMessage, mode, context)

  try {
    const promptPrefix = mode === 'sunday_planner'
      ? '[SUNDAY KORZINKA BAZARLIK PLANNER] Adjust my 7-day plan under 300,000 UZS based on:\n\n'
      : ''
    const response = await fetch(`${GEMINI_ENDPOINT}?key=${encodeURIComponent(trimmedKey)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: buildSystemInstruction(context) }] },
        contents: [{ role: 'user', parts: [{ text: `${promptPrefix}${userMessage}` }] }],
        generationConfig: { temperature: 0.3, responseMimeType: 'application/json' },
      }),
    })
    if (!response.ok) throw new Error(`Gemini API ${response.status}`)
    const data = await response.json()
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text
    if (!rawText) throw new Error('Empty response')
    const parsed = JSON.parse(rawText)
    return { source: 'gemini', reply: parsed.reply || 'Updated!', actions: parsed.actions || {} }
  } catch (err) {
    const fallback = runSmartFallbackAI(userMessage, mode, context)
    return { ...fallback, warning: `Gemini API failed (${err.message}). Used Smart Fallback.` }
  }
}

export async function testGeminiApiKey(apiKey) {
  const trimmedKey = (apiKey || '').trim()
  if (!trimmedKey) return { ok: false, message: 'Please enter an API key first.' }
  try {
    const res = await fetch(`${GEMINI_ENDPOINT}?key=${encodeURIComponent(trimmedKey)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: 'Reply OK' }] }],
        generationConfig: { maxOutputTokens: 10 },
      }),
    })
    if (!res.ok) return { ok: false, message: `API rejected key (HTTP ${res.status}).` }
    return { ok: true, message: 'Connected to Gemini 2.5 Flash!' }
  } catch (e) {
    return { ok: false, message: `Network error: ${e.message}` }
  }
}

function runSmartFallbackAI(message, mode, context) {
  const text = message.trim()
  const lower = text.toLowerCase()
  const actions = {}
  const notes = []

  const dislikeMatch = lower.match(/(?:don't like|do not like|dislike|hate|exclude)\s+([a-z\s'-]{3,28})/)
  if (dislikeMatch) {
    const term = dislikeMatch[1].replace(/[.,!?].*$/, '').trim()
    actions.addDislikes = [term]
    notes.push(`Added "${term}" to Dislike Memory.`)
  }

  const consumeRegex = /(?:used|ate|finished|cooked with|drank)\s+(\d+(?:\.\d+)?)\s*(ml|l|liters?|g|kg|pcs|eggs?|packs?)?\s*(?:of\s+)?([a-z\s]{2,24}?)(?=$|,|\.|and\b)/gi
  const consumed = []
  let cMatch
  while ((cMatch = consumeRegex.exec(lower)) !== null) {
    let qty = parseFloat(cMatch[1])
    let unit = (cMatch[2] || '').toLowerCase()
    let itemName = cMatch[3].trim()
    if (unit === 'ml') { qty = Number((qty / 1000).toFixed(2)); unit = 'L' }
    else if (unit === 'g') { qty = Number((qty / 1000).toFixed(2)); unit = 'kg' }
    else if (unit.startsWith('egg')) { itemName = 'Eggs'; unit = 'pcs' }
    else if (unit.startsWith('l')) unit = 'L'
    else if (unit.startsWith('pack')) unit = 'pack'
    else if (!unit) unit = 'pcs'
    if (itemName) consumed.push({ name: itemName, qtyUsed: qty, unit })
  }
  if (consumed.length > 0) {
    actions.consumeInventory = consumed
    const summary = consumed.map((c) => {
      const existing = context.inventory.find((i) => i.name.toLowerCase().includes(c.name.toLowerCase()) || c.name.toLowerCase().includes(i.name.toLowerCase()))
      if (existing) {
        const left = Math.max(0, Number((existing.qty - c.qtyUsed).toFixed(2)))
        return `${existing.name}: ${left} ${existing.unit} left`
      }
      return `${c.name}: -${c.qtyUsed} ${c.unit}`
    }).join(', ')
    notes.push(`Updated fridge (${summary}).`)
  }

  if (/(?:bought|got|purchased|picked up|have)\b/.test(lower) && consumed.length === 0) {
    const added = []
    const patterns = [
      { re: /(\d+(?:\.\d+)?)\s*(l|ml)?\s*(?:lactel\s*)?milk/i, name: 'Lactel Milk', unit: 'L', exp: 3, cat: 'Dairy' },
      { re: /(\d+)\s*(?:pcs\s*)?eggs?/i, name: 'Eggs', unit: 'pcs', exp: 10, cat: 'Meat & Eggs' },
      { re: /(\d+(?:\.\d+)?)\s*(?:packs?\s*)?(?:chuchvara|barak)/i, name: 'Frozen Chuchvara', unit: 'pack', exp: 14, cat: 'Polufabrikat' },
      { re: /(\d+(?:\.\d+)?)\s*(?:packs?\s*)?pelmeni/i, name: 'Frozen Pelmeni', unit: 'pack', exp: 14, cat: 'Polufabrikat' },
      { re: /(\d+(?:\.\d+)?)\s*(?:packs?\s*)?(?:sausages?|sosisk\w*)/i, name: 'Sausages (Sosiski)', unit: 'pack', exp: 5, cat: 'Polufabrikat' },
      { re: /(\d+(?:\.\d+)?)\s*(?:packs?\s*)?lavash/i, name: 'Lavash Flatbread', unit: 'pack', exp: 4, cat: 'Grains' },
      { re: /(\d+(?:\.\d+)?)\s*(?:kg\s*)?chicken(?:\s*fillet)?/i, name: 'Chicken Fillet', unit: 'kg', exp: 2, cat: 'Meat & Eggs' },
      { re: /(\d+(?:\.\d+)?)\s*(?:kg\s*)?(?:potatoes|potato)/i, name: 'Potatoes', unit: 'kg', exp: 10, cat: 'Produce' },
      { re: /(\d+(?:\.\d+)?)\s*(?:g|kg)?\s*cheese/i, name: 'Hard Cheese', unit: 'kg', exp: 7, cat: 'Dairy' },
      { re: /(\d+(?:\.\d+)?)\s*(?:g|kg)?\s*tvorog/i, name: 'Tvorog', unit: 'kg', exp: 3, cat: 'Dairy' },
    ]
    patterns.forEach((p) => {
      const m = text.match(p.re)
      if (m) {
        let qty = parseFloat(m[1]) || 1
        if (m[2] && m[2].toLowerCase() === 'ml') qty = Number((qty / 1000).toFixed(2))
        added.push({ name: p.name, qty, unit: p.unit, expiresInDays: p.exp, category: p.cat })
      }
    })
    if (added.length === 0) {
      if (lower.includes('lavash')) added.push({ name: 'Lavash Flatbread', qty: 1, unit: 'pack', expiresInDays: 4, category: 'Grains' })
      if (lower.includes('potato')) added.push({ name: 'Potatoes', qty: 1, unit: 'kg', expiresInDays: 10, category: 'Produce' })
      if (lower.includes('milk')) added.push({ name: 'Lactel Milk', qty: 1, unit: 'L', expiresInDays: 3, category: 'Dairy' })
      if (lower.includes('egg')) added.push({ name: 'Eggs', qty: 10, unit: 'pcs', expiresInDays: 10, category: 'Meat & Eggs' })
      if (lower.includes('chuchvara') || lower.includes('barak')) added.push({ name: 'Frozen Chuchvara', qty: 1, unit: 'pack', expiresInDays: 14, category: 'Polufabrikat' })
    }
    if (added.length > 0) {
      actions.addInventory = added
      notes.push(`Added to Dorm Fridge: ${added.map((a) => `${a.qty} ${a.unit} ${a.name}`).join(', ')}.`)
    }
  }

  const planUpdates = []
  const leftoverDaysMatch = lower.match(/(?:made|have|cooked)\s+([a-z\s'-]{3,26}?)\s+for\s+(\d+)\s*days?/i)
  const olivieDayMatch = lower.match(/(?:have|made)\s+([a-z\s'-]{3,24}?)\s+for\s+(mon(?:day)?|tue(?:sday)?|wed(?:nesday)?|thu(?:rsday)?|fri(?:day)?)(?:\s*(?:\/|and|,)\s*(mon(?:day)?|tue(?:sday)?|wed(?:nesday)?|thu(?:rsday)?|fri(?:day)?))?/i)

  if (olivieDayMatch) {
    const dishName = olivieDayMatch[1].trim().replace(/\b\w/g, (c) => c.toUpperCase())
    const d1 = DAY_NAME_MAP[olivieDayMatch[2].toLowerCase()]
    const d2 = olivieDayMatch[3] ? DAY_NAME_MAP[olivieDayMatch[3].toLowerCase()] : null
    const covered = d2 !== null && d2 !== undefined ? [d1, d2] : [d1]
    actions.addLeftover = { name: dishName, daysCount: covered.length, startDayIndex: d1 }
    covered.forEach((idx) => planUpdates.push({ dayIndex: idx, dayMode: 'leftover', leftoverLabel: `${dishName} (Covered by Leftovers — Do Not Cook)` }))
    notes.push(`Marked ${covered.length} day(s) as Covered by Leftovers (${dishName}).`)
  } else if (leftoverDaysMatch) {
    const dishName = leftoverDaysMatch[1].trim().replace(/\b\w/g, (c) => c.toUpperCase())
    const daysCount = Math.min(4, Math.max(1, parseInt(leftoverDaysMatch[2], 10)))
    actions.addLeftover = { name: dishName, daysCount, startDayIndex: 0 }
    for (let i = 0; i < daysCount; i++) {
      planUpdates.push({ dayIndex: i, dayMode: 'leftover', leftoverLabel: `${dishName} (Covered by Leftovers — Do Not Cook)` })
    }
    notes.push(`Logged "${dishName}" for ${daysCount} days as Covered by Leftovers.`)
  }

  text.split(/[,.;\n]+/).forEach((clause) => {
    const cLow = clause.toLowerCase()
    const found = Object.entries(DAY_NAME_MAP).find(([name]) => new RegExp(`\\b${name}\\b`, 'i').test(cLow))
    if (!found) return
    const dayIdx = found[1]
    if (/(?:eating out|eat out|hot-?dog|evos|ctr|somsa|outside|no time|buying)/.test(cLow)) {
      const kMatch = cLow.match(/(\d+)\s*k\b/)
      let cost = kMatch ? parseInt(kMatch[1], 10) * 1000 : cLow.includes('somsa') ? 12000 : cLow.includes('evos') ? 28000 : cLow.includes('ctr') ? 32000 : 30000
      const label = cLow.includes('hot-dog') || cLow.includes('hotdog') ? 'Street Hot-Dog' : cLow.includes('evos') ? 'Evos Roll / Shaurma' : cLow.includes('ctr') ? 'CTR Chicken' : cLow.includes('somsa') ? 'Tandir Somsa' : 'Eating Out'
      planUpdates.push({ dayIndex: dayIdx, dayMode: 'outside', outsideNote: label, outsideCostUZS: cost })
      notes.push(`Set ${found[0].toUpperCase()} to ${label} (${cost.toLocaleString()} UZS).`)
    }
  })

  if (planUpdates.length > 0) actions.planUpdates = planUpdates

  if (/(?:what should i cook|what to cook|suggest|lazy|10 min)/.test(lower)) {
    const pool = (lower.includes('lazy') ? LAZY_RECIPES : BACKPACK_RECIPES).filter((r) => !isRecipeDisliked(r, context.dislikes))
    const pick = pool[0]
    notes.push(`Try "${pick.name}" (${pick.prepMinutes} min, ${pick.equipment}).`)
  }

  if (notes.length === 0) {
    notes.push('Try: "Used 0.4L milk", "Bought 1kg potatoes and lavash", or "Eating out Saturday, Tuesday 30k hot-dog, already have Olivie for 2 days".')
  }

  return { source: 'fallback', reply: notes.join(' '), actions }
}

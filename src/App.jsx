import React, { useState, useEffect, useMemo } from 'react'
import { UtensilsCrossed, CalendarRange, Refrigerator, Settings, Plus } from 'lucide-react'
import { generateWeeklyPlan, swapDayDish, formatUZS, WEEK_DAYS, getRecipeById, deductRecipeFromInventory } from './utils/planner'
import { WEEKLY_BUDGET_TOTAL } from './data/ingredients'
import { sendToDormAI } from './utils/geminiService'
import { encodeBackupCode, decodeBackupCode, pushCloudSync, pullCloudSync } from './utils/cloudSync'
import { MyDayView } from './components/MyDayView'
import { WeekBazarlikView } from './components/WeekBazarlikView'
import { MyDormFridgeView } from './components/MyDormFridgeView'
import { CookingModePage } from './components/CookingModePage'
import { BudgetModal } from './components/BudgetModal'
import { SettingsModal } from './components/SettingsModal'

const STORAGE_KEYS = {
  plan: 'tbb_weekly_plan_v4', cooked: 'tbb_cooked_history_v1', cookedMealKeys: 'tbb_cooked_meal_keys_v1',
  expenses: 'tbb_budget_expenses_v1', apiKey: 'tbb_gemini_api_key_v1', inventory: 'tbb_dorm_inventory_v2',
  leftovers: 'tbb_dorm_leftovers_v1', dislikes: 'tbb_dorm_dislikes_v1', syncConfig: 'tbb_cloud_sync_config_v1',
}

const DEFAULT_INVENTORY = [
  { id: 'inv-milk', ingredientId: 'milk', name: 'Lactel Milk', qty: 1, unit: 'L', expiresInDays: 3, category: 'Dairy' },
  { id: 'inv-eggs', ingredientId: 'eggs', name: 'Eggs', qty: 6, unit: 'pcs', expiresInDays: 9, category: 'Meat & Eggs' },
  { id: 'inv-chuchvara', ingredientId: 'chuchvara', name: 'Frozen Chuchvara', qty: 1, unit: 'pack', expiresInDays: 14, category: 'Polufabrikat' },
  { id: 'inv-oats', ingredientId: 'oats', name: 'Rolled Oats', qty: 0.25, unit: 'kg', expiresInDays: 30, category: 'Grains' },
  { id: 'inv-onions', ingredientId: 'onions', name: 'Yellow Onions', qty: 0.25, unit: 'kg', expiresInDays: 10, category: 'Produce' },
  { id: 'inv-non', ingredientId: 'bread_non', name: 'Tashkent Non', qty: 1, unit: 'pcs', expiresInDays: 3, category: 'Grains' },
]

function loadJSON(key, fallback) {
  try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback } catch { return fallback }
}

function getTodayDayIndex() {
  const jsDay = new Date().getDay()
  return jsDay === 0 ? 6 : jsDay - 1
}

const TABS = [
  { id: 'day', label: 'My Day (3 Meals)', shortLabel: 'My Day', icon: UtensilsCrossed },
  { id: 'week', label: 'Week & Sunday Bazarlik', shortLabel: 'Bazarlik', icon: CalendarRange },
  { id: 'fridge', label: 'My Dorm Fridge', shortLabel: 'My Fridge', icon: Refrigerator },
]

export default function App() {
  const [activeTab, setActiveTab] = useState('day')
  const [selectedDayIndex, setSelectedDayIndex] = useState(getTodayDayIndex)
  const [cookingState, setCookingState] = useState(null)
  const [budgetOpen, setBudgetOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [toast, setToast] = useState(null)

  const [apiKey, setApiKey] = useState(() => localStorage.getItem(STORAGE_KEYS.apiKey) || '')
  const [syncConfig, setSyncConfig] = useState(() => loadJSON(STORAGE_KEYS.syncConfig, { provider: 'firebase', roomId: 'my-tashkent-dorm', autoSync: false, firebaseProjectId: '', firebaseApiKey: '', supabaseUrl: '', supabaseAnonKey: '' }))
  const [lastSyncedAt, setLastSyncedAt] = useState(null)
  const [cookedHistory, setCookedHistory] = useState(() => loadJSON(STORAGE_KEYS.cooked, []))
  const [cookedMealKeys, setCookedMealKeys] = useState(() => loadJSON(STORAGE_KEYS.cookedMealKeys, []))
  const [dislikes, setDislikes] = useState(() => loadJSON(STORAGE_KEYS.dislikes, []))
  const [inventory, setInventory] = useState(() => loadJSON(STORAGE_KEYS.inventory, DEFAULT_INVENTORY))
  const [leftovers, setLeftovers] = useState(() => loadJSON(STORAGE_KEYS.leftovers, []))
  const [plan, setPlan] = useState(() => {
    const saved = loadJSON(STORAGE_KEYS.plan, null)
    return saved?.days?.length === 7 ? saved : generateWeeklyPlan([], { dislikes: loadJSON(STORAGE_KEYS.dislikes, []) })
  })
  const [expenses, setExpenses] = useState(() => loadJSON(STORAGE_KEYS.expenses, []))

  const [isAILoading, setIsAILoading] = useState(false)
  const [lastSundayReply, setLastSundayReply] = useState('')
  const [lastFridgeReply, setLastFridgeReply] = useState('')

  useEffect(() => {
    const handlePopState = () => setCookingState(null)
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  useEffect(() => localStorage.setItem(STORAGE_KEYS.plan, JSON.stringify(plan)), [plan])
  useEffect(() => localStorage.setItem(STORAGE_KEYS.cooked, JSON.stringify(cookedHistory)), [cookedHistory])
  useEffect(() => localStorage.setItem(STORAGE_KEYS.cookedMealKeys, JSON.stringify(cookedMealKeys)), [cookedMealKeys])
  useEffect(() => localStorage.setItem(STORAGE_KEYS.expenses, JSON.stringify(expenses)), [expenses])
  useEffect(() => localStorage.setItem(STORAGE_KEYS.inventory, JSON.stringify(inventory)), [inventory])
  useEffect(() => localStorage.setItem(STORAGE_KEYS.leftovers, JSON.stringify(leftovers)), [leftovers])
  useEffect(() => localStorage.setItem(STORAGE_KEYS.dislikes, JSON.stringify(dislikes)), [dislikes])
  useEffect(() => localStorage.setItem(STORAGE_KEYS.syncConfig, JSON.stringify(syncConfig)), [syncConfig])

  const totalSpent = useMemo(() => expenses.reduce((sum, e) => sum + e.amount, 0), [expenses])

  const showToast = (msg) => {
    setToast(msg)
    setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 3000)
  }

  const openCookingMode = (recipe, cookKey = null) => {
    if (!recipe) return
    setCookingState({ recipe, cookKey })
    try { window.history.pushState({ cookingRecipeId: recipe.id }, '', `#cook-${recipe.id}`) } catch {}
  }

  const closeCookingMode = (returnToDay = false) => {
    setCookingState(null)
    if (returnToDay) setActiveTab('day')
    if (window.location.hash.startsWith('#cook-')) {
      try { window.history.back() } catch { window.location.hash = '' }
    }
  }

  const getSyncPayload = () => ({ plan, inventory, leftovers, dislikes, cookedHistory, expenses })

  const applyRestoredPayload = (data) => {
    if (data.plan?.days?.length === 7) setPlan(data.plan)
    if (Array.isArray(data.inventory)) setInventory(data.inventory)
    if (Array.isArray(data.leftovers)) setLeftovers(data.leftovers)
    if (Array.isArray(data.dislikes)) setDislikes(data.dislikes)
    if (Array.isArray(data.cookedHistory)) setCookedHistory(data.cookedHistory)
    if (Array.isArray(data.expenses)) setExpenses(data.expenses)
  }

  const handleSaveApiKey = (newKey) => {
    setApiKey(newKey)
    if (newKey) { localStorage.setItem(STORAGE_KEYS.apiKey, newKey); showToast('Gemini 2.5 Flash key saved') }
    else { localStorage.removeItem(STORAGE_KEYS.apiKey); showToast('Switched to Smart Fallback mode') }
  }

  const handleAddInventoryItem = (newItem) => {
    setInventory((prev) => {
      const idx = prev.findIndex((i) => (newItem.ingredientId && i.ingredientId === newItem.ingredientId) || (i.name.toLowerCase() === newItem.name.toLowerCase() && i.unit === newItem.unit))
      if (idx >= 0) {
        const next = [...prev]
        next[idx] = { ...next[idx], qty: Number((next[idx].qty + newItem.qty).toFixed(2)), expiresInDays: newItem.expiresInDays ?? next[idx].expiresInDays }
        return next
      }
      return [{ id: `inv-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, ...newItem, qty: Number(Number(newItem.qty).toFixed(2)) }, ...prev]
    })
  }

  const handleCookAndDeduct = (recipe, cookKey) => {
    if (!recipe) return
    setInventory((prev) => deductRecipeFromInventory(recipe, prev))
    setCookedHistory((prev) => (prev.includes(recipe.id) ? prev : [...prev, recipe.id]))
    if (cookKey) setCookedMealKeys((prev) => (prev.includes(cookKey) ? prev : [...prev, cookKey]))
    showToast(`Cooked "${recipe.name}" — deducted ingredients from My Dorm Fridge`)
  }

  const handleLogExpense = ({ amount, category, note }) => {
    setExpenses((prev) => [{ id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, amount, category, note, date: new Date().toISOString() }, ...prev])
    showToast(`Logged ${note} (${formatUZS(amount)})`)
  }

  const handleBoughtEverythingToFridge = (missingItems, totalCost) => {
    missingItems.forEach((item) => handleAddInventoryItem({ ingredientId: item.id, name: item.name, qty: item.qty, unit: item.unit, expiresInDays: 5, category: item.category }))
    if (totalCost > 0) handleLogExpense({ amount: totalCost, category: 'groceries', note: 'Sunday Korzinka Bazarlik' })
    showToast(`Added ${missingItems.length} Korzinka items to My Dorm Fridge!`)
    setActiveTab('fridge')
  }

  const handleAddLeftover = ({ name, daysCount, startDayIndex }) => {
    const coveredDays = []
    for (let i = 0; i < daysCount && startDayIndex + i < 7; i++) coveredDays.push(startDayIndex + i)
    setLeftovers((prev) => [{ id: `lf-${Date.now()}`, name, coveredDays }, ...prev])
    setPlan((prev) => ({
      ...prev,
      days: prev.days.map((d, idx) => coveredDays.includes(idx) ? { ...d, dayMode: 'leftover', leftoverLabel: `${name} (Covered by Leftovers — Do Not Cook)`, outsideNote: null, outsideCostUZS: 0 } : d),
    }))
  }

  const handleRemoveLeftover = (id) => {
    const target = leftovers.find((l) => l.id === id)
    setLeftovers((prev) => prev.filter((l) => l.id !== id))
    if (target) {
      setPlan((prev) => ({ ...prev, days: prev.days.map((d, idx) => target.coveredDays.includes(idx) && d.dayMode === 'leftover' ? { ...d, dayMode: 'normal', leftoverLabel: null } : d) }))
    }
  }

  const handleRunAI = async (text, mode) => {
    setIsAILoading(true)
    const result = await sendToDormAI({ apiKey, userMessage: text, mode, context: { inventory, leftovers, dislikes, plan, totalSpentUZS: totalSpent } })
    const actions = result.actions || {}
    if (Array.isArray(actions.addInventory)) actions.addInventory.forEach((item) => item?.name && handleAddInventoryItem({ name: item.name, qty: Number(item.qty) || 1, unit: item.unit || 'pcs', expiresInDays: item.expiresInDays ?? 4, category: item.category || 'Fridge' }))
    if (Array.isArray(actions.consumeInventory)) {
      setInventory((prev) => {
        const next = [...prev]
        actions.consumeInventory.forEach((c) => {
          const idx = next.findIndex((i) => i.name.toLowerCase().includes(c.name.toLowerCase()) || c.name.toLowerCase().includes(i.name.toLowerCase()))
          if (idx >= 0) {
            const left = Math.max(0, Number((next[idx].qty - c.qtyUsed).toFixed(2)))
            if (left <= 0.001) next.splice(idx, 1)
            else next[idx] = { ...next[idx], qty: left }
          }
        })
        return next
      })
    }
    if (actions.addLeftover?.name) handleAddLeftover({ name: actions.addLeftover.name, daysCount: actions.addLeftover.daysCount || 2, startDayIndex: actions.addLeftover.startDayIndex ?? 0 })
    if (Array.isArray(actions.addDislikes)) setDislikes((prev) => [...prev, ...actions.addDislikes.filter((d) => d && !prev.includes(d))])
    if (Array.isArray(actions.planUpdates)) {
      setPlan((prev) => {
        const nextDays = prev.days.map((d) => ({ ...d }))
        actions.planUpdates.forEach((u) => {
          if (typeof u.dayIndex !== 'number' || u.dayIndex < 0 || u.dayIndex > 6) return
          const target = nextDays[u.dayIndex]
          if (u.dayMode === 'outside') { target.dayMode = 'outside'; target.outsideNote = u.outsideNote || 'Eating Out'; target.outsideCostUZS = u.outsideCostUZS || 30000; target.leftoverLabel = null }
          else if (u.dayMode === 'leftover') { target.dayMode = 'leftover'; target.leftoverLabel = u.leftoverLabel || 'Covered by Leftovers — Do Not Cook'; target.outsideNote = null; target.outsideCostUZS = 0 }
          else if (u.recipeId) { const r = getRecipeById(u.recipeId); if (r && (u.dayIndex >= 5 || (r.leakProof && r.prepMinutes <= 20))) { target.dinnerId = r.id; target.dayMode = 'normal' } }
        })
        return { ...prev, days: nextDays }
      })
    }
    setIsAILoading(false)
    if (mode === 'sunday_planner') { setLastSundayReply(result.reply); showToast('Updated 7-day plan & Korzinka list') }
    else { setLastFridgeReply(result.reply); showToast('Updated My Dorm Fridge') }
  }

  if (cookingState?.recipe) {
    const isCooked = cookingState.cookKey ? cookedMealKeys.includes(cookingState.cookKey) : cookedHistory.includes(cookingState.recipe.id)
    return (
      <>
        <CookingModePage recipe={cookingState.recipe} inventory={inventory} isCooked={isCooked} onBack={() => closeCookingMode(false)} onCookAndDeduct={() => { handleCookAndDeduct(cookingState.recipe, cookingState.cookKey); closeCookingMode(true) }} />
        {toast && <div className="fixed bottom-24 right-4 left-4 sm:left-auto z-50 flex justify-center sm:justify-end pointer-events-none"><div className="rounded-2xl bg-gray-900 text-white px-4 py-2.5 text-xs font-semibold shadow-lg">{toast}</div></div>}
      </>
    )
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F7F8] text-gray-900 pb-24 md:pb-12">
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-gray-200">
        <div className="max-w-3xl mx-auto px-4 min-h-16 py-2.5 flex items-center justify-between gap-2">
          <span className="text-base sm:text-lg font-bold tracking-tight text-gray-900 truncate">Tashkent Bento</span>
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button onClick={() => setBudgetOpen(true)} className="rounded-full bg-[#F6F7F8] hover:bg-gray-100 border border-gray-200 px-3 py-1.5 text-xs font-semibold text-gray-800 transition whitespace-nowrap">
              Spent: <span className={totalSpent > WEEKLY_BUDGET_TOTAL ? 'text-red-600' : 'text-[#164E3F]'}>{totalSpent.toLocaleString('en-US')}</span> / 300,000 UZS
            </button>
            <button onClick={() => setBudgetOpen(true)} className="inline-flex items-center gap-1 rounded-full bg-[#164E3F] hover:bg-[#113D31] text-white px-3 py-1.5 text-xs font-semibold transition whitespace-nowrap">
              <Plus className="w-3.5 h-3.5" /><span className="hidden sm:inline">Outside Food</span><span className="sm:hidden">Food</span>
            </button>
            <button onClick={() => setSettingsOpen(true)} className="relative p-2 rounded-full border border-gray-200 bg-white text-gray-500 hover:text-gray-900 hover:bg-gray-50 transition" aria-label="Settings">
              <Settings className="w-4 h-4" />
              {apiKey && <span className="absolute top-0.5 right-0.5 h-2 w-2 rounded-full bg-emerald-500" />}
            </button>
          </div>
        </div>

        <div className="hidden md:block border-t border-gray-100 bg-white">
          <nav className="max-w-3xl mx-auto px-4 grid grid-cols-3 gap-2 py-2">
            {TABS.map((tab) => {
              const Icon = tab.icon
              const active = activeTab === tab.id
              return (
                <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`inline-flex items-center justify-center gap-2 rounded-xl py-2 text-sm font-semibold transition ${active ? 'bg-[#164E3F] text-white' : 'text-gray-600 hover:bg-[#F6F7F8] hover:text-gray-900'}`}>
                  <Icon className="w-4 h-4" />{tab.label}
                </button>
              )
            })}
          </nav>
        </div>
      </header>

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 py-6">
        {activeTab === 'day' && (
          <MyDayView
            plan={plan} selectedDayIndex={selectedDayIndex} onSelectDayIndex={setSelectedDayIndex}
            inventory={inventory} cookedMealKeys={cookedMealKeys}
            onOpenRecipe={(recipe, cookKey) => openCookingMode(recipe, cookKey)}
            onCookAndDeduct={handleCookAndDeduct}
            onToggleBrunchMode={(dayIdx) => setPlan((prev) => ({ ...prev, days: prev.days.map((d, i) => i === dayIdx ? { ...d, dayMode: d.dayMode === 'brunch' ? 'normal' : 'brunch' } : d) }))}
            onClearDayOverride={(dayIdx) => setPlan((prev) => ({ ...prev, days: prev.days.map((d, i) => i === dayIdx ? { ...d, dayMode: 'normal', outsideNote: null, outsideCostUZS: 0, leftoverLabel: null } : d) }))}
            onGoToBazarlik={() => setActiveTab('week')}
          />
        )}
        {activeTab === 'week' && (
          <WeekBazarlikView
            plan={plan} inventory={inventory} hasApiKey={!!apiKey} isAIPlanning={isAILoading} lastSundayReply={lastSundayReply}
            onRunSundayBazarlik={(text) => handleRunAI(text, 'sunday_planner')}
            onBoughtEverythingToFridge={handleBoughtEverythingToFridge}
            onSwapDish={(dayIdx, slot) => { setPlan((prev) => swapDayDish(prev, dayIdx, slot, cookedHistory, dislikes)); showToast(`Swapped ${WEEK_DAYS[dayIdx].short} ${slot}`) }}
            onOpenRecipe={(recipe) => openCookingMode(recipe, null)}
            onRegenerateWeek={() => { setPlan(generateWeeklyPlan(cookedHistory, { dislikes })); setCookedMealKeys([]); showToast('Generated a fresh 7-day 3-meal plan') }}
          />
        )}
        {activeTab === 'fridge' && (
          <MyDormFridgeView
            inventory={inventory} leftovers={leftovers} dislikes={dislikes} isAILoading={isAILoading} lastFridgeReply={lastFridgeReply}
            onNaturalAIUpdate={(text) => handleRunAI(text, 'chat')}
            onAddInventoryItem={(item) => { handleAddInventoryItem(item); showToast(`Added ${item.qty} ${item.unit} ${item.name}`) }}
            onAdjustInventoryQty={(id, delta) => setInventory((prev) => prev.map((item) => item.id === id ? { ...item, qty: Number((item.qty + delta).toFixed(2)) } : item).filter((item) => item.qty > 0.001))}
            onRemoveInventoryItem={(id) => setInventory((prev) => prev.filter((i) => i.id !== id))}
            onRemoveLeftover={handleRemoveLeftover}
            onOpenRecipe={(recipe) => openCookingMode(recipe, null)}
            onCookAndDeduct={(recipe) => handleCookAndDeduct(recipe, null)}
          />
        )}
      </main>

      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-gray-200 px-3 py-2">
        <div className="grid grid-cols-3 gap-2">
          {TABS.map((tab) => {
            const Icon = tab.icon
            const active = activeTab === tab.id
            return (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`flex flex-col items-center justify-center gap-1 rounded-2xl py-2 text-xs font-semibold transition ${active ? 'bg-[#164E3F] text-white' : 'text-gray-500'}`}>
                <Icon className="w-4 h-4" /><span>{tab.shortLabel}</span>
              </button>
            )
          })}
        </div>
      </nav>

      {budgetOpen && <BudgetModal expenses={expenses} totalSpent={totalSpent} onLogExpense={handleLogExpense} onDeleteExpense={(id) => setExpenses((prev) => prev.filter((e) => e.id !== id))} onResetWeek={() => { setExpenses([]); showToast('Weekly budget reset to 0 UZS') }} onClose={() => setBudgetOpen(false)} />}

      {settingsOpen && (
        <SettingsModal
          apiKey={apiKey} onSaveApiKey={handleSaveApiKey} syncConfig={syncConfig} onSaveSyncConfig={setSyncConfig}
          onPushCloud={async (cfg) => { const res = await pushCloudSync(cfg, getSyncPayload()); setLastSyncedAt(res.syncedAt); showToast('Synced to cloud') }}
          onPullCloud={async (cfg) => { const data = await pullCloudSync(cfg); applyRestoredPayload(data); setLastSyncedAt(data.syncedAt || new Date().toISOString()); showToast('Pulled latest dorm data') }}
          onGenerateBackupCode={() => encodeBackupCode(getSyncPayload())}
          onRestoreBackupCode={(code) => { applyRestoredPayload(decodeBackupCode(code)); showToast('Restored from backup code') }}
          lastSyncedAt={lastSyncedAt} onClose={() => setSettingsOpen(false)}
        />
      )}

      {toast && <div className="fixed bottom-24 md:bottom-6 right-4 left-4 md:left-auto z-50 flex justify-center md:justify-end pointer-events-none"><div className="rounded-2xl bg-gray-900 text-white px-4 py-2.5 text-xs font-semibold shadow-lg">{toast}</div></div>}
    </div>
  )
}

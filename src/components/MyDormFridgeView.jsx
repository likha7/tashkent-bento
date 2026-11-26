import React, { useState, useMemo } from 'react'
import { Plus, Minus, Trash2, Send, Loader2, CheckCircle2, ChevronRight } from 'lucide-react'
import { ALL_RECIPES } from '../data/recipes'
import { isRecipe100PercentInFridge, isRecipeDisliked } from '../utils/planner'

export function MyDormFridgeView({ inventory, leftovers, dislikes, isAILoading, lastFridgeReply, onNaturalAIUpdate, onAddInventoryItem, onAdjustInventoryQty, onRemoveInventoryItem, onRemoveLeftover, onOpenRecipe, onCookAndDeduct }) {
  const [aiInput, setAiInput] = useState('')
  const [showQuickAdd, setShowQuickAdd] = useState(false)
  const [itemName, setItemName] = useState('')
  const [itemQty, setItemQty] = useState('1')
  const [itemUnit, setItemUnit] = useState('L')

  const cookableNowRecipes = useMemo(
    () => ALL_RECIPES.filter((r) => !isRecipeDisliked(r, dislikes) && isRecipe100PercentInFridge(r, inventory)),
    [inventory, dislikes]
  )

  const handleAISubmit = (e) => {
    e.preventDefault()
    if (!aiInput.trim() || isAILoading) return
    onNaturalAIUpdate(aiInput.trim())
    setAiInput('')
  }

  const handleQuickAdd = (e) => {
    e.preventDefault()
    if (!itemName.trim()) return
    onAddInventoryItem({ name: itemName.trim(), qty: parseFloat(itemQty) || 1, unit: itemUnit, expiresInDays: 4, category: 'Fridge' })
    setItemName('')
    setItemQty('1')
    setShowQuickAdd(false)
  }

  return (
    <div className="space-y-6">
      <section className="rounded-3xl bg-white border border-gray-200 p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900 tracking-tight">My Dorm Fridge</h2>
            <p className="text-sm text-gray-500 mt-0.5">Exact items currently in your dorm fridge &amp; pantry.</p>
          </div>
          <button onClick={() => setShowQuickAdd((s) => !s)} className="inline-flex items-center gap-1 rounded-xl border border-gray-200 bg-[#F6F7F8] hover:bg-gray-100 px-3 py-2 text-xs font-semibold text-gray-800 transition shrink-0">
            <Plus className="w-3.5 h-3.5" />Add Item
          </button>
        </div>

        <form onSubmit={handleAISubmit} className="flex gap-2">
          <input type="text" value={aiInput} onChange={(e) => setAiInput(e.target.value)} placeholder='Type naturally: "Used 0.4L milk" or "Bought 1kg potatoes and lavash"' className="flex-1 rounded-2xl border border-gray-200 bg-[#F6F7F8] px-4 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:bg-white focus:border-[#164E3F] focus:outline-none" />
          <button type="submit" disabled={isAILoading || !aiInput.trim()} className="inline-flex items-center justify-center rounded-2xl bg-[#164E3F] hover:bg-[#113D31] disabled:opacity-40 px-4 text-white transition" aria-label="Update fridge with AI">
            {isAILoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          </button>
        </form>

        {lastFridgeReply && <div className="rounded-2xl bg-emerald-50/70 border border-emerald-200/80 px-4 py-2.5 text-xs sm:text-sm text-emerald-950">{lastFridgeReply}</div>}

        {showQuickAdd && (
          <form onSubmit={handleQuickAdd} className="grid grid-cols-12 gap-2 pt-1">
            <input type="text" placeholder="Item name" value={itemName} onChange={(e) => setItemName(e.target.value)} className="col-span-6 rounded-xl border border-gray-200 bg-[#F6F7F8] px-3 py-2 text-sm focus:bg-white focus:border-[#164E3F] focus:outline-none" required />
            <input type="number" step="0.1" min="0.1" value={itemQty} onChange={(e) => setItemQty(e.target.value)} className="col-span-2 rounded-xl border border-gray-200 bg-[#F6F7F8] px-2 py-2 text-sm font-semibold" required />
            <select value={itemUnit} onChange={(e) => setItemUnit(e.target.value)} className="col-span-2 rounded-xl border border-gray-200 bg-[#F6F7F8] px-2 py-2 text-sm font-semibold">
              <option value="L">L</option><option value="kg">kg</option><option value="pcs">pcs</option><option value="pack">pack</option>
            </select>
            <button type="submit" className="col-span-2 rounded-xl bg-[#164E3F] text-white text-sm font-semibold py-2">Add</button>
          </form>
        )}

        {leftovers.length > 0 && (
          <div className="space-y-2 pt-1">
            {leftovers.map((lf) => (
              <div key={lf.id} className="rounded-2xl bg-emerald-50/60 border border-emerald-200 px-4 py-3 flex items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-bold text-emerald-950">{lf.name}</p>
                  <p className="text-xs text-emerald-700">{lf.coveredDays.length} {lf.coveredDays.length === 1 ? 'day' : 'days'} left</p>
                </div>
                <button onClick={() => onRemoveLeftover(lf.id)} className="p-1.5 rounded-lg text-emerald-600 hover:bg-white hover:text-red-600 transition"><Trash2 className="w-4 h-4" /></button>
              </div>
            ))}
          </div>
        )}

        {inventory.length === 0 ? (
          <p className="text-sm text-gray-500 py-4 text-center">Your fridge is empty. Add items above or buy your Sunday Korzinka list!</p>
        ) : (
          <ul className="divide-y divide-gray-100 rounded-2xl border border-gray-200 px-4">
            {inventory.map((item) => {
              const step = item.unit === 'L' || item.unit === 'kg' ? 0.2 : item.unit === 'pack' ? 0.5 : 1
              return (
                <li key={item.id} className="flex items-center justify-between gap-3 py-3">
                  <p className="text-sm sm:text-base font-semibold text-gray-900">
                    {item.name}: <span className="text-[#164E3F]">{item.qty} {item.unit}</span>
                  </p>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button onClick={() => onAdjustInventoryQty(item.id, -step)} className="inline-flex items-center gap-0.5 rounded-lg border border-gray-200 bg-[#F6F7F8] hover:bg-gray-200/70 px-2.5 py-1.5 text-xs font-semibold text-gray-700 transition">
                      <Minus className="w-3 h-3" />{step}
                    </button>
                    <button onClick={() => onAdjustInventoryQty(item.id, step)} className="p-1.5 rounded-lg border border-gray-200 bg-[#F6F7F8] hover:bg-gray-200/70 text-gray-700 transition"><Plus className="w-3.5 h-3.5" /></button>
                    <button onClick={() => onRemoveInventoryItem(item.id)} className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </section>

      <section className="space-y-3">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Cook From My Fridge Only ({cookableNowRecipes.length})</h2>
          <p className="text-sm text-gray-500 mt-0.5">100% match recipes you can cook right now using strictly what is in your fridge.</p>
        </div>
        {cookableNowRecipes.length === 0 ? (
          <div className="rounded-3xl bg-white border border-gray-200 p-6 text-center space-y-1.5">
            <p className="text-sm font-semibold text-gray-800">No 100% match recipes with your current fridge items.</p>
            <p className="text-xs text-gray-500">Add items above or tap “Bought Everything → Add to My Fridge” on Sunday Bazarlik.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {cookableNowRecipes.map((recipe) => (
              <div key={recipe.id} className="rounded-3xl bg-white border border-gray-200 p-4 sm:p-5 flex items-center justify-between gap-3 hover:border-gray-300 transition">
                <button onClick={() => onOpenRecipe(recipe)} className="text-left min-w-0 flex-1 group">
                  <p className="text-base font-bold text-gray-900 group-hover:text-[#164E3F] transition">{recipe.name}</p>
                  <p className="text-xs sm:text-sm text-gray-500 mt-0.5">{recipe.prepMinutes} min · {recipe.equipment || 'Pan'}{recipe.leakProof ? ' · Leak-Proof' : ' · Home Only'}</p>
                </button>
                <div className="flex items-center gap-2 shrink-0">
                  <button onClick={() => onCookAndDeduct(recipe)} className="inline-flex items-center gap-1 rounded-xl bg-[#164E3F] hover:bg-[#113D31] text-white px-3.5 py-2 text-xs font-semibold transition">
                    <CheckCircle2 className="w-3.5 h-3.5" />Cooked
                  </button>
                  <button onClick={() => onOpenRecipe(recipe)} className="p-1.5 text-gray-300 hover:text-gray-600"><ChevronRight className="w-5 h-5" /></button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

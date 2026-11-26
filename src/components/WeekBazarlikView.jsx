import React, { useState } from 'react'
import { Sparkles, ShoppingBag, CheckCircle2, RefreshCw, Loader2 } from 'lucide-react'
import { WEEK_DAYS, getRecipeById, formatUZS, formatQty, getDayActiveCookMinutes, getMissingKorzinkaList } from '../utils/planner'

const EXAMPLE_NOTE = 'Eating out Saturday, Tuesday buying 30k hot-dog, already have Olivie for 2 days'

export function WeekBazarlikView({ plan, inventory, hasApiKey, isAIPlanning, lastSundayReply, onRunSundayBazarlik, onBoughtEverythingToFridge, onSwapDish, onOpenRecipe, onRegenerateWeek }) {
  const [notes, setNotes] = useState('')
  const korzinkaList = getMissingKorzinkaList(plan, inventory)

  const handleSubmit = (e) => {
    e.preventDefault()
    if (isAIPlanning) return
    if (notes.trim()) onRunSundayBazarlik(notes.trim())
    else onRegenerateWeek()
  }

  return (
    <div className="space-y-6">
      <section className="rounded-3xl bg-white border border-gray-200 p-5 sm:p-6 shadow-xs space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900 tracking-tight">Sunday Korzinka Bazarlik</h2>
            <p className="text-sm text-gray-500 mt-0.5">Write your week’s schedule below to generate your 7-day plan and only the missing ingredients you need to buy.</p>
          </div>
          <span className="text-xs font-semibold text-gray-400 shrink-0 hidden sm:inline">{hasApiKey ? 'Gemini 2.5 Flash' : 'Smart Mode'}</span>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder={`e.g. "${EXAMPLE_NOTE}"`} className="w-full rounded-2xl border border-gray-200 bg-[#F6F7F8] px-4 py-3 text-sm text-gray-900 placeholder:text-gray-400 focus:bg-white focus:border-[#164E3F] focus:outline-none resize-none" />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button type="button" onClick={() => setNotes(EXAMPLE_NOTE)} className="text-xs font-semibold text-[#164E3F] hover:underline">Use example note</button>
            <button type="submit" disabled={isAIPlanning} className="inline-flex items-center gap-2 rounded-2xl bg-[#164E3F] hover:bg-[#113D31] disabled:opacity-50 text-white px-5 py-2.5 text-sm font-semibold transition">
              {isAIPlanning ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              {isAIPlanning ? 'Planning...' : 'Generate Week & Korzinka List'}
            </button>
          </div>
        </form>

        {lastSundayReply && <div className="rounded-2xl bg-emerald-50/70 border border-emerald-200/80 px-4 py-3 text-sm text-emerald-950">{lastSundayReply}</div>}

        <div className="pt-2 border-t border-gray-100 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
                <ShoppingBag className="w-4 h-4 text-[#164E3F]" />Missing Ingredients to Buy at Korzinka ({korzinkaList.items.length})
              </h3>
              <p className="text-xs text-gray-500">Automatically subtracted everything already in My Dorm Fridge.</p>
            </div>
            <span className="text-base font-bold text-gray-900">{formatUZS(korzinkaList.totalCost)}</span>
          </div>

          {korzinkaList.items.length === 0 ? (
            <div className="rounded-2xl bg-emerald-50/60 border border-emerald-200 px-4 py-4 text-sm font-medium text-emerald-900 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />You already have 100% of this week’s ingredients in your Dorm Fridge!
            </div>
          ) : (
            <>
              <ul className="divide-y divide-gray-100 rounded-2xl border border-gray-200 px-4">
                {korzinkaList.items.map((item) => (
                  <li key={item.id} className="flex items-center justify-between py-2.5 text-sm">
                    <div>
                      <span className="font-semibold text-gray-900">{item.name}</span>
                      <span className="text-gray-500 ml-2">{formatQty(item.qty, item.unit)}</span>
                    </div>
                    <span className="font-semibold text-gray-700">{formatUZS(item.estimatedCost)}</span>
                  </li>
                ))}
              </ul>
              <button onClick={() => onBoughtEverythingToFridge(korzinkaList.items, korzinkaList.totalCost)} className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-[#164E3F] hover:bg-[#113D31] text-white py-3.5 text-sm font-bold transition">
                <CheckCircle2 className="w-4 h-4" />Bought Everything → Add to My Fridge ({formatUZS(korzinkaList.totalCost)})
              </button>
            </>
          )}
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900">7-Day Overview</h2>
          <button onClick={onRegenerateWeek} className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-gray-900 transition">
            <RefreshCw className="w-3.5 h-3.5" />Shuffle Week
          </button>
        </div>

        <div className="space-y-3">
          {plan.days.map((dayPlan, idx) => {
            const dayMeta = WEEK_DAYS[idx]
            const dayMode = dayPlan.dayMode || 'normal'
            const bf = dayPlan.breakfastId ? getRecipeById(dayPlan.breakfastId) : null
            const lunch = dayPlan.homeLunchId ? getRecipeById(dayPlan.homeLunchId) : null
            const dinner = dayPlan.dinnerId ? getRecipeById(dayPlan.dinnerId) : null
            const totalMins = getDayActiveCookMinutes(dayPlan)

            return (
              <div key={dayMeta.key} className="rounded-3xl bg-white border border-gray-200 p-4 sm:p-5 space-y-3">
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-gray-100">
                  <h3 className="text-base font-bold text-gray-900">{dayMeta.name}</h3>
                  <span className="text-xs font-semibold text-gray-500">
                    {dayMode === 'leftover' ? 'Covered by Leftovers' : dayMode === 'outside' ? `Outside · ${formatUZS(dayPlan.outsideCostUZS || 0)}` : `${totalMins} min cook`}
                  </span>
                </div>

                {dayMode === 'leftover' ? (
                  <p className="text-sm font-medium text-emerald-800">{dayPlan.leftoverLabel || 'Covered by Leftovers — Do Not Cook'}</p>
                ) : dayMode === 'outside' ? (
                  <p className="text-sm font-medium text-amber-800">{dayPlan.outsideNote || 'Eating Outside'}</p>
                ) : (
                  <div className="divide-y divide-gray-100">
                    <div className="py-2 flex items-center justify-between gap-3">
                      <button onClick={() => bf && dayMode !== 'brunch' && onOpenRecipe(bf)} className="text-left min-w-0 flex-1">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-gray-400 block">Breakfast</span>
                        <span className="text-sm font-semibold text-gray-900 block truncate">{dayMode === 'brunch' ? 'Skipped (Woke up late)' : bf?.name || '—'}</span>
                      </button>
                      {dayMode !== 'brunch' && <button onClick={() => onSwapDish(idx, 'breakfast')} className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-700"><RefreshCw className="w-3.5 h-3.5" /></button>}
                    </div>
                    <div className="py-2 flex items-center justify-between gap-3">
                      <button onClick={() => lunch && onOpenRecipe(lunch)} className="text-left min-w-0 flex-1">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-gray-400 block">Lunch · At Home</span>
                        <span className="text-sm font-semibold text-gray-900 block truncate">{lunch?.name || '—'}</span>
                      </button>
                      {!dayPlan.isSlowCookLeftover && <button onClick={() => onSwapDish(idx, 'homeLunch')} className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-700"><RefreshCw className="w-3.5 h-3.5" /></button>}
                    </div>
                    <div className="py-2 flex items-center justify-between gap-3">
                      <button onClick={() => dinner && onOpenRecipe(dinner)} className="text-left min-w-0 flex-1">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-gray-400 block">{idx === 5 ? 'Dinner · Weekend Slow-Cook' : 'Dinner · Leak-Proof Bag'}</span>
                        <span className="text-sm font-semibold text-gray-900 block truncate">{dinner?.name || '—'}</span>
                      </button>
                      <button onClick={() => onSwapDish(idx, 'dinner')} className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-700"><RefreshCw className="w-3.5 h-3.5" /></button>
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}

import React from 'react'
import { CheckCircle2, Clock, RotateCcw, ChevronRight } from 'lucide-react'
import { WEEK_DAYS, getRecipeById, getDayActiveCookMinutes, isRecipe100PercentInFridge } from '../utils/planner'

function shortEquipment(eq) {
  if (!eq) return 'Pan'
  if (eq.toLowerCase().includes('kazan') && eq.toLowerCase().includes('pan')) return 'Pan & Kazan'
  if (eq.toLowerCase().includes('kazan')) return 'Kazan'
  if (eq.toLowerCase().includes('oven')) return 'Oven / Pan'
  if (eq.toLowerCase().includes('no-cook')) return 'No-Cook'
  return 'Pan'
}

export function MyDayView({ plan, selectedDayIndex, onSelectDayIndex, inventory, cookedMealKeys, onOpenRecipe, onCookAndDeduct, onToggleBrunchMode, onClearDayOverride, onGoToBazarlik }) {
  const dayPlan = plan.days[selectedDayIndex] || plan.days[0]
  const dayMeta = WEEK_DAYS[selectedDayIndex] || WEEK_DAYS[0]
  const dayMode = dayPlan.dayMode || 'normal'
  const totalMins = getDayActiveCookMinutes(dayPlan)

  const breakfast = dayPlan.breakfastId ? getRecipeById(dayPlan.breakfastId) : null
  const homeLunch = dayPlan.homeLunchId ? getRecipeById(dayPlan.homeLunchId) : null
  const dinner = dayPlan.dinnerId ? getRecipeById(dayPlan.dinnerId) : null

  const meals = [
    { slotKey: 'breakfast', label: 'Breakfast', skipped: dayMode === 'brunch', skippedNote: 'Skipped — combined with Home Lunch before 1:30 PM', recipe: breakfast },
    { slotKey: 'lunch', label: dayPlan.isSlowCookLeftover ? 'Home Lunch · Weekend Leftover' : 'Home Lunch · Before 1:30 PM', skipped: false, recipe: homeLunch },
    { slotKey: 'dinner', label: selectedDayIndex === 5 ? 'Weekend Slow-Cook · At Dorm' : 'Leak-Proof Uni Dinner · Pack Before 1:30 PM', skipped: false, recipe: dinner },
  ]

  return (
    <div className="space-y-5">
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 tracking-tight">{dayMeta.name}</h2>
            <p className="text-sm text-gray-500 mt-0.5">{dayMeta.scheduleLabel}</p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-gray-200 px-3 py-1.5 text-xs font-semibold text-gray-700 shrink-0">
            <Clock className="w-3.5 h-3.5 text-[#164E3F]" />
            {totalMins} min total
          </span>
        </div>

        <div className="grid grid-cols-7 gap-1 bg-white p-1 rounded-2xl border border-gray-200">
          {WEEK_DAYS.map((d, idx) => (
            <button key={d.key} onClick={() => onSelectDayIndex(idx)} className={`py-2 rounded-xl text-xs font-semibold transition ${idx === selectedDayIndex ? 'bg-[#164E3F] text-white' : 'text-gray-600 hover:bg-gray-50'}`}>
              {d.short}
            </button>
          ))}
        </div>

        {!dayMeta.isWeekend && dayMode !== 'leftover' && dayMode !== 'outside' && (
          <label className="flex items-center justify-between rounded-2xl bg-white border border-gray-200 px-4 py-3 cursor-pointer">
            <span className="text-sm font-medium text-gray-700">Woke up late (skip breakfast, combine with lunch)</span>
            <input type="checkbox" checked={dayMode === 'brunch'} onChange={() => onToggleBrunchMode(selectedDayIndex)} className="h-4 w-4 accent-[#164E3F] rounded cursor-pointer" />
          </label>
        )}
      </div>

      {dayMode === 'leftover' ? (
        <div className="rounded-3xl bg-white border border-gray-200 p-6 space-y-3">
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">Covered by Leftovers — Do Not Cook</p>
          <h3 className="text-xl font-bold text-gray-900">{dayPlan.leftoverLabel || 'Batch Leftover Meal'}</h3>
          <p className="text-sm text-gray-500">No cooking needed today. Your ingredients and budget are saved automatically.</p>
          <button onClick={() => onClearDayOverride(selectedDayIndex)} className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#164E3F] hover:underline pt-1">
            <RotateCcw className="w-4 h-4" />Switch back to 3 home meals
          </button>
        </div>
      ) : dayMode === 'outside' ? (
        <div className="rounded-3xl bg-white border border-gray-200 p-6 space-y-3">
          <p className="text-xs font-bold uppercase tracking-wider text-amber-700">Eating Outside Today</p>
          <h3 className="text-xl font-bold text-gray-900">{dayPlan.outsideNote || 'Outside Food'}</h3>
          <button onClick={() => onClearDayOverride(selectedDayIndex)} className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#164E3F] hover:underline pt-1">
            <RotateCcw className="w-4 h-4" />Restore 3 home meals
          </button>
        </div>
      ) : (
        <div className="space-y-3.5">
          {meals.map((slot) => {
            if (slot.skipped) {
              return (
                <div key={slot.slotKey} className="rounded-3xl bg-gray-100/80 border border-gray-200 px-5 py-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">{slot.label}</p>
                  <p className="text-sm font-medium text-gray-600 mt-1">{slot.skippedNote}</p>
                </div>
              )
            }
            if (!slot.recipe) return null
            const cookKey = `${dayMeta.key}-${slot.slotKey}-${slot.recipe.id}`
            const isDone = cookedMealKeys.includes(cookKey)
            const inFridgeNow = isRecipe100PercentInFridge(slot.recipe, inventory)

            return (
              <div key={slot.slotKey} className="rounded-3xl bg-white border border-gray-200 p-5 shadow-xs hover:border-gray-300 transition space-y-4">
                <button onClick={() => onOpenRecipe(slot.recipe, cookKey)} className="w-full text-left group flex items-start justify-between gap-3">
                  <div className="space-y-1.5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">{slot.label}</p>
                    <h3 className="text-lg sm:text-xl font-bold text-gray-900 group-hover:text-[#164E3F] transition leading-snug">{slot.recipe.name}</h3>
                    <p className="text-sm text-gray-500">
                      {slot.recipe.prepMinutes} min · {shortEquipment(slot.recipe.equipment)}
                      {inFridgeNow ? <span className="text-emerald-700 font-medium"> · In Fridge</span> : <span className="text-amber-700 font-medium"> · On Sunday Bazarlik</span>}
                    </p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-gray-300 group-hover:text-[#164E3F] shrink-0 mt-1 transition" />
                </button>
                <div className="flex items-center justify-between gap-3 pt-1 border-t border-gray-100">
                  {!inFridgeNow ? (
                    <button onClick={onGoToBazarlik} className="text-xs font-semibold text-amber-700 hover:underline">Buy missing items on Bazarlik →</button>
                  ) : (
                    <span className="text-xs text-gray-400">Tap meal for visual cooking mode</span>
                  )}
                  <button onClick={() => onCookAndDeduct(slot.recipe, cookKey)} className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold transition shrink-0 ${isDone ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-[#164E3F] hover:bg-[#113D31] text-white'}`}>
                    <CheckCircle2 className="w-4 h-4" />
                    {isDone ? 'Cooked ✓' : 'Cooked (Deduct Ingredients)'}
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

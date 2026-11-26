import React, { useState, useEffect } from 'react'
import { ArrowLeft, Play, Pause, RotateCcw, Plus, Check, CheckCircle2, ShieldCheck, Clock, Utensils } from 'lucide-react'
import { INGREDIENTS } from '../data/ingredients'
import { formatQty, findFridgeItemForIngredient } from '../utils/planner'
import { getDishVisual, getStepVisual } from '../utils/recipeVisuals'
import { SmartCookingImage } from './SmartCookingImage'

export function CookingModePage({ recipe, inventory, isCooked, onBack, onCookAndDeduct }) {
  const totalSeconds = (recipe?.prepMinutes || 10) * 60
  const [secondsLeft, setSecondsLeft] = useState(totalSeconds)
  const [running, setRunning] = useState(false)
  const [doneSteps, setDoneSteps] = useState({})

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
    setSecondsLeft((recipe?.prepMinutes || 10) * 60)
    setRunning(false)
    setDoneSteps({})
  }, [recipe?.id])

  useEffect(() => {
    if (!running) return
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) { setRunning(false); return 0 }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(timer)
  }, [running])

  if (!recipe) return null

  const dishVisual = getDishVisual(recipe)
  const mins = Math.floor(secondsLeft / 60)
  const secs = secondsLeft % 60
  const completedCount = Object.values(doneSteps).filter(Boolean).length

  return (
    <div className="min-h-screen bg-[#F6F7F8] text-gray-900 pb-28">
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-gray-200 shadow-xs">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <button onClick={onBack} className="inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 -ml-2 text-sm font-semibold text-gray-700 hover:bg-gray-100 hover:text-gray-900 transition shrink-0">
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Menu</span>
          </button>
          <span className="text-xs font-semibold text-gray-400 truncate hidden sm:inline">
            Cooking Mode · {completedCount}/{recipe.steps.length} steps
          </span>
        </div>

        <div className="border-t border-gray-100 bg-[#F6F7F8]/95">
          <div className="max-w-3xl mx-auto px-4 py-2.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Clock className="w-4 h-4 text-[#164E3F] shrink-0" />
              <span className="font-mono text-xl sm:text-2xl font-bold text-gray-900 tabular-nums">
                {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
              </span>
              <span className="text-xs text-gray-500 hidden sm:inline">
                {secondsLeft === 0 ? 'Done! Cool before sealing.' : `Target ${recipe.prepMinutes} min`}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button onClick={() => setRunning((r) => !r)} className="inline-flex items-center gap-1.5 rounded-xl bg-[#164E3F] hover:bg-[#113D31] text-white px-3.5 py-2 text-xs sm:text-sm font-semibold transition">
                {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {running ? 'Pause' : 'Start'}
              </button>
              <button onClick={() => { setRunning(false); setSecondsLeft(totalSeconds) }} className="inline-flex items-center gap-1 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 px-2.5 py-2 text-xs font-semibold text-gray-700 transition" aria-label="Reset timer">
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Reset</span>
              </button>
              <button onClick={() => setSecondsLeft((s) => s + 60)} className="inline-flex items-center gap-0.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 px-2.5 py-2 text-xs font-semibold text-gray-700 transition">
                <Plus className="w-3.5 h-3.5" />1m
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-6 space-y-6">
        <section className="rounded-3xl bg-white border border-gray-200 overflow-hidden shadow-xs">
          <SmartCookingImage src={recipe.imageUrl || dishVisual.imageUrl} alt={recipe.name} actionType={dishVisual.actionType} fallbackLabel={dishVisual.label} className="w-full h-56 sm:h-72" />
          <div className="p-5 sm:p-6 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-[#F6F7F8] border border-gray-200 px-3 py-1 text-xs font-semibold text-gray-800">
                <Clock className="w-3.5 h-3.5 text-[#164E3F]" />
                {recipe.prepMinutes} min{recipe.simmerHours ? ` + ${recipe.simmerHours} hr simmer` : ''}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#F6F7F8] border border-gray-200 px-3 py-1 text-xs font-semibold text-gray-800">
                <Utensils className="w-3.5 h-3.5 text-[#164E3F]" />
                {recipe.equipment || 'Frying Pan'}
              </span>
              {recipe.leakProof ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-semibold text-emerald-800">Leak-Proof Bag Safe</span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-xs font-semibold text-amber-800">Eat at Dorm</span>
              )}
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 leading-tight">{recipe.name}</h1>
            {recipe.packingTip && (
              <div className="rounded-2xl bg-emerald-50/70 border border-emerald-200/80 px-4 py-3 flex items-start gap-2.5 text-sm text-emerald-950">
                <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                <span>{recipe.packingTip}</span>
              </div>
            )}
          </div>
        </section>

        <section className="rounded-3xl bg-white border border-gray-200 p-5 sm:p-6 shadow-xs space-y-3">
          <h2 className="text-lg font-bold text-gray-900">Ingredients Needed</h2>
          <ul className="divide-y divide-gray-100">
            {recipe.ingredients.map(({ id, qty }) => {
              const ing = INGREDIENTS[id]
              if (!ing) return null
              const fridgeMatch = findFridgeItemForIngredient(id, inventory)
              const hasEnough = id === 'pantry_basics' || (fridgeMatch && fridgeMatch.qty >= qty - 0.001)
              return (
                <li key={id} className="flex items-center justify-between gap-3 py-3 text-sm sm:text-base">
                  <div>
                    <span className="font-semibold text-gray-900">{ing.name}</span>
                    <span className="text-gray-500 ml-2">{formatQty(qty, ing.unit)}</span>
                  </div>
                  {hasEnough ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-semibold text-emerald-800 shrink-0">
                      In Fridge{fridgeMatch ? ` (${fridgeMatch.qty} ${fridgeMatch.unit})` : ''}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-xs font-semibold text-amber-800 shrink-0">
                      Missing
                    </span>
                  )}
                </li>
              )
            })}
          </ul>
        </section>

        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg sm:text-xl font-bold text-gray-900">Visual Step-by-Step Guide</h2>
            <span className="text-xs font-semibold text-gray-500">Tap checkbox as you cook</span>
          </div>
          <div className="space-y-4">
            {recipe.steps.map((stepText, idx) => {
              const checked = !!doneSteps[idx]
              const stepVisual = getStepVisual(stepText, recipe)
              return (
                <article key={idx} className={`rounded-3xl bg-white border overflow-hidden transition shadow-xs ${checked ? 'border-emerald-300 opacity-75' : 'border-gray-200'}`}>
                  <SmartCookingImage src={stepVisual.imageUrl} alt={`Step ${idx + 1}: ${stepVisual.actionLabel}`} actionType={stepVisual.actionType} fallbackLabel={stepVisual.actionLabel} className="w-full h-44 sm:h-56" />
                  <div className="p-5 flex items-start justify-between gap-4">
                    <div className="space-y-1.5">
                      <p className="text-xs font-bold uppercase tracking-wider text-[#164E3F]">Step {idx + 1} · {stepVisual.actionLabel}</p>
                      <p className={`text-base sm:text-lg leading-relaxed ${checked ? 'line-through text-gray-400' : 'text-gray-900 font-medium'}`}>{stepText}</p>
                    </div>
                    <button onClick={() => setDoneSteps((p) => ({ ...p, [idx]: !p[idx] }))} className={`mt-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border-2 transition ${checked ? 'bg-[#164E3F] border-[#164E3F] text-white' : 'bg-[#F6F7F8] border-gray-300 text-gray-400 hover:border-[#164E3F]'}`} aria-label={`Complete step ${idx + 1}`}>
                      <Check className="w-5 h-5" />
                    </button>
                  </div>
                </article>
              )
            })}
          </div>
        </section>
      </main>

      <div className="fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-gray-200 px-4 py-3">
        <div className="max-w-3xl mx-auto">
          <button onClick={onCookAndDeduct} className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-[#164E3F] hover:bg-[#113D31] active:scale-[0.99] text-white py-3.5 px-5 text-sm sm:text-base font-bold shadow-md transition">
            <CheckCircle2 className="w-5 h-5" />
            {isCooked ? '✅ Cooked Again (Deduct Ingredients from Fridge)' : '✅ Cooked (Deduct Ingredients from Fridge)'}
          </button>
        </div>
      </div>
    </div>
  )
}

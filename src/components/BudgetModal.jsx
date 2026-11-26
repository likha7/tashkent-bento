import React, { useState } from 'react'
import { X, Trash2, RotateCcw } from 'lucide-react'
import { OUTSIDE_FOOD_OPTIONS, WEEKLY_BUDGET_TOTAL } from '../data/ingredients'
import { formatUZS } from '../utils/planner'

export function BudgetModal({ expenses, totalSpent, onLogExpense, onDeleteExpense, onResetWeek, onClose }) {
  const [customAmount, setCustomAmount] = useState('')
  const [customNote, setCustomNote] = useState('')
  const pct = Math.min(100, Math.round((totalSpent / WEEKLY_BUDGET_TOTAL) * 100))

  const handleCustomSubmit = (e) => {
    e.preventDefault()
    const val = parseInt(customAmount, 10)
    if (!val || val <= 0) return
    onLogExpense({ amount: val, category: 'outside', note: customNote.trim() || 'Outside Food' })
    setCustomAmount('')
    setCustomNote('')
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-xs p-0 sm:p-4" onClick={onClose}>
      <div className="w-full max-w-md max-h-[88vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white border border-gray-200 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="sticky top-0 z-10 flex items-center justify-between px-5 py-4 bg-white border-b border-gray-100">
          <h3 className="text-lg font-bold text-gray-900">Weekly Budget &amp; Outside Food</h3>
          <button onClick={onClose} className="p-1.5 rounded-full text-gray-400 hover:bg-gray-100 hover:text-gray-700"><X className="w-5 h-5" /></button>
        </div>

        <div className="p-5 space-y-5">
          <div className="rounded-2xl bg-[#F6F7F8] border border-gray-200 p-4 space-y-2">
            <div className="flex items-baseline justify-between">
              <span className="text-xl font-bold text-gray-900">{formatUZS(totalSpent)}</span>
              <span className="text-xs font-semibold text-gray-500">/ {formatUZS(WEEKLY_BUDGET_TOTAL)}</span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-gray-200 overflow-hidden">
              <div className={`h-full rounded-full transition-all ${totalSpent > WEEKLY_BUDGET_TOTAL ? 'bg-red-500' : 'bg-[#164E3F]'}`} style={{ width: `${pct}%` }} />
            </div>
            <p className="text-xs text-gray-500">
              {totalSpent <= WEEKLY_BUDGET_TOTAL ? `${formatUZS(WEEKLY_BUDGET_TOTAL - totalSpent)} remaining this week` : `Over weekly limit by ${formatUZS(totalSpent - WEEKLY_BUDGET_TOTAL)}`}
            </p>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-gray-400">Quick Log Outside Food</p>
            <div className="grid grid-cols-2 gap-2">
              {OUTSIDE_FOOD_OPTIONS.map((opt) => (
                <button key={opt.id} onClick={() => onLogExpense({ amount: opt.costUZS, category: 'outside', note: opt.label })} className="rounded-2xl border border-gray-200 bg-[#F6F7F8] hover:bg-gray-100 px-3 py-2.5 text-left transition">
                  <p className="text-sm font-bold text-gray-900">{opt.label}</p>
                  <p className="text-xs font-semibold text-[#164E3F]">{formatUZS(opt.costUZS)}</p>
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleCustomSubmit} className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-gray-400">Custom Amount (UZS)</p>
            <div className="flex gap-2">
              <input type="number" min="1000" step="1000" placeholder="Amount" value={customAmount} onChange={(e) => setCustomAmount(e.target.value)} className="w-32 rounded-xl border border-gray-200 bg-[#F6F7F8] px-3 py-2 text-sm font-semibold focus:bg-white focus:border-[#164E3F] focus:outline-none" required />
              <input type="text" placeholder="Note (e.g. Fruits)" value={customNote} onChange={(e) => setCustomNote(e.target.value)} className="flex-1 rounded-xl border border-gray-200 bg-[#F6F7F8] px-3 py-2 text-sm focus:bg-white focus:border-[#164E3F] focus:outline-none" />
              <button type="submit" className="rounded-xl bg-[#164E3F] hover:bg-[#113D31] text-white px-4 py-2 text-sm font-semibold">Add</button>
            </div>
          </form>

          {expenses.length > 0 && (
            <div className="space-y-2 pt-1 border-t border-gray-100">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold uppercase tracking-wider text-gray-400">This Week ({expenses.length})</p>
                <button onClick={onResetWeek} className="inline-flex items-center gap-1 text-xs font-semibold text-gray-500 hover:text-gray-900"><RotateCcw className="w-3 h-3" />Reset Week</button>
              </div>
              <ul className="divide-y divide-gray-100 max-h-48 overflow-y-auto">
                {expenses.map((exp) => (
                  <li key={exp.id} className="flex items-center justify-between py-2 text-sm">
                    <span className="text-gray-700 font-medium truncate pr-2">{exp.note}</span>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-semibold text-gray-900">{formatUZS(exp.amount)}</span>
                      <button onClick={() => onDeleteExpense(exp.id)} className="p-1 text-gray-400 hover:text-red-600"><Trash2 className="w-3.5 h-3.5" /></button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

import React, { useState } from 'react'
import { X, KeyRound, Eye, EyeOff, CheckCircle2, Sparkles, Shield, Smartphone, CloudUpload, CloudDownload, Copy, Check, Loader2 } from 'lucide-react'
import { testGeminiApiKey } from '../utils/geminiService'
import { DORM_EQUIPMENT } from '../data/ingredients'

export function SettingsModal({ apiKey, onSaveApiKey, syncConfig, onSaveSyncConfig, onPushCloud, onPullCloud, onGenerateBackupCode, onRestoreBackupCode, lastSyncedAt, onClose }) {
  const [tab, setTab] = useState('ai')
  const [draftKey, setDraftKey] = useState(apiKey || '')
  const [showKey, setShowKey] = useState(false)
  const [testState, setTestState] = useState(null)

  const [draftSync, setDraftSync] = useState(syncConfig || { provider: 'firebase', roomId: 'my-tashkent-dorm', autoSync: false, firebaseProjectId: '', firebaseApiKey: '', supabaseUrl: '', supabaseAnonKey: '' })
  const [syncBusy, setSyncBusy] = useState(null)
  const [syncMsg, setSyncMsg] = useState(null)
  const [copiedCode, setCopiedCode] = useState(false)
  const [pasteCode, setPasteCode] = useState('')
  const [backupMsg, setBackupMsg] = useState(null)

  const handleSaveAI = (e) => { e.preventDefault(); onSaveApiKey(draftKey.trim()); onClose() }
  const handleTestAI = async () => { setTestState('loading'); setTestState(await testGeminiApiKey(draftKey)) }
  const handleSaveSync = (e) => { e.preventDefault(); onSaveSyncConfig(draftSync); setSyncMsg({ ok: true, text: 'Cloud sync settings saved!' }) }

  const handlePush = async () => {
    setSyncBusy('push'); setSyncMsg(null)
    try { onSaveSyncConfig(draftSync); await onPushCloud(draftSync); setSyncMsg({ ok: true, text: 'Pushed to cloud!' }) }
    catch (err) { setSyncMsg({ ok: false, text: err.message }) }
    finally { setSyncBusy(null) }
  }

  const handlePull = async () => {
    setSyncBusy('pull'); setSyncMsg(null)
    try { onSaveSyncConfig(draftSync); await onPullCloud(draftSync); setSyncMsg({ ok: true, text: 'Pulled latest data from cloud!' }) }
    catch (err) { setSyncMsg({ ok: false, text: err.message }) }
    finally { setSyncBusy(null) }
  }

  const handleCopyBackup = async () => {
    try {
      await navigator.clipboard.writeText(onGenerateBackupCode())
      setCopiedCode(true)
      setBackupMsg({ ok: true, text: 'Backup code copied! Paste it on your phone or laptop.' })
      setTimeout(() => setCopiedCode(false), 2500)
    } catch {
      setPasteCode(onGenerateBackupCode())
      setBackupMsg({ ok: true, text: 'Generated code below — copy it manually.' })
    }
  }

  const handleRestoreBackup = () => {
    if (!pasteCode.trim()) return
    try { onRestoreBackupCode(pasteCode.trim()); setPasteCode(''); setBackupMsg({ ok: true, text: 'Restored fridge, 7-day plan & budget!' }) }
    catch (err) { setBackupMsg({ ok: false, text: err.message }) }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4" onClick={onClose}>
      <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-3xl bg-white border border-gray-200 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="sticky top-0 z-10 flex items-center justify-between px-5 py-4 bg-[#F6F7F8] border-b border-gray-200">
          <div className="flex items-center gap-2">
            <KeyRound className="w-5 h-5 text-[#164E3F]" />
            <h3 className="text-lg font-bold text-gray-900">Settings &amp; Multi-Device Sync</h3>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-full text-gray-500 hover:bg-gray-200/70"><X className="w-5 h-5" /></button>
        </div>

        <div className="px-5 pt-4">
          <div className="grid grid-cols-2 gap-1.5 bg-[#F6F7F8] p-1 rounded-2xl border border-gray-200">
            <button type="button" onClick={() => setTab('ai')} className={`inline-flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold transition ${tab === 'ai' ? 'bg-[#164E3F] text-white' : 'text-gray-600 hover:bg-white'}`}>
              <Sparkles className="w-3.5 h-3.5" />Gemini AI &amp; Dorm
            </button>
            <button type="button" onClick={() => setTab('sync')} className={`inline-flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold transition ${tab === 'sync' ? 'bg-[#164E3F] text-white' : 'text-gray-600 hover:bg-white'}`}>
              <Smartphone className="w-3.5 h-3.5" />Sync Devices
            </button>
          </div>
        </div>

        {tab === 'ai' && (
          <form onSubmit={handleSaveAI} className="p-5 space-y-5">
            <div className={`rounded-2xl p-3.5 border text-xs flex items-start gap-2.5 ${apiKey ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-amber-50 border-amber-200 text-amber-900'}`}>
              <Sparkles className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">{apiKey ? 'Gemini 2.5 Flash Active' : 'Smart Fallback Mode Active'}</p>
                <p className="mt-0.5 opacity-85">{apiKey ? 'Calls gemini-2.5-flash directly from your browser.' : 'Paste a free Gemini API key below for full AI planning.'}</p>
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold text-gray-700">Gemini API Key (<code>gemini-2.5-flash</code>)</label>
              <div className="relative">
                <input type={showKey ? 'text' : 'password'} value={draftKey} onChange={(e) => { setDraftKey(e.target.value); setTestState(null) }} placeholder="AIzaSy..." className="w-full rounded-xl border border-gray-200 bg-[#F6F7F8] pl-3.5 pr-10 py-2.5 text-sm font-mono focus:bg-white focus:border-[#164E3F] focus:outline-none" />
                <button type="button" onClick={() => setShowKey((s) => !s)} className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-700">{showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}</button>
              </div>
              <div className="flex items-center justify-between pt-1">
                <button type="button" onClick={handleTestAI} disabled={testState === 'loading' || !draftKey.trim()} className="text-xs font-bold text-[#164E3F] hover:underline disabled:opacity-40">{testState === 'loading' ? 'Testing...' : 'Test API Key'}</button>
                {draftKey && <button type="button" onClick={() => { setDraftKey(''); onSaveApiKey(''); setTestState(null) }} className="text-xs font-semibold text-rose-600 hover:underline">Clear Key</button>}
              </div>
              {testState && testState !== 'loading' && <p className={`text-xs font-semibold flex items-center gap-1.5 ${testState.ok ? 'text-emerald-700' : 'text-rose-600'}`}>{testState.ok && <CheckCircle2 className="w-3.5 h-3.5" />}{testState.message}</p>}
            </div>

            <div className="flex items-start gap-2 text-[11px] text-gray-500">
              <Shield className="w-4 h-4 text-gray-400 shrink-0 mt-0.5" />
              <span>Stored only in your browser’s <code>localStorage</code>.</span>
            </div>

            <div className="rounded-2xl bg-[#F6F7F8] border border-gray-200 p-3.5 space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-gray-500">Dormitory Kitchen Equipment</p>
              <div className="flex flex-wrap gap-1.5">
                {DORM_EQUIPMENT.map((e) => <span key={e.id} className="rounded-lg bg-white border border-gray-200 px-2 py-1 text-[11px] font-semibold text-gray-700">{e.icon} {e.label}</span>)}
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button type="button" onClick={onClose} className="rounded-xl border border-gray-200 px-4 py-2 text-xs font-bold text-gray-600">Cancel</button>
              <button type="submit" className="rounded-xl bg-[#164E3F] text-white px-5 py-2 text-xs font-bold">Save Settings</button>
            </div>
          </form>
        )}

        {tab === 'sync' && (
          <div className="p-5 space-y-5">
            <div className="rounded-2xl bg-[#F6F7F8] border border-gray-200 p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h4 className="text-sm font-bold text-gray-900">1-Click Copy / Paste Sync Backup Code</h4>
                  <p className="text-xs text-gray-500">Instant phone ↔ laptop transfer with zero setup.</p>
                </div>
                <button type="button" onClick={handleCopyBackup} className="inline-flex items-center gap-1.5 rounded-xl bg-[#164E3F] text-white px-3 py-2 text-xs font-bold shrink-0">
                  {copiedCode ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}{copiedCode ? 'Copied!' : 'Copy Code'}
                </button>
              </div>
              <div className="flex gap-2">
                <input type="text" value={pasteCode} onChange={(e) => setPasteCode(e.target.value)} placeholder="Paste TBB1:... code here" className="flex-1 rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-mono" />
                <button type="button" onClick={handleRestoreBackup} disabled={!pasteCode.trim()} className="rounded-xl bg-gray-900 text-white disabled:opacity-40 px-3.5 py-2 text-xs font-bold">Restore</button>
              </div>
              {backupMsg && <p className={`text-xs font-semibold ${backupMsg.ok ? 'text-emerald-700' : 'text-rose-600'}`}>{backupMsg.text}</p>}
            </div>

            <form onSubmit={handleSaveSync} className="rounded-2xl border border-gray-200 p-4 space-y-3">
              <h4 className="text-sm font-bold text-gray-900">Real-Time Cloud Sync (Firebase / Supabase)</h4>
              <div className="grid grid-cols-2 gap-1.5">
                <button type="button" onClick={() => setDraftSync((s) => ({ ...s, provider: 'firebase' }))} className={`rounded-xl py-2 text-xs font-bold border ${draftSync.provider === 'firebase' ? 'bg-amber-50 border-amber-400 text-amber-900' : 'bg-white border-gray-200 text-gray-600'}`}>🔥 Firebase Firestore</button>
                <button type="button" onClick={() => setDraftSync((s) => ({ ...s, provider: 'supabase' }))} className={`rounded-xl py-2 text-xs font-bold border ${draftSync.provider === 'supabase' ? 'bg-emerald-50 border-emerald-400 text-emerald-900' : 'bg-white border-gray-200 text-gray-600'}`}>⚡ Supabase</button>
              </div>
              <input type="text" value={draftSync.roomId} onChange={(e) => setDraftSync((s) => ({ ...s, roomId: e.target.value }))} placeholder="Shared Room ID (e.g. my-tashkent-dorm)" className="w-full rounded-xl border border-gray-200 bg-[#F6F7F8] px-3 py-2 text-xs font-mono" />
              {draftSync.provider === 'firebase' ? (
                <div className="space-y-2">
                  <input type="text" value={draftSync.firebaseProjectId || ''} onChange={(e) => setDraftSync((s) => ({ ...s, firebaseProjectId: e.target.value }))} placeholder="Firebase Project ID" className="w-full rounded-xl border border-gray-200 bg-[#F6F7F8] px-3 py-2 text-xs font-mono" />
                  <input type="password" value={draftSync.firebaseApiKey || ''} onChange={(e) => setDraftSync((s) => ({ ...s, firebaseApiKey: e.target.value }))} placeholder="Firebase Web API Key" className="w-full rounded-xl border border-gray-200 bg-[#F6F7F8] px-3 py-2 text-xs font-mono" />
                </div>
              ) : (
                <div className="space-y-2">
                  <input type="text" value={draftSync.supabaseUrl || ''} onChange={(e) => setDraftSync((s) => ({ ...s, supabaseUrl: e.target.value }))} placeholder="Supabase URL" className="w-full rounded-xl border border-gray-200 bg-[#F6F7F8] px-3 py-2 text-xs font-mono" />
                  <input type="password" value={draftSync.supabaseAnonKey || ''} onChange={(e) => setDraftSync((s) => ({ ...s, supabaseAnonKey: e.target.value }))} placeholder="Supabase Anon Key" className="w-full rounded-xl border border-gray-200 bg-[#F6F7F8] px-3 py-2 text-xs font-mono" />
                </div>
              )}
              <label className="flex items-center justify-between text-xs text-gray-700 pt-1 cursor-pointer">
                <span className="font-semibold">Auto-sync changes across devices</span>
                <input type="checkbox" checked={!!draftSync.autoSync} onChange={(e) => setDraftSync((s) => ({ ...s, autoSync: e.target.checked }))} className="h-4 w-4 accent-[#164E3F]" />
              </label>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button type="button" disabled={!!syncBusy} onClick={handlePush} className="inline-flex items-center gap-1.5 rounded-xl bg-[#164E3F] text-white px-3 py-2 text-xs font-bold">{syncBusy === 'push' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CloudUpload className="w-3.5 h-3.5" />}Push Now</button>
                <button type="button" disabled={!!syncBusy} onClick={handlePull} className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-bold text-gray-700">{syncBusy === 'pull' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CloudDownload className="w-3.5 h-3.5" />}Pull Now</button>
                <button type="submit" className="ml-auto rounded-xl bg-gray-900 text-white px-3.5 py-2 text-xs font-bold">Save Config</button>
              </div>
              {syncMsg && <p className={`text-xs font-semibold ${syncMsg.ok ? 'text-emerald-700' : 'text-rose-600'}`}>{syncMsg.text}</p>}
              {lastSyncedAt && <p className="text-[11px] text-gray-400">Last synced: {new Date(lastSyncedAt).toLocaleTimeString()}</p>}
            </form>
          </div>
        )}
      </div>
    </div>
  )
}

import React, { useState } from 'react'

function CookingActionSVG({ actionType = 'frying-pan', label = '' }) {
  const palettes = {
    chopping: { bg: '#ECFDF5', accent: '#164E3F', soft: '#A7F3D0' },
    whisking: { bg: '#FEF9EE', accent: '#B45309', soft: '#FDE68A' },
    'frying-pan': { bg: '#FFF7ED', accent: '#C2410C', soft: '#FED7AA' },
    'kazan-boil': { bg: '#F0FDF4', accent: '#15803D', soft: '#BBF7D0' },
    'folding-wrap': { bg: '#FEF3C7', accent: '#92400E', soft: '#FDE68A' },
    simmering: { bg: '#FFF1F2', accent: '#BE123C', soft: '#FECDD3' },
    'packing-bento': { bg: '#ECFEFF', accent: '#0E7490', soft: '#A5F3FC' },
    serving: { bg: '#F3F4F6', accent: '#164E3F', soft: '#D1FAE5' },
  }
  const p = palettes[actionType] || palettes['frying-pan']

  return (
    <div className="w-full h-full flex flex-col items-center justify-center p-4 select-none" style={{ backgroundColor: p.bg }}>
      <svg viewBox="0 0 120 80" className="w-24 h-16" fill="none">
        {actionType === 'chopping' && (
          <>
            <rect x="16" y="44" width="88" height="20" rx="6" fill={p.soft} stroke={p.accent} strokeWidth="2.5" />
            <circle cx="42" cy="40" r="9" fill="#F97316" />
            <circle cx="62" cy="42" r="7" fill="#22C55E" />
            <path d="M72 22 L96 42 L84 46 L68 30 Z" fill="#FFFFFF" stroke={p.accent} strokeWidth="2.5" />
          </>
        )}
        {actionType === 'whisking' && (
          <>
            <path d="M24 44 C24 62 96 62 96 44 Z" fill={p.soft} stroke={p.accent} strokeWidth="2.5" />
            <circle cx="52" cy="42" r="6" fill="#F59E0B" />
            <circle cx="68" cy="42" r="6" fill="#F59E0B" />
            <path d="M60 12 L60 44 M52 24 C56 36 64 36 68 24" stroke={p.accent} strokeWidth="2.5" strokeLinecap="round" />
          </>
        )}
        {actionType === 'frying-pan' && (
          <>
            <path d="M18 44 H80 L74 58 H24 Z" fill={p.accent} />
            <rect x="80" y="46" width="26" height="6" rx="3" fill={p.accent} />
            <circle cx="44" cy="40" r="8" fill="#FFFFFF" stroke={p.accent} strokeWidth="2" />
            <circle cx="44" cy="40" r="3.5" fill="#F59E0B" />
            <path d="M36 22 Q39 16 36 12 M54 22 Q57 16 54 12" stroke={p.accent} strokeWidth="2" strokeLinecap="round" />
          </>
        )}
        {(actionType === 'kazan-boil' || actionType === 'simmering') && (
          <>
            <path d="M26 36 H94 C94 58 78 66 60 66 C42 66 26 58 26 36 Z" fill={p.accent} />
            <path d="M20 38 H28 M92 38 H100" stroke={p.accent} strokeWidth="4" strokeLinecap="round" />
            <circle cx="48" cy="26" r="4" fill={p.soft} />
            <circle cx="62" cy="22" r="5" fill={p.soft} />
            <circle cx="74" cy="27" r="3.5" fill={p.soft} />
          </>
        )}
        {actionType === 'folding-wrap' && (
          <>
            <rect x="24" y="28" width="72" height="32" rx="14" fill={p.soft} stroke={p.accent} strokeWidth="2.5" />
            <path d="M40 28 L76 60 M56 28 L88 54" stroke={p.accent} strokeWidth="2" strokeDasharray="4 3" />
          </>
        )}
        {actionType === 'packing-bento' && (
          <>
            <rect x="22" y="24" width="76" height="40" rx="10" fill="#FFFFFF" stroke={p.accent} strokeWidth="2.5" />
            <rect x="28" y="30" width="32" height="28" rx="5" fill={p.soft} />
            <rect x="64" y="30" width="28" height="12" rx="4" fill="#FDE68A" />
            <rect x="64" y="46" width="28" height="12" rx="4" fill="#BBF7D0" />
          </>
        )}
        {actionType === 'serving' && (
          <>
            <ellipse cx="60" cy="52" rx="38" ry="14" fill="#FFFFFF" stroke={p.accent} strokeWidth="2.5" />
            <ellipse cx="60" cy="48" rx="26" ry="8" fill={p.soft} />
            <path d="M48 24 Q51 18 48 14 M62 22 Q65 16 62 12 M74 24 Q77 18 74 14" stroke={p.accent} strokeWidth="2" strokeLinecap="round" />
          </>
        )}
      </svg>
      {label && <span className="text-xs font-semibold mt-1" style={{ color: p.accent }}>{label}</span>}
    </div>
  )
}

export function SmartCookingImage({ src, alt, actionType = 'frying-pan', fallbackLabel = '', className = '' }) {
  const [failed, setFailed] = useState(false)
  if (!src || failed) {
    return (
      <div className={`overflow-hidden ${className}`}>
        <CookingActionSVG actionType={actionType} label={fallbackLabel || alt} />
      </div>
    )
  }
  return (
    <div className={`relative overflow-hidden bg-gray-100 ${className}`}>
      <img src={src} alt={alt} loading="lazy" onError={() => setFailed(true)} className="w-full h-full object-cover" />
    </div>
  )
}

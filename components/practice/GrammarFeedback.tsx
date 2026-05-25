'use client'

import type { Correction } from '@/lib/parseCorrections'

type Props = {
  corrections: Correction[]
  onClose:     () => void
}

export function GrammarFeedback({ corrections, onClose }: Props) {
  if (corrections.length === 0) return null

  return (
    <div className="border-t border-gray-200 bg-amber-50 p-4 animate-slide-up flex-shrink-0">
      <div className="max-w-lg mx-auto">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <span>✏️</span>
            <span className="text-sm font-medium text-amber-800">
              {corrections.length} correction{corrections.length > 1 ? 's' : ''} found
            </span>
          </div>
          <button onClick={onClose} aria-label="Close"
            className="text-amber-500 hover:text-amber-700 text-xl leading-none">×</button>
        </div>

        <div className="space-y-3">
          {corrections.map((c, i) => (
            <div key={i} className="bg-white rounded-xl border border-amber-200 p-3">
              <div className="flex items-start gap-2 mb-1.5">
                <span className="text-red-400 text-xs mt-0.5 flex-shrink-0">✗</span>
                <p className="text-sm text-gray-500 line-through">{c.original}</p>
              </div>
              <div className="flex items-start gap-2 mb-2">
                <span className="text-green-500 text-xs mt-0.5 flex-shrink-0">✓</span>
                <p className="text-sm text-green-700 font-medium">{c.corrected}</p>
              </div>
              <div className="bg-amber-50 rounded-lg px-3 py-2">
                <p className="text-xs text-amber-700">
                  <span className="font-medium">Why: </span>{c.explanation}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

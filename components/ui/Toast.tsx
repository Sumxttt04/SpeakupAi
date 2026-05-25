'use client'

import { useEffect, useState } from 'react'

type ToastProps = {
  message: string
  type?:   'success' | 'error' | 'info'
  onClose: () => void
}

export function Toast({ message, type = 'info', onClose }: ToastProps) {
  useEffect(() => {
    const t = setTimeout(onClose, 3000)
    return () => clearTimeout(t)
  }, [onClose])

  const styles = {
    success: 'bg-green-50 border-green-200 text-green-800',
    error:   'bg-red-50   border-red-200   text-red-800',
    info:    'bg-brand-50 border-brand-200 text-brand-800',
  }
  const icons = { success: '✅', error: '❌', info: 'ℹ️' }

  return (
    <div className={`fixed top-4 right-4 z-50 flex items-center gap-2 px-4 py-3 rounded-xl border shadow-sm text-sm font-medium animate-slide-up ${styles[type]}`}>
      <span>{icons[type]}</span>
      {message}
      <button onClick={onClose} className="ml-2 opacity-60 hover:opacity-100">×</button>
    </div>
  )
}

// Simple hook for toast state
export function useToast() {
  const [toast, setToast] = useState<{ message: string; type: 'success'|'error'|'info' } | null>(null)
  const show = (message: string, type: 'success'|'error'|'info' = 'info') => setToast({ message, type })
  const hide = () => setToast(null)
  return { toast, show, hide }
}

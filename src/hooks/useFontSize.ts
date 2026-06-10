import { useEffect, useState } from 'react'

export type FontSize = 'normal' | 'large' | 'xlarge'

const SIZES: Record<FontSize, string> = {
  normal: '',        // sin override → respeta ajustes del sistema
  large:  '115%',   // ~18.4px sobre base 16px
  xlarge: '130%',   // ~20.8px sobre base 16px
}

const KEY = 'cuidaldia_fontsize'

export function useFontSize() {
  const [fontSize, setFontSizeState] = useState<FontSize>(() => {
    return (localStorage.getItem(KEY) as FontSize) ?? 'normal'
  })

  useEffect(() => {
    applyFontSize(fontSize)
  }, [fontSize])

  const setFontSize = (size: FontSize) => {
    localStorage.setItem(KEY, size)
    setFontSizeState(size)
    applyFontSize(size)
  }

  const increase = () => {
    const next: Record<FontSize, FontSize> = { normal: 'large', large: 'xlarge', xlarge: 'xlarge' }
    setFontSize(next[fontSize])
  }

  const decrease = () => {
    const prev: Record<FontSize, FontSize> = { normal: 'normal', large: 'normal', xlarge: 'large' }
    setFontSize(prev[fontSize])
  }

  return { fontSize, increase, decrease, isMin: fontSize === 'normal', isMax: fontSize === 'xlarge' }
}

function applyFontSize(size: FontSize) {
  const val = SIZES[size]
  if (val) {
    document.documentElement.style.fontSize = val
  } else {
    document.documentElement.style.removeProperty('font-size')
  }
}

// Aplica la preferencia guardada al cargar la app (antes de React)
export function initFontSize() {
  const saved = localStorage.getItem(KEY) as FontSize | null
  if (saved && SIZES[saved]) {
    document.documentElement.style.fontSize = SIZES[saved]
  }
}

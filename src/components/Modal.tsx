'use client'

import { useEffect, type ReactNode } from 'react'

interface ModalProps {
  children: ReactNode
  onFechar: () => void
  largura?: string // classe de largura máxima do Tailwind
}

// Janela por cima da página; fecha com Esc
export default function Modal({ children, onFechar, largura = 'max-w-md' }: ModalProps) {
  useEffect(() => {
    const aoPressionar = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onFechar()
    }
    window.addEventListener('keydown', aoPressionar)
    return () => window.removeEventListener('keydown', aoPressionar)
  }, [onFechar])

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" role="dialog" aria-modal="true">
      <div className={`card p-8 w-full ${largura} max-h-[90vh] overflow-y-auto`}>{children}</div>
    </div>
  )
}

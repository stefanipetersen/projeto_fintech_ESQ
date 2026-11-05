'use client'

import { useEffect, useRef, useState } from 'react'

export interface ItemMenu {
  rotulo: string
  icone: string
  onClick: () => void
  perigo?: boolean
}

// Botão "⋮" que abre uma lista de ações
export default function MenuAcoes({ itens }: { itens: ItemMenu[] }) {
  const [aberto, setAberto] = useState(false)
  const caixa = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!aberto) return
    const aoClicarFora = (e: MouseEvent) => {
      if (!caixa.current?.contains(e.target as Node)) setAberto(false)
    }
    document.addEventListener('mousedown', aoClicarFora)
    return () => document.removeEventListener('mousedown', aoClicarFora)
  }, [aberto])

  return (
    <div className="relative" ref={caixa}>
      <button
        onClick={() => setAberto((v) => !v)}
        aria-label="Mais ações"
        className="p-2 rounded-lg text-textSecondary hover:bg-soft"
      >
        <i className="ph ph-dots-three-vertical text-xl"></i>
      </button>
      {aberto && (
        <ul className="card absolute right-0 top-full mt-1 z-20 w-44 py-1 shadow-lg">
          {itens.map((item) => (
            <li key={item.rotulo}>
              <button
                onClick={() => {
                  setAberto(false)
                  item.onClick()
                }}
                className={`w-full flex items-center gap-2 px-4 py-2 text-sm text-left hover:bg-soft ${item.perigo ? 'text-error' : ''}`}
              >
                <i className={`ph ${item.icone} text-lg`}></i>
                {item.rotulo}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

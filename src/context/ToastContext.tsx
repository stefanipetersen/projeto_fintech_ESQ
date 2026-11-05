'use client'

import { createContext, useCallback, useContext, useState, type ReactNode } from 'react'

interface Aviso {
  id: number
  texto: string
  tipo: 'sucesso' | 'erro'
  acao?: { rotulo: string; onClick: () => void }
}

interface OpcoesAviso {
  tipo?: 'sucesso' | 'erro'
  acao?: { rotulo: string; onClick: () => void } // botão dentro do aviso, ex.: "Desfazer"
  duracao?: number // milissegundos
}

const ToastContext = createContext<{ avisar: (texto: string, opcoes?: OpcoesAviso) => void } | null>(null)
let proximoId = 1

// Avisos rápidos no canto da tela (substituem as faixas de sucesso no topo das páginas)
export function ToastProvider({ children }: { children: ReactNode }) {
  const [avisos, setAvisos] = useState<Aviso[]>([])

  const fechar = useCallback((id: number) => setAvisos((lista) => lista.filter((a) => a.id !== id)), [])

  const avisar = useCallback(
    (texto: string, opcoes: OpcoesAviso = {}) => {
      const tipo = opcoes.tipo ?? 'sucesso'
      const id = proximoId++
      setAvisos((lista) => [...lista, { id, texto, tipo, acao: opcoes.acao }])
      setTimeout(() => fechar(id), opcoes.duracao ?? (tipo === 'erro' ? 7000 : 4000))
    },
    [fechar],
  )

  return (
    <ToastContext.Provider value={{ avisar }}>
      {children}
      <div className="fixed bottom-4 right-4 z-[60] flex flex-col gap-2 w-[calc(100%-2rem)] max-w-sm" aria-live="polite">
        {avisos.map((a) => (
          <div
            key={a.id}
            role={a.tipo === 'erro' ? 'alert' : 'status'}
            className={`card flex items-center gap-3 px-4 py-3 shadow-lg ${a.tipo === 'erro' ? 'border-error/40' : 'border-primary/30'}`}
          >
            <i className={`ph ${a.tipo === 'erro' ? 'ph-warning-circle text-error' : 'ph-check-circle text-primary'} text-xl`}></i>
            <span className="flex-1 text-sm">{a.texto}</span>
            {a.acao && (
              <button
                onClick={() => {
                  a.acao?.onClick()
                  fechar(a.id)
                }}
                className="text-sm font-semibold text-primary hover:underline"
              >
                {a.acao.rotulo}
              </button>
            )}
            <button onClick={() => fechar(a.id)} aria-label="Fechar aviso" className="text-textSecondary">
              <i className="ph ph-x"></i>
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const contexto = useContext(ToastContext)
  if (!contexto) throw new Error('useToast precisa estar dentro do ToastProvider')
  return contexto
}

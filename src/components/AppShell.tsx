'use client'

import { useState, type ReactNode } from 'react'
import Sidebar from './Sidebar'

// Estrutura das páginas logadas: barra lateral + conteúdo
export default function AppShell({ children }: { children: ReactNode }) {
  const [menuAberto, setMenuAberto] = useState(false)

  return (
    <div className="flex w-full h-screen overflow-hidden relative">
      <Sidebar aberto={menuAberto} onFechar={() => setMenuAberto(false)} />

      <main className="flex-1 flex flex-col h-full overflow-hidden relative">
        <header className="lg:hidden h-20 border-b border-cardBorder flex items-center justify-between px-6 glass z-30">
          <span className="font-bold text-xl tracking-widest">ESQ<span className="text-primary">.</span></span>
          <button onClick={() => setMenuAberto(true)} className="text-textSecondary hover:text-white p-2">
            <i className="ph ph-list text-3xl"></i>
          </button>
        </header>

        <div className="flex-1 overflow-y-auto p-6 lg:p-10 relative">
          <div className="absolute top-0 right-0 w-full h-96 bg-gradient-to-b from-primary/5 to-transparent pointer-events-none"></div>
          <div className="relative z-10">{children}</div>
        </div>
      </main>
    </div>
  )
}

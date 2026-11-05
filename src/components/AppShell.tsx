'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { Fragment, useEffect, useRef, useState, type ReactNode } from 'react'
import { useAuth } from '../context/AuthContext'
import { usePreferencias } from '../context/PreferenciasContext'
import Sidebar from './Sidebar'

// Frase abaixo da saudação, de acordo com a página aberta
const SUBTITULOS: Record<string, string> = {
  '/': 'Aqui está o resumo das suas finanças.',
  '/transacoes': 'Acompanhe as suas receitas e despesas.',
  '/metas': 'Acompanhe o progresso das suas metas financeiras.',
  '/relatorios': 'Entenda para onde vai o seu dinheiro.',
  '/gastos': 'Veja e controle as suas despesas.',
  '/configuracoes': 'Gerencie suas preferências e configurações da sua conta.',
}

// Estrutura das páginas logadas: barra lateral + topo com a saudação + conteúdo
export default function AppShell({ children }: { children: ReactNode }) {
  const { usuario, logout } = useAuth()
  const { versao } = usePreferencias()
  const pathname = usePathname()
  const router = useRouter()
  const [menuAberto, setMenuAberto] = useState(false)
  const [perfilAberto, setPerfilAberto] = useState(false)
  const caixaPerfil = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!perfilAberto) return
    const aoClicarFora = (e: MouseEvent) => {
      if (!caixaPerfil.current?.contains(e.target as Node)) setPerfilAberto(false)
    }
    document.addEventListener('mousedown', aoClicarFora)
    return () => document.removeEventListener('mousedown', aoClicarFora)
  }, [perfilAberto])

  const nome = usuario?.nmUsuario ?? ''
  const iniciais = nome
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('')

  return (
    <div className="flex w-full h-screen overflow-hidden relative">
      <Sidebar aberto={menuAberto} onFechar={() => setMenuAberto(false)} />

      <main className="flex-1 flex flex-col h-full overflow-hidden">
        <header className="h-24 shrink-0 flex items-center justify-between gap-4 px-6 lg:px-8">
          <div className="flex items-center gap-4 min-w-0">
            <button onClick={() => setMenuAberto(true)} className="lg:hidden text-textSecondary" aria-label="Abrir menu">
              <i className="ph ph-list text-3xl"></i>
            </button>
            <div className="min-w-0">
              <h1 className="text-2xl font-bold truncate">Olá, {nome.split(' ')[0]}</h1>
              <p className="text-sm text-textSecondary truncate">{SUBTITULOS[pathname] ?? 'Gerencie as suas finanças.'}</p>
            </div>
          </div>

          <div className="relative" ref={caixaPerfil}>
            <button
              onClick={() => setPerfilAberto((v) => !v)}
              className="flex items-center gap-3 rounded-full hover:bg-soft pr-3 transition-colors"
              aria-label="Menu do usuário"
            >
              <span className="w-10 h-10 rounded-full bg-soft text-primary font-semibold flex items-center justify-center">
                {iniciais}
              </span>
              <span className="hidden sm:block text-sm font-medium">{nome}</span>
              <i className="ph ph-caret-down text-textSecondary"></i>
            </button>
            {perfilAberto && (
              <ul className="card absolute right-0 top-full mt-2 z-30 w-52 py-1 shadow-lg">
                <li>
                  <Link
                    href="/configuracoes"
                    onClick={() => setPerfilAberto(false)}
                    className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-soft"
                  >
                    <i className="ph ph-gear text-lg"></i> Configurações
                  </Link>
                </li>
                <li>
                  <button
                    onClick={() => {
                      logout()
                      router.push('/login')
                    }}
                    className="w-full flex items-center gap-2 px-4 py-2 text-sm text-left text-error hover:bg-soft"
                  >
                    <i className="ph ph-sign-out text-lg"></i> Sair
                  </button>
                </li>
              </ul>
            )}
          </div>
        </header>

        <div className="flex-1 overflow-y-auto px-6 lg:px-8 pb-8">
          {/* a key refaz as telas quando o usuário muda moeda ou formato de data */}
          <Fragment key={versao}>{children}</Fragment>
        </div>
      </main>
    </div>
  )
}

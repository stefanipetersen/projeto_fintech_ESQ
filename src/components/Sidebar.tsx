'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useAuth } from '../context/AuthContext'
import Logo from './Logo'

const links = [
  { href: '/', rotulo: 'Início', icone: 'ph-house' },
  { href: '/transacoes', rotulo: 'Transações', icone: 'ph-arrows-left-right' },
  { href: '/metas', rotulo: 'Metas', icone: 'ph-target' },
  { href: '/relatorios', rotulo: 'Relatórios', icone: 'ph-chart-bar' },
  { href: '/gastos', rotulo: 'Gastos', icone: 'ph-receipt' },
  { href: '/contas', rotulo: 'Contas', icone: 'ph-wallet' },
  { href: '/investimentos', rotulo: 'Investimentos', icone: 'ph-chart-line-up' },
  { href: '/configuracoes', rotulo: 'Configurações', icone: 'ph-gear' },
]

interface SidebarProps {
  aberto: boolean
  onFechar: () => void
}

export default function Sidebar({ aberto, onFechar }: SidebarProps) {
  const { logout } = useAuth()
  const pathname = usePathname()
  const router = useRouter()

  function sair() {
    logout()
    router.push('/login')
  }

  return (
    <aside
      className={`absolute lg:relative z-40 w-60 h-full bg-card border-r border-cardBorder transition-transform duration-300 transform ${
        aberto ? 'translate-x-0' : '-translate-x-full'
      } lg:translate-x-0 flex flex-col`}
    >
      <div className="h-20 flex items-center justify-between px-6">
        <Logo tamanho="text-2xl" />
        <button onClick={onFechar} className="lg:hidden text-textSecondary" aria-label="Fechar menu">
          <i className="ph ph-x text-2xl"></i>
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto py-2 no-scrollbar" aria-label="Menu principal">
        <ul className="space-y-1 px-4">
          {links.map((link) => {
            const ativo = link.href === '/' ? pathname === '/' : pathname.startsWith(link.href)
            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={onFechar}
                  aria-current={ativo ? 'page' : undefined}
                  className={`flex items-center gap-3 px-4 py-2.5 rounded-xl transition-colors ${
                    ativo ? 'bg-soft text-primary font-semibold' : 'text-textSecondary hover:text-textPrimary hover:bg-soft/60'
                  }`}
                >
                  <i className={`ph ${link.icone} text-xl`}></i>
                  <span>{link.rotulo}</span>
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      <div className="p-4">
        <button onClick={sair} className="btn-outline w-full justify-start gap-3 px-4">
          <i className="ph ph-sign-out text-xl text-error"></i>
          <span>Sair</span>
        </button>
      </div>
    </aside>
  )
}

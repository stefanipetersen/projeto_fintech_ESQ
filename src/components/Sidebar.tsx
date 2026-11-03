'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useAuth } from '../context/AuthContext'

const links = [
  { href: '/', rotulo: 'Início', icone: 'ph-squares-four' },
  { href: '/usuarios', rotulo: 'Usuários', icone: 'ph-users' },
  { href: '/contas', rotulo: 'Contas', icone: 'ph-wallet' },
  { href: '/investimentos', rotulo: 'Investimentos', icone: 'ph-chart-line-up' },
]

interface SidebarProps {
  aberto: boolean
  onFechar: () => void
}

export default function Sidebar({ aberto, onFechar }: SidebarProps) {
  const { usuario, logout } = useAuth()
  const pathname = usePathname()
  const router = useRouter()

  function sair() {
    logout()
    router.push('/login')
  }

  return (
    <aside
      className={`absolute lg:relative z-40 w-64 h-full glass border-r border-cardBorder transition-transform duration-300 transform ${
        aberto ? 'translate-x-0' : '-translate-x-full'
      } lg:translate-x-0 flex flex-col backdrop-blur-2xl`}
    >
      <div className="h-24 flex items-center px-10 border-b border-cardBorder">
        <h1 className="text-4xl font-bold tracking-widest uppercase">ESQ<span className="text-primary">.</span></h1>
        <button onClick={onFechar} className="lg:hidden ml-auto text-textSecondary hover:text-white">
          <i className="ph ph-x text-2xl"></i>
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto py-8 no-scrollbar">
        <ul className="space-y-3 px-6">
          {links.map((link) => {
            const ativo = link.href === '/' ? pathname === '/' : pathname.startsWith(link.href)
            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={onFechar}
                  className={`flex items-center gap-4 px-4 py-3.5 rounded-xl transition-all ${
                    ativo
                      ? 'bg-primary/10 text-primary border border-primary/20 shadow-[0_0_15px_rgba(0,240,255,0.1)] font-semibold'
                      : 'text-textSecondary hover:text-white hover:bg-white/5 font-medium'
                  }`}
                >
                  <i className={`ph ${link.icone} text-2xl`}></i>
                  <span className="tracking-wide">{link.rotulo}</span>
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      {usuario && (
        <div className="p-6 border-t border-cardBorder">
          <div className="flex items-center gap-4 p-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`https://ui-avatars.com/api/?name=${encodeURIComponent(usuario.nmUsuario)}&background=00F0FF&color=000&bold=true`}
              alt="Perfil"
              className="w-10 h-10 rounded-full border border-primary/50 shadow-[0_0_10px_rgba(0,240,255,0.3)]"
            />
            <div className="min-w-0">
              <h4 className="text-sm font-bold text-white truncate">{usuario.nmUsuario}</h4>
              <p className="text-xs text-textSecondary truncate">{usuario.dsEmail}</p>
            </div>
          </div>
          <button
            onClick={sair}
            className="mt-3 w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-textSecondary hover:text-error hover:bg-error/10 transition-all"
          >
            <i className="ph ph-sign-out text-xl"></i>
            <span>Sair</span>
          </button>
        </div>
      )}
    </aside>
  )
}

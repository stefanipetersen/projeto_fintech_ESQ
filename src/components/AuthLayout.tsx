import Link from 'next/link'
import type { ReactNode } from 'react'
import Logo from './Logo'

interface AuthLayoutProps {
  aba: 'entrar' | 'cadastrar'
  titulo: string
  subtitulo: string
  children: ReactNode
}

// Moldura das telas de login e cadastro: apresentação à esquerda e formulário à direita
export default function AuthLayout({ aba, titulo, subtitulo, children }: AuthLayoutProps) {
  const abas = [
    { id: 'entrar', rotulo: 'Entrar', href: '/login' },
    { id: 'cadastrar', rotulo: 'Criar conta', href: '/cadastro' },
  ]

  return (
    <div className="tema-claro-fixo min-h-screen bg-[#F3F1EC] p-0 sm:p-6 flex items-center justify-center">
      <div className="w-full max-w-6xl min-h-[640px] bg-white sm:rounded-3xl overflow-hidden shadow-sm grid lg:grid-cols-2">
        <section className="hidden lg:flex flex-col justify-between bg-[#F9F6F3] p-12">
          <Logo />
          <div>
            <h1 className="text-5xl font-bold leading-tight tracking-tight">
              Organize.
              <br />
              Planeje.
              <br />
              <span className="text-primaryDark">Conquiste.</span>
            </h1>
            <p className="mt-6 text-textSecondary max-w-xs">
              O controle inteligente das suas finanças, para você ter mais tempo para o que realmente importa.
            </p>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/hero-login.png" alt="Cartão, moedas e uma planta crescendo" className="w-full max-w-md mx-auto" />
        </section>

        <section className="flex flex-col justify-center p-8 sm:p-12 lg:px-16">
          <div className="lg:hidden mb-8">
            <Logo />
          </div>

          <nav className="grid grid-cols-2 border-b border-cardBorder mb-8" aria-label="Entrar ou criar conta">
            {abas.map((a) => (
              <Link
                key={a.id}
                href={a.href}
                className={`pb-4 -mb-px text-center font-medium border-b-2 transition-colors ${
                  a.id === aba ? 'border-primaryDark text-primaryDark' : 'border-transparent text-textSecondary hover:text-textPrimary'
                }`}
              >
                {a.rotulo}
              </Link>
            ))}
          </nav>

          <h2 className="text-2xl font-bold">{titulo}</h2>
          <p className="text-textSecondary mt-1 mb-6">{subtitulo}</p>

          {children}
        </section>
      </div>
    </div>
  )
}

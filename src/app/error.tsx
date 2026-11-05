'use client'

import Logo from '../components/Logo'

// Página de erro personalizada para falhas inesperadas durante a renderização
export default function ErroInesperado({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center">
      <Logo />
      <h1 className="text-7xl font-bold text-error mt-8">Ops!</h1>
      <h2 className="text-3xl font-bold mt-4">Algo deu errado</h2>
      <p className="text-textSecondary mt-3 mb-8 max-w-md">
        Ocorreu um erro inesperado. Tente novamente em instantes.
      </p>
      <button onClick={reset} className="btn-primary px-6 py-3">
        Tentar novamente
      </button>
    </div>
  )
}

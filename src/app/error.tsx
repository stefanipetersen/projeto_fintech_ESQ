'use client'

// Página de erro personalizada para falhas inesperadas durante a renderização
export default function ErroInesperado({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center">
      <h1 className="text-7xl font-bold text-error drop-shadow-[0_0_20px_rgba(255,0,60,0.6)]">Ops!</h1>
      <h2 className="text-3xl font-bold mt-4">Algo deu errado</h2>
      <p className="text-textSecondary mt-3 mb-8 max-w-md">
        Ocorreu um erro inesperado. Tente novamente em instantes.
      </p>
      <button
        onClick={reset}
        className="bg-primary text-background font-bold py-3 px-6 rounded-xl shadow-[0_0_20px_rgba(0,240,255,0.4)] hover:bg-white transition-all"
      >
        Tentar novamente
      </button>
    </div>
  )
}

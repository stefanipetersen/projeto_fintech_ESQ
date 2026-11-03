import Link from 'next/link'

// Página de erro personalizada (404) para qualquer rota que não existe
export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center">
      <h1 className="text-9xl font-bold text-primary drop-shadow-[0_0_20px_rgba(0,240,255,0.6)]">404</h1>
      <h2 className="text-3xl font-bold mt-4">Página não encontrada</h2>
      <p className="text-textSecondary mt-3 mb-8 max-w-md">
        O endereço que você tentou acessar não existe ou foi movido.
      </p>
      <Link
        href="/"
        className="flex items-center gap-2 bg-primary text-background font-bold py-3 px-6 rounded-xl shadow-[0_0_20px_rgba(0,240,255,0.4)] hover:bg-white transition-all"
      >
        <i className="ph ph-house text-xl"></i>
        <span>Voltar para o início</span>
      </Link>
    </div>
  )
}

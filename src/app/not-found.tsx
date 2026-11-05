import Link from 'next/link'
import Logo from '../components/Logo'

// Página de erro personalizada (404) para qualquer rota que não existe
export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center">
      <Logo />
      <h1 className="text-9xl font-bold text-primary mt-8">404</h1>
      <h2 className="text-3xl font-bold mt-4">Página não encontrada</h2>
      <p className="text-textSecondary mt-3 mb-8 max-w-md">
        O endereço que você tentou acessar não existe ou foi movido.
      </p>
      <Link href="/" className="btn-primary px-6 py-3">
        <i className="ph ph-house text-xl"></i>
        <span>Voltar para o início</span>
      </Link>
    </div>
  )
}

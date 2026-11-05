import type { ReactNode } from 'react'

interface PageHeaderProps {
  titulo: string
  subtitulo?: string
  children?: ReactNode // botões de ação à direita
}

export default function PageHeader({ titulo, subtitulo, children }: PageHeaderProps) {
  return (
    <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">{titulo}</h2>
        {subtitulo && <p className="text-textSecondary mt-1">{subtitulo}</p>}
      </div>
      {children && <div className="flex items-center gap-3">{children}</div>}
    </header>
  )
}

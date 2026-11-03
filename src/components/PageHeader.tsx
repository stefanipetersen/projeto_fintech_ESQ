import type { ReactNode } from 'react'

interface PageHeaderProps {
  titulo: string
  subtitulo?: string
  children?: ReactNode // botões de ação à direita
}

export default function PageHeader({ titulo, subtitulo, children }: PageHeaderProps) {
  return (
    <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
      <div>
        <h2 className="text-4xl lg:text-5xl font-bold text-white mb-2 tracking-tight">{titulo}</h2>
        {subtitulo && <p className="text-textSecondary text-lg font-light tracking-wide">{subtitulo}</p>}
      </div>
      <div className="flex items-center gap-4">{children}</div>
    </header>
  )
}

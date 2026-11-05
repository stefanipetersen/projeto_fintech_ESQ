import type { ReactNode } from 'react'

const cores = {
  primary: 'bg-soft text-primary',
  info: 'bg-info/10 text-info',
  warning: 'bg-warning/15 text-warning',
  secondary: 'bg-secondary/10 text-secondary',
  error: 'bg-error/10 text-error',
}

interface StatCardProps {
  rotulo: string
  valor: ReactNode
  subtexto?: ReactNode
  icone: string // classe do Phosphor, ex.: "ph-wallet"
  cor?: keyof typeof cores
  corValor?: string // classe de cor do valor (ex.: text-primary)
}

export default function StatCard({ rotulo, valor, subtexto, icone, cor = 'primary', corValor = '' }: StatCardProps) {
  return (
    <div className="card p-5 flex items-center gap-4">
      <div className={`w-14 h-14 shrink-0 rounded-xl flex items-center justify-center ${cores[cor]}`}>
        <i className={`ph ${icone} text-2xl`}></i>
      </div>
      <div className="min-w-0">
        <p className="text-sm text-textSecondary">{rotulo}</p>
        <p className={`text-2xl font-bold tracking-tight truncate ${corValor}`}>{valor}</p>
        {subtexto && <p className="text-xs text-textSecondary mt-0.5">{subtexto}</p>}
      </div>
    </div>
  )
}

interface ProgressBarProps {
  percentual: number // 0 a 100 (acima de 100 enche a barra)
  cor?: string // classe de fundo do Tailwind
}

export default function ProgressBar({ percentual, cor = 'bg-success' }: ProgressBarProps) {
  const largura = Math.max(0, Math.min(100, percentual))
  return (
    <div className="h-2 w-full rounded-full bg-cardBorder overflow-hidden" role="progressbar" aria-valuenow={Math.round(percentual)} aria-valuemin={0} aria-valuemax={100}>
      <div className={`h-full rounded-full ${cor} transition-all`} style={{ width: `${largura}%` }} />
    </div>
  )
}

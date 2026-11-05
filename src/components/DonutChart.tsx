import type { ReactNode } from 'react'

export interface Fatia {
  rotulo: string
  valor: number
  cor: string // cor CSS (ex.: #1f8c3a)
}

interface DonutChartProps {
  fatias: Fatia[]
  tamanho?: number
  espessura?: number
  children?: ReactNode // conteúdo no centro do gráfico
}

// Gráfico de rosca feito em SVG: cada fatia é um arco do mesmo círculo
export default function DonutChart({ fatias, tamanho = 160, espessura = 24, children }: DonutChartProps) {
  const total = fatias.reduce((soma, f) => soma + f.valor, 0)
  const raio = (tamanho - espessura) / 2
  const circunferencia = 2 * Math.PI * raio
  let acumulado = 0

  return (
    <div className="relative shrink-0" style={{ width: tamanho, height: tamanho }}>
      <svg width={tamanho} height={tamanho} viewBox={`0 0 ${tamanho} ${tamanho}`} className="-rotate-90">
        <circle cx={tamanho / 2} cy={tamanho / 2} r={raio} fill="none" stroke="rgb(var(--c-border))" strokeWidth={espessura} />
        {total > 0 &&
          fatias.map((fatia) => {
            const tamanhoArco = (fatia.valor / total) * circunferencia
            const deslocamento = -acumulado
            acumulado += tamanhoArco
            return (
              <circle
                key={fatia.rotulo}
                cx={tamanho / 2}
                cy={tamanho / 2}
                r={raio}
                fill="none"
                stroke={fatia.cor}
                strokeWidth={espessura}
                strokeDasharray={`${tamanhoArco} ${circunferencia - tamanhoArco}`}
                strokeDashoffset={deslocamento}
              />
            )
          })}
      </svg>
      {children && <div className="absolute inset-0 flex flex-col items-center justify-center text-center">{children}</div>}
    </div>
  )
}

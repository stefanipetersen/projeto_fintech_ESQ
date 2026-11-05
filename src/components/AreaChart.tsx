'use client'

import { useId } from 'react'
import { moedaCurta } from '../utils/format'

export interface Serie {
  nome: string
  cor: string // cor CSS
  valores: number[] // um valor por ponto do eixo X
}

interface AreaChartProps {
  series: Serie[]
  rotulosX: string[]
}

const L = 640
const A = 220
const MARGEM = { esquerda: 64, direita: 12, topo: 12, base: 28 }

// Gráfico de linhas com área suave por baixo (usado no fluxo de caixa)
export default function AreaChart({ series, rotulosX }: AreaChartProps) {
  const id = useId()
  const maximo = Math.max(...series.flatMap((s) => s.valores), 1)
  const pontos = rotulosX.length
  const larguraUtil = L - MARGEM.esquerda - MARGEM.direita
  const alturaUtil = A - MARGEM.topo - MARGEM.base
  const x = (i: number) => MARGEM.esquerda + (pontos > 1 ? (i / (pontos - 1)) * larguraUtil : 0)
  const y = (v: number) => MARGEM.topo + alturaUtil - (v / maximo) * alturaUtil
  const marcasY = [0, 0.25, 0.5, 0.75, 1].map((f) => maximo * f)
  const passoX = Math.max(1, Math.ceil(pontos / 6))

  return (
    <div>
      <div className="flex gap-4 text-xs text-textSecondary mb-2">
        {series.map((s) => (
          <span key={s.nome} className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full" style={{ background: s.cor }} />
            {s.nome}
          </span>
        ))}
      </div>
      <svg viewBox={`0 0 ${L} ${A}`} className="w-full h-auto" role="img" aria-label="Fluxo de caixa do mês">
        <defs>
          {series.map((s, i) => (
            <linearGradient key={s.nome} id={`${id}-${i}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={s.cor} stopOpacity="0.22" />
              <stop offset="100%" stopColor={s.cor} stopOpacity="0" />
            </linearGradient>
          ))}
        </defs>

        {marcasY.map((m) => (
          <g key={m}>
            <line x1={MARGEM.esquerda} x2={L - MARGEM.direita} y1={y(m)} y2={y(m)} stroke="rgb(var(--c-border))" strokeDasharray="3 4" />
            <text x={MARGEM.esquerda - 8} y={y(m) + 4} textAnchor="end" fontSize="11" fill="rgb(var(--c-muted))">
              {moedaCurta(m)}
            </text>
          </g>
        ))}

        {rotulosX.map((rotulo, i) =>
          i % passoX === 0 ? (
            <text key={rotulo} x={x(i)} y={A - 8} textAnchor="middle" fontSize="11" fill="rgb(var(--c-muted))">
              {rotulo}
            </text>
          ) : null,
        )}

        {series.map((s, idx) => {
          const linha = s.valores.map((v, i) => `${i === 0 ? 'M' : 'L'}${x(i)},${y(v)}`).join(' ')
          const area = `${linha} L${x(s.valores.length - 1)},${y(0)} L${x(0)},${y(0)} Z`
          return (
            <g key={s.nome}>
              <path d={area} fill={`url(#${id}-${idx})`} />
              <path d={linha} fill="none" stroke={s.cor} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
            </g>
          )
        })}
      </svg>
    </div>
  )
}

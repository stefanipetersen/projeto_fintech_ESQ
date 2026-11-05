import { moeda, moedaCurta } from '../utils/format'

export interface Barra {
  rotulo: string
  valor: number
}

interface BarChartProps {
  dados: Barra[]
  destaque?: number // índice da barra em destaque (a última, por padrão)
  altura?: number
}

// Gráfico de colunas simples com eixo de valores à direita
export default function BarChart({ dados, destaque = dados.length - 1, altura = 150 }: BarChartProps) {
  const maximo = Math.max(...dados.map((d) => d.valor), 1)
  const marcas = [1, 0.75, 0.5, 0.25, 0].map((fracao) => maximo * fracao)

  return (
    <div className="flex gap-3 w-full">
      <div className="flex-1">
        <div className="flex items-end gap-3 border-b border-cardBorder" style={{ height: altura }}>
          {dados.map((barra, i) => (
            <div key={barra.rotulo} className="flex-1 h-full flex flex-col justify-end items-center relative group">
              <span
                className={`absolute text-[11px] font-medium px-2 py-0.5 rounded-md bg-soft text-primary whitespace-nowrap ${
                  i === destaque ? '' : 'hidden group-hover:block'
                }`}
                style={{ bottom: `calc(${(barra.valor / maximo) * 100}% + 4px)` }}
              >
                {moeda(barra.valor)}
              </span>
              <div
                className={`w-full max-w-[34px] rounded-t-md ${i === destaque ? 'bg-primary' : 'bg-primary/25'}`}
                style={{ height: `${(barra.valor / maximo) * 100}%`, minHeight: barra.valor > 0 ? 4 : 0 }}
              />
            </div>
          ))}
        </div>
        <div className="flex gap-3 mt-2">
          {dados.map((barra, i) => (
            <span key={barra.rotulo} className={`flex-1 text-center text-xs ${i === destaque ? 'font-semibold text-textPrimary' : 'text-textSecondary'}`}>
              {barra.rotulo}
            </span>
          ))}
        </div>
      </div>
      <div className="flex flex-col justify-between text-[11px] text-textSecondary text-right" style={{ height: altura }}>
        {marcas.map((m) => (
          <span key={m}>{moedaCurta(m)}</span>
        ))}
      </div>
    </div>
  )
}

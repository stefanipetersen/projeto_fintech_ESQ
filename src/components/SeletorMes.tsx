import { nomeMes } from '../utils/format'

interface SeletorMesProps {
  mes: number
  ano: number
  onChange: (mes: number, ano: number) => void
}

// Navegação entre meses (anterior / próximo)
export default function SeletorMes({ mes, ano, onChange }: SeletorMesProps) {
  function mover(delta: number) {
    const total = ano * 12 + (mes - 1) + delta
    onChange((total % 12) + 1, Math.floor(total / 12))
  }

  const nome = nomeMes(mes)
  return (
    <div className="card inline-flex items-center gap-1 p-1">
      <button onClick={() => mover(-1)} aria-label="Mês anterior" className="p-2 rounded-lg hover:bg-soft text-textSecondary">
        <i className="ph ph-caret-left"></i>
      </button>
      <span className="min-w-36 text-center text-sm font-medium">
        {nome.charAt(0).toUpperCase() + nome.slice(1)} de {ano}
      </span>
      <button onClick={() => mover(1)} aria-label="Próximo mês" className="p-2 rounded-lg hover:bg-soft text-textSecondary">
        <i className="ph ph-caret-right"></i>
      </button>
    </div>
  )
}

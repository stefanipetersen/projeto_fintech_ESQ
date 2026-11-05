import type { Campo, Opcao } from '../types'

export const inputClass = 'input'

function normalizar(opcoes: Array<string | Opcao>): Opcao[] {
  return opcoes.map((op) => (typeof op === 'string' ? { valor: op, rotulo: op } : op))
}

interface FormFieldProps {
  campo: Campo
  valor: string
  valores: Record<string, unknown> // tudo o que já foi preenchido (as opções de um campo podem depender disso)
  onChange: (nome: string, valor: string) => void
}

export default function FormField({ campo, valor, valores, onChange }: FormFieldProps) {
  const { nome, rotulo, tipo = 'text', opcoes = [], opcional, dica, passo, min } = campo
  const lista = normalizar(typeof opcoes === 'function' ? opcoes(valores) : opcoes)

  return (
    <label className="block">
      <span className="block text-sm font-medium text-textSecondary mb-2">{rotulo}</span>
      {tipo === 'select' ? (
        <select className={inputClass} value={valor} required={!opcional} onChange={(e) => onChange(nome, e.target.value)}>
          <option value="">Selecione...</option>
          {lista.map((op) => (
            <option key={op.valor} value={op.valor}>
              {op.rotulo}
            </option>
          ))}
        </select>
      ) : tipo === 'color' ? (
        <input
          className="h-11 w-20 rounded-xl border border-cardBorder bg-card p-1 cursor-pointer"
          type="color"
          value={valor || '#2FB344'}
          onChange={(e) => onChange(nome, e.target.value)}
        />
      ) : (
        <input
          className={inputClass}
          type={tipo}
          step={tipo === 'number' ? passo ?? '0.01' : undefined}
          min={min}
          value={valor}
          required={!opcional}
          onChange={(e) => onChange(nome, e.target.value)}
        />
      )}
      {dica && <span className="block text-xs text-textSecondary mt-1.5">{dica(valores)}</span>}
    </label>
  )
}

import type { Campo } from '../types'

export const inputClass =
  'w-full bg-background/50 border border-cardBorder rounded-xl px-4 py-3 text-white outline-none focus:border-primary transition-colors'

interface FormFieldProps {
  campo: Campo
  valor: string
  onChange: (nome: string, valor: string) => void
}

export default function FormField({ campo, valor, onChange }: FormFieldProps) {
  const { nome, rotulo, tipo = 'text', opcoes = [] } = campo

  return (
    <label className="block">
      <span className="block text-sm text-textSecondary mb-2">{rotulo}</span>
      {tipo === 'select' ? (
        <select className={inputClass} value={valor} required onChange={(e) => onChange(nome, e.target.value)}>
          <option value="">Selecione...</option>
          {opcoes.map((op) => (
            <option key={op} value={op} className="bg-background">
              {op}
            </option>
          ))}
        </select>
      ) : (
        <input
          className={inputClass}
          type={tipo}
          step={tipo === 'number' ? '0.01' : undefined}
          value={valor}
          required
          onChange={(e) => onChange(nome, e.target.value)}
        />
      )}
    </label>
  )
}

interface ToggleProps {
  ligado: boolean
  onChange: (ligado: boolean) => void
  rotulo: string // lido por leitores de tela
}

export default function Toggle({ ligado, onChange, rotulo }: ToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={ligado}
      aria-label={rotulo}
      onClick={() => onChange(!ligado)}
      className={`relative w-11 h-6 rounded-full transition-colors ${ligado ? 'bg-primary' : 'bg-cardBorder'}`}
    >
      <span
        className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${ligado ? 'translate-x-5' : ''}`}
      />
    </button>
  )
}

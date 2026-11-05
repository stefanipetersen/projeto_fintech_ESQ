interface TabsProps {
  abas: Array<{ id: string; rotulo: string }>
  ativa: string
  onChange: (id: string) => void
}

export default function Tabs({ abas, ativa, onChange }: TabsProps) {
  return (
    <div className="flex gap-6 border-b border-cardBorder mb-6" role="tablist">
      {abas.map((aba) => (
        <button
          key={aba.id}
          role="tab"
          aria-selected={aba.id === ativa}
          onClick={() => onChange(aba.id)}
          className={`pb-3 -mb-px border-b-2 font-medium transition-colors ${
            aba.id === ativa ? 'border-primary text-primary' : 'border-transparent text-textSecondary hover:text-textPrimary'
          }`}
        >
          {aba.rotulo}
        </button>
      ))}
    </div>
  )
}

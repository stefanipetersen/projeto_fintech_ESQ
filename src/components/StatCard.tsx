const cores = {
  primary: 'text-primary bg-primary/10 border-primary/20',
  success: 'text-success bg-success/10 border-success/20',
  secondary: 'text-secondary bg-secondary/10 border-secondary/20',
  warning: 'text-warning bg-warning/10 border-warning/20',
}

interface StatCardProps {
  rotulo: string
  valor: string | number
  icone: string // classe do Phosphor, ex.: "ph-wallet"
  cor?: keyof typeof cores
}

export default function StatCard({ rotulo, valor, icone, cor = 'primary' }: StatCardProps) {
  return (
    <div className="glass tech-card p-8 rounded-2xl">
      <div className="flex justify-between items-start mb-6">
        <div className="text-textSecondary text-sm font-medium tracking-widest uppercase">{rotulo}</div>
        <div className={`w-12 h-12 rounded-xl border flex items-center justify-center ${cores[cor]}`}>
          <i className={`ph ${icone} text-2xl`}></i>
        </div>
      </div>
      <h3 className="text-3xl font-bold text-white tracking-tight">{valor}</h3>
    </div>
  )
}

import type { ReactNode } from 'react'

const estilos = {
  sucesso: 'bg-success/10 border-success/30 text-success',
  erro: 'bg-error/10 border-error/30 text-error',
}

interface AlertProps {
  tipo?: 'sucesso' | 'erro'
  children: ReactNode
  onFechar?: () => void
}

export default function Alert({ tipo = 'erro', children, onFechar }: AlertProps) {
  return (
    <div className={`flex items-center gap-3 px-4 py-3 rounded-xl border mb-6 ${estilos[tipo]}`} role="alert">
      <i className={`ph ${tipo === 'sucesso' ? 'ph-check-circle' : 'ph-warning-circle'} text-xl`}></i>
      <span className="flex-1">{children}</span>
      {onFechar && (
        <button onClick={onFechar} aria-label="Fechar">
          <i className="ph ph-x"></i>
        </button>
      )}
    </div>
  )
}

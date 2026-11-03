interface ConfirmDialogProps {
  texto: string
  onConfirmar: () => void
  onCancelar: () => void
}

export default function ConfirmDialog({ texto, onConfirmar, onCancelar }: ConfirmDialogProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70">
      <div className="glass rounded-2xl p-8 w-full max-w-sm space-y-6">
        <h3 className="text-xl font-bold">Confirmar exclusão</h3>
        <p className="text-textSecondary">{texto}</p>
        <div className="flex justify-end gap-3">
          <button
            onClick={onCancelar}
            className="px-5 py-3 rounded-xl text-textSecondary hover:text-white hover:bg-white/5 transition-all"
          >
            Cancelar
          </button>
          <button
            onClick={onConfirmar}
            className="px-6 py-3 rounded-xl bg-error text-white font-bold hover:opacity-80 transition-all"
          >
            Excluir
          </button>
        </div>
      </div>
    </div>
  )
}

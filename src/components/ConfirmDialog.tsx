import Modal from './Modal'

interface ConfirmDialogProps {
  texto: string
  onConfirmar: () => void
  onCancelar: () => void
  titulo?: string
  rotuloConfirmar?: string
  opcao?: { rotulo: string; marcada: boolean; onChange: (marcada: boolean) => void } // caixa extra, ex.: "excluir também os próximos meses"
}

export default function ConfirmDialog({
  texto,
  onConfirmar,
  onCancelar,
  titulo = 'Confirmar exclusão',
  rotuloConfirmar = 'Excluir',
  opcao,
}: ConfirmDialogProps) {
  return (
    <Modal onFechar={onCancelar} largura="max-w-sm">
      <div className="space-y-6">
        <h3 className="text-xl font-bold">{titulo}</h3>
        <p className="text-textSecondary">{texto}</p>
        {opcao && (
          <label className="flex items-start gap-3 text-sm">
            <input
              type="checkbox"
              checked={opcao.marcada}
              onChange={(e) => opcao.onChange(e.target.checked)}
              className="mt-0.5 w-4 h-4 accent-primary"
            />
            <span>{opcao.rotulo}</span>
          </label>
        )}
        <div className="flex justify-end gap-3">
          <button onClick={onCancelar} className="btn-outline">
            Cancelar
          </button>
          <button onClick={onConfirmar} className="btn-danger">
            {rotuloConfirmar}
          </button>
        </div>
      </div>
    </Modal>
  )
}

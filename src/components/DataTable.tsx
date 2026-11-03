import type { Coluna } from '../types'
import { lerCampo } from '../utils/registro'

interface DataTableProps<T extends object> {
  colunas: Coluna<T>[]
  linhas: T[]
  chaveId: keyof T & string
  onEditar: (item: T) => void
  onExcluir: (item: T) => void
}

export default function DataTable<T extends object>({ colunas, linhas, chaveId, onEditar, onExcluir }: DataTableProps<T>) {
  if (linhas.length === 0) {
    return <p className="glass rounded-2xl p-8 text-center text-textSecondary">Nenhum registro encontrado.</p>
  }

  return (
    <div className="glass rounded-2xl overflow-x-auto">
      <table className="w-full text-left">
        <thead>
          <tr className="border-b border-cardBorder text-textSecondary text-sm uppercase tracking-widest">
            {colunas.map((c) => (
              <th key={c.chave} className="px-6 py-4 font-medium">{c.rotulo}</th>
            ))}
            <th className="px-6 py-4 text-right font-medium">Ações</th>
          </tr>
        </thead>
        <tbody>
          {linhas.map((linha) => (
            <tr
              key={String(lerCampo(linha, chaveId))}
              className="border-b border-cardBorder last:border-0 hover:bg-white/5 transition-colors"
            >
              {colunas.map((c) => {
                const valor = lerCampo(linha, c.chave)
                return (
                  <td key={c.chave} className="px-6 py-4">
                    {c.formatar ? c.formatar(valor) : String(valor ?? '')}
                  </td>
                )
              })}
              <td className="px-6 py-4 text-right whitespace-nowrap">
                <button
                  onClick={() => onEditar(linha)}
                  title="Editar"
                  className="p-2 rounded-lg text-textSecondary hover:text-primary hover:bg-primary/10 transition-all"
                >
                  <i className="ph ph-pencil-simple text-xl"></i>
                </button>
                <button
                  onClick={() => onExcluir(linha)}
                  title="Excluir"
                  className="p-2 rounded-lg text-textSecondary hover:text-error hover:bg-error/10 transition-all"
                >
                  <i className="ph ph-trash text-xl"></i>
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

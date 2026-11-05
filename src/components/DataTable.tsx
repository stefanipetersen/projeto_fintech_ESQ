import type { Coluna } from '../types'
import { lerCampo } from '../utils/registro'

export interface Ordem {
  chave: string
  asc: boolean
}

interface DataTableProps<T extends object> {
  colunas: Coluna<T>[]
  linhas: T[]
  chaveId: keyof T & string
  onEditar: (item: T) => void
  onExcluir: (item: T) => void
  ordem?: Ordem | null
  onOrdenar?: (chave: string) => void // clicar no título da coluna
}

export default function DataTable<T extends object>({ colunas, linhas, chaveId, onEditar, onExcluir, ordem, onOrdenar }: DataTableProps<T>) {
  if (linhas.length === 0) {
    return <p className="card p-8 text-center text-textSecondary">Nenhum registro encontrado.</p>
  }

  return (
    <div className="card overflow-x-auto">
      <table className="w-full text-left">
        <thead>
          <tr className="border-b border-cardBorder text-textSecondary text-xs uppercase tracking-wider">
            {colunas.map((c) => (
              <th key={c.rotulo} className="px-6 py-4 font-semibold">
                {onOrdenar ? (
                  <button onClick={() => onOrdenar(c.chave)} className="inline-flex items-center gap-1 uppercase tracking-wider hover:text-textPrimary">
                    {c.rotulo}
                    {ordem?.chave === c.chave && <i className={`ph ${ordem.asc ? 'ph-caret-up' : 'ph-caret-down'}`}></i>}
                  </button>
                ) : (
                  c.rotulo
                )}
              </th>
            ))}
            <th className="px-6 py-4 text-right font-semibold">Ações</th>
          </tr>
        </thead>
        <tbody>
          {linhas.map((linha) => (
            <tr key={String(lerCampo(linha, chaveId))} className="border-b border-cardBorder last:border-0 hover:bg-soft/60 transition-colors">
              {colunas.map((c) => {
                const valor = lerCampo(linha, c.chave)
                return (
                  <td key={c.rotulo} className="px-6 py-4 text-sm">
                    {c.formatar ? c.formatar(valor, linha) : String(valor ?? '')}
                  </td>
                )
              })}
              <td className="px-6 py-4 text-right whitespace-nowrap">
                <button
                  onClick={() => onEditar(linha)}
                  title="Editar"
                  aria-label="Editar"
                  className="p-2 rounded-lg text-textSecondary hover:text-primary hover:bg-soft transition-all"
                >
                  <i className="ph ph-pencil-simple text-xl"></i>
                </button>
                <button
                  onClick={() => onExcluir(linha)}
                  title="Excluir"
                  aria-label="Excluir"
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

'use client'

import CrudPage from '../../../components/CrudPage'
import { investimentosApi } from '../../../services/recursos'
import type { Campo, Coluna, Investimento } from '../../../types'
import { data, moeda } from '../../../utils/format'

const campos: Campo[] = [
  { nome: 'strTipo', rotulo: 'Tipo', tipo: 'select', opcoes: ['CDB', 'LCI', 'LCA', 'TESOURO', 'ACOES', 'FUNDOS'] },
  { nome: 'vlInicialInvestimento', rotulo: 'Valor inicial (R$)', tipo: 'number' },
  { nome: 'pcRendimento', rotulo: 'Rendimento (%)', tipo: 'number' },
  { nome: 'dtAplicacao', rotulo: 'Data da aplicação', tipo: 'date' },
]

const colunas: Coluna<Investimento>[] = [
  { chave: 'idInvestimento', rotulo: 'ID' },
  { chave: 'strTipo', rotulo: 'Tipo' },
  { chave: 'vlInicialInvestimento', rotulo: 'Valor inicial', formatar: moeda },
  { chave: 'pcRendimento', rotulo: 'Rendimento', formatar: (valor) => `${Number(valor ?? 0).toFixed(2).replace('.', ',')}%` },
  { chave: 'dtAplicacao', rotulo: 'Aplicação', formatar: data },
]

export default function InvestimentosPage() {
  return (
    <CrudPage<Investimento>
      titulo="Investimentos"
      subtitulo="Acompanhe as suas aplicações"
      rotuloSingular="Investimento"
      recurso={investimentosApi}
      campos={campos}
      colunas={colunas}
      chaveId="idInvestimento"
      escopoUsuario
    />
  )
}

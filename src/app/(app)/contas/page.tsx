'use client'

import CrudPage from '../../../components/CrudPage'
import { contasApi } from '../../../services/recursos'
import type { Campo, Coluna, Conta } from '../../../types'
import { moeda } from '../../../utils/format'

const campos: Campo[] = [
  { nome: 'nmConta', rotulo: 'Nome da conta' },
  { nome: 'tpConta', rotulo: 'Tipo', tipo: 'select', opcoes: ['CORRENTE', 'POUPANCA', 'INVESTIMENTO'] },
  { nome: 'vlSaldoConta', rotulo: 'Saldo (R$)', tipo: 'number' },
]

const colunas: Coluna<Conta>[] = [
  { chave: 'idConta', rotulo: 'ID' },
  { chave: 'nmConta', rotulo: 'Nome' },
  { chave: 'tpConta', rotulo: 'Tipo' },
  { chave: 'vlSaldoConta', rotulo: 'Saldo', formatar: moeda },
]

export default function ContasPage() {
  return (
    <CrudPage<Conta>
      titulo="Contas"
      subtitulo="Gerencie as suas contas"
      rotuloSingular="Conta"
      recurso={contasApi}
      campos={campos}
      colunas={colunas}
      chaveId="idConta"
      escopoUsuario
    />
  )
}

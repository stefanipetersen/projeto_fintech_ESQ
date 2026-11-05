'use client'

import { useEffect, useMemo, useState } from 'react'
import CrudPage from '../../../components/CrudPage'
import PageHeader from '../../../components/PageHeader'
import Tabs from '../../../components/Tabs'
import { useAuth } from '../../../context/AuthContext'
import { contasApi, transferenciasApi } from '../../../services/recursos'
import type { Campo, Coluna, Conta, Transferencia } from '../../../types'
import { data, hojeISO, moeda } from '../../../utils/format'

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
  const { usuario } = useAuth()
  const [aba, setAba] = useState('contas')
  const [contas, setContas] = useState<Conta[]>([])

  // as contas do usuário alimentam os seletores da transferência
  useEffect(() => {
    if (usuario) contasApi.listar().then((l) => setContas(l.filter((c) => c.idUsuario === usuario.idUsuario))).catch(() => undefined)
  }, [usuario, aba])

  const opcoes = useMemo(() => contas.map((c) => ({ valor: String(c.idConta), rotulo: c.nmConta })), [contas])
  const nome = (id: unknown) => contas.find((c) => c.idConta === id)?.nmConta ?? '-'

  const camposTransferencia: Campo[] = [
    { nome: 'idContaOrigem', rotulo: 'De (conta de origem)', tipo: 'select', numerico: true, opcoes: opcoes },
    { nome: 'idContaDestino', rotulo: 'Para (conta de destino)', tipo: 'select', numerico: true, opcoes: opcoes },
    { nome: 'vlTransferencia', rotulo: 'Valor (R$)', tipo: 'number' },
    { nome: 'dtTransferencia', rotulo: 'Data', tipo: 'date' },
    { nome: 'dsTransferencia', rotulo: 'Descrição (opcional)', opcional: true },
  ]

  const colunasTransferencia: Coluna<Transferencia>[] = [
    { chave: 'idTransferencia', rotulo: 'ID' },
    { chave: 'idContaOrigem', rotulo: 'De', formatar: nome },
    { chave: 'idContaDestino', rotulo: 'Para', formatar: nome },
    { chave: 'vlTransferencia', rotulo: 'Valor', formatar: moeda },
    { chave: 'dtTransferencia', rotulo: 'Data', formatar: data },
    { chave: 'dsTransferencia', rotulo: 'Descrição', formatar: (v) => String(v ?? '') || '-' },
  ]

  return (
    <div>
      <PageHeader titulo="Contas" subtitulo="Gerencie as suas contas e mova dinheiro entre elas" />
      <Tabs
        abas={[
          { id: 'contas', rotulo: 'Contas' },
          { id: 'transferencias', rotulo: 'Transferências' },
        ]}
        ativa={aba}
        onChange={setAba}
      />

      {aba === 'contas' ? (
        <CrudPage<Conta>
          compacto
          titulo="Contas"
          rotuloSingular="Conta"
          feminino
          recurso={contasApi}
          campos={campos}
          colunas={colunas}
          chaveId="idConta"
          escopoUsuario
        />
      ) : (
        <CrudPage<Transferencia>
          compacto
          titulo="Transferências"
          rotuloSingular="Transferência"
          feminino
          recurso={transferenciasApi}
          campos={camposTransferencia}
          colunas={colunasTransferencia}
          chaveId="idTransferencia"
          escopoUsuario
          padrao={{ dtTransferencia: hojeISO() }}
          prepararDados={(d) => ({ ...d, dsTransferencia: d.dsTransferencia || null })}
        />
      )}
    </div>
  )
}

'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import Alert from '../../components/Alert'
import PageHeader from '../../components/PageHeader'
import StatCard from '../../components/StatCard'
import { useAuth } from '../../context/AuthContext'
import { contasApi, investimentosApi } from '../../services/recursos'
import type { Conta, Investimento } from '../../types'
import { moeda } from '../../utils/format'

const atalhos = [
  { href: '/usuarios', rotulo: 'Usuários', icone: 'ph-users' },
  { href: '/contas', rotulo: 'Contas', icone: 'ph-wallet' },
  { href: '/investimentos', rotulo: 'Investimentos', icone: 'ph-chart-line-up' },
]

const soma = <T,>(lista: T[], leitor: (item: T) => number) => lista.reduce((total, item) => total + leitor(item), 0)

export default function HomePage() {
  const { usuario } = useAuth()
  const idUsuario = usuario?.idUsuario
  const [contas, setContas] = useState<Conta[]>([])
  const [investimentos, setInvestimentos] = useState<Investimento[]>([])
  const [erro, setErro] = useState('')

  useEffect(() => {
    Promise.all([contasApi.listar(), investimentosApi.listar()])
      .then(([cs, is]) => {
        setContas(cs.filter((c) => c.idUsuario === idUsuario))
        setInvestimentos(is.filter((i) => i.idUsuario === idUsuario))
      })
      .catch((e: Error) => setErro(e.message))
  }, [idUsuario])

  return (
    <section>
      <PageHeader
        titulo={`Olá, ${usuario?.nmUsuario.split(' ')[0] ?? ''}`}
        subtitulo="Resumo do seu ecossistema financeiro"
      />

      {erro && <Alert tipo="erro">{erro}</Alert>}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-8 mb-10">
        <StatCard rotulo="Saldo em contas" valor={moeda(soma(contas, (c) => c.vlSaldoConta))} icone="ph-wallet" cor="primary" />
        <StatCard rotulo="Total investido" valor={moeda(soma(investimentos, (i) => i.vlInicialInvestimento))} icone="ph-chart-line-up" cor="secondary" />
        <StatCard rotulo="Rendimento" valor={moeda(soma(investimentos, (i) => i.vlRendimento))} icone="ph-trend-up" cor="success" />
        <StatCard rotulo="Contas abertas" valor={contas.length} icone="ph-bank" cor="warning" />
      </div>

      <h3 className="text-2xl font-bold mb-4">Acesso rápido</h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {atalhos.map((a) => (
          <Link key={a.href} href={a.href} className="glass tech-card p-8 rounded-2xl flex items-center gap-4">
            <i className={`ph ${a.icone} text-3xl text-primary`}></i>
            <span className="text-xl font-semibold">{a.rotulo}</span>
          </Link>
        ))}
      </div>
    </section>
  )
}

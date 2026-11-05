'use client'

import { useEffect, useState } from 'react'
import Alert from '../../../components/Alert'
import AreaChart from '../../../components/AreaChart'
import DonutChart from '../../../components/DonutChart'
import PageHeader from '../../../components/PageHeader'
import SeletorMes from '../../../components/SeletorMes'
import StatCard from '../../../components/StatCard'
import { useAuth } from '../../../context/AuthContext'
import { categoriasApi, contasApi, doUsuario, relatoriosApi } from '../../../services/recursos'
import type { Categoria, ResumoRelatorio } from '../../../types'
import { corDaCategoria } from '../../../utils/categorias'
import { moeda, percentual } from '../../../utils/format'

// Baixa um arquivo gerado no navegador
function baixar(nome: string, conteudo: string, tipo: string) {
  const url = URL.createObjectURL(new Blob([conteudo], { type: tipo }))
  const link = document.createElement('a')
  link.href = url
  link.download = nome
  link.click()
  URL.revokeObjectURL(url)
}

export default function RelatoriosPage() {
  const { usuario } = useAuth()
  const idUsuario = usuario?.idUsuario
  const hoje = new Date()
  const [periodo, setPeriodo] = useState({ mes: hoje.getMonth() + 1, ano: hoje.getFullYear() })
  const [resumo, setResumo] = useState<ResumoRelatorio | null>(null)
  const [erro, setErro] = useState('')
  const [categorias, setCategorias] = useState<Categoria[]>([])

  useEffect(() => {
    if (idUsuario !== undefined) doUsuario.categorias(idUsuario).then(setCategorias).catch(() => undefined)
  }, [idUsuario])

  useEffect(() => {
    if (idUsuario === undefined) return
    let ativo = true
    relatoriosApi
      .resumo(idUsuario, periodo.mes, periodo.ano)
      .then((r) => {
        if (!ativo) return
        setResumo(r)
        setErro('')
      })
      .catch((e: Error) => ativo && setErro(e.message))
    return () => {
      ativo = false
    }
  }, [idUsuario, periodo])

  // CSV com as transações do mês escolhido (abre direto no Excel)
  async function exportarCsv() {
    if (idUsuario === undefined) return
    try {
      const [transacoes, categorias, contas] = await Promise.all([
        doUsuario.transacoes(idUsuario),
        categoriasApi.listar(),
        contasApi.listar(),
      ])
      const prefixo = `${periodo.ano}-${String(periodo.mes).padStart(2, '0')}`
      const linhas = transacoes
        .filter((t) => t.dtTransacao.startsWith(prefixo))
        .map((t) =>
          [
            t.dtTransacao,
            `"${t.dsTransacao.replace(/"/g, '""')}"`,
            t.tpTransacao,
            categorias.find((c) => c.idCategoria === t.idCategoria)?.nmCategoria ?? '',
            contas.find((c) => c.idConta === t.idConta)?.nmConta ?? '',
            String(t.vlTransacao).replace('.', ','),
          ].join(';'),
        )
      baixar(`transacoes-${prefixo}.csv`, '﻿' + ['Data;Descrição;Tipo;Categoria;Conta;Valor', ...linhas].join('\n'), 'text/csv;charset=utf-8')
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Erro inesperado')
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader titulo="Relatórios" subtitulo="Receitas, despesas e fluxo de caixa do período">
        <SeletorMes mes={periodo.mes} ano={periodo.ano} onChange={(mes, ano) => setPeriodo({ mes, ano })} />
        <button onClick={exportarCsv} className="btn-outline">
          <i className="ph ph-download-simple text-xl"></i> Exportar CSV
        </button>
      </PageHeader>

      {erro && <Alert tipo="erro" onFechar={() => setErro('')}>{erro}</Alert>}

      {!resumo ? (
        !erro && <p className="text-textSecondary">Carregando...</p>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
            <StatCard rotulo="Receitas" valor={moeda(resumo.totalReceitas)} icone="ph-arrow-down" />
            <StatCard rotulo="Despesas" valor={moeda(resumo.totalDespesas)} icone="ph-arrow-up" cor="error" />
            <StatCard
              rotulo="Economia"
              valor={moeda(resumo.economia)}
              subtexto={`${percentual(resumo.percentualEconomia)} da receita`}
              icone="ph-trend-up"
              cor="info"
              corValor={resumo.economia >= 0 ? '' : 'text-error'}
            />
            <StatCard rotulo="Saldo disponível" valor={moeda(resumo.saldoDisponivel)} icone="ph-wallet" cor="warning" />
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
            <section className="card p-6">
              <h3 className="text-lg font-semibold mb-5">Gastos por categoria</h3>
              {resumo.gastosPorCategoria.length === 0 ? (
                <p className="text-textSecondary py-10 text-center">Nenhuma despesa neste mês.</p>
              ) : (
                <div className="flex flex-col sm:flex-row items-center gap-8">
                  <DonutChart
                    fatias={resumo.gastosPorCategoria.map((g, i) => ({
                      rotulo: g.categoria,
                      valor: g.valor,
                      cor: corDaCategoria(categorias, g.idCategoria, i),
                    }))}
                  >
                    <span className="text-xs text-textSecondary">Total</span>
                    <span className="font-bold">{moeda(resumo.totalDespesas)}</span>
                  </DonutChart>
                  <table className="flex-1 w-full text-sm">
                    <tbody>
                      {resumo.gastosPorCategoria.map((g, i) => (
                        <tr key={g.idCategoria} className="border-b border-cardBorder last:border-0">
                          <td className="py-2.5 w-6">
                            <span className="block w-2.5 h-2.5 rounded-full" style={{ background: corDaCategoria(categorias, g.idCategoria, i) }} />
                          </td>
                          <td>{g.categoria}</td>
                          <td className="text-right text-textSecondary">{moeda(g.valor)}</td>
                          <td className="text-right text-textSecondary w-16">{percentual(g.percentual)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            <section className="card p-6">
              <h3 className="text-lg font-semibold mb-3">Fluxo de caixa</h3>
              <AreaChart
                rotulosX={resumo.fluxoCaixa.map((f) => String(f.dia).padStart(2, '0'))}
                series={[
                  { nome: 'Receitas', cor: '#2FB344', valores: resumo.fluxoCaixa.map((f) => f.receitas) },
                  { nome: 'Despesas', cor: '#E53935', valores: resumo.fluxoCaixa.map((f) => f.despesas) },
                ]}
              />
            </section>
          </div>
        </>
      )}
    </div>
  )
}

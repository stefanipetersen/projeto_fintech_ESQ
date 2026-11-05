'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import Alert from '../../components/Alert'
import AreaChart from '../../components/AreaChart'
import BarChart from '../../components/BarChart'
import DonutChart from '../../components/DonutChart'
import ProgressBar from '../../components/ProgressBar'
import SeletorMes from '../../components/SeletorMes'
import { useAuth } from '../../context/AuthContext'
import { contasApi, doUsuario, investimentosApi, relatoriosApi } from '../../services/recursos'
import type { Categoria, Conta, Investimento, ResumoRelatorio, Transacao } from '../../types'
import { corDaCategoria, iconeCategoria } from '../../utils/categorias'
import { abreviacaoMes, data, moeda, noPeriodo, percentual } from '../../utils/format'
import { alertasOrcamento, patrimonio, variacao } from '../../utils/resumo'

// "↑ 12,5% vs mês anterior" (para despesa, subir é ruim, por isso existe o parâmetro invertida)
function Variacao({ atual, anterior, invertida = false }: { atual: number; anterior?: number; invertida?: boolean }) {
  const v = anterior === undefined ? null : variacao(atual, anterior)
  if (v === null) return <span className="text-xs text-textSecondary">sem dados do mês anterior</span>
  const bom = invertida ? v <= 0 : v >= 0
  return (
    <span className={`text-xs inline-flex items-center gap-1 ${bom ? 'text-primary' : 'text-error'}`}>
      <i className={`ph ${v >= 0 ? 'ph-arrow-up' : 'ph-arrow-down'}`}></i>
      {percentual(Math.abs(v))} vs mês anterior
    </span>
  )
}

export default function InicioPage() {
  const { usuario } = useAuth()
  const idUsuario = usuario?.idUsuario
  const hoje = new Date()
  const [periodo, setPeriodo] = useState({ mes: hoje.getMonth() + 1, ano: hoje.getFullYear() })
  const [resumo, setResumo] = useState<ResumoRelatorio | null>(null)
  const [anterior, setAnterior] = useState<ResumoRelatorio | null>(null)
  const [recentes, setRecentes] = useState<Transacao[]>([])
  const [totalTransacoes, setTotalTransacoes] = useState(0)
  const [categorias, setCategorias] = useState<Categoria[]>([])
  const [contas, setContas] = useState<Conta[]>([])
  const [investimentos, setInvestimentos] = useState<Investimento[]>([])
  const [saldoOculto, setSaldoOculto] = useState(false)
  const [erro, setErro] = useState('')

  useEffect(() => {
    if (idUsuario === undefined) return
    let ativo = true
    setErro('')
    const mesAnterior = periodo.mes === 1 ? { mes: 12, ano: periodo.ano - 1 } : { mes: periodo.mes - 1, ano: periodo.ano }
    Promise.all([
      relatoriosApi.resumo(idUsuario, periodo.mes, periodo.ano),
      relatoriosApi.resumo(idUsuario, mesAnterior.mes, mesAnterior.ano),
      doUsuario.transacoes(idUsuario),
      doUsuario.categorias(idUsuario),
      contasApi.listar(),
      investimentosApi.listar(),
    ])
      .then(([r, ant, transacoes, cats, cs, is]) => {
        if (!ativo) return
        setResumo(r)
        setAnterior(ant)
        setTotalTransacoes(transacoes.length)
        // só o que realmente aconteceu no mês escolhido (parcelas e gastos fixos futuros ficam de fora)
        setRecentes(transacoes.filter((t) => noPeriodo(t.dtTransacao, periodo.mes, periodo.ano)).slice(0, 5))
        setCategorias(cats)
        setContas(cs.filter((c) => c.idUsuario === idUsuario))
        setInvestimentos(is.filter((i) => i.idUsuario === idUsuario))
      })
      .catch((e: Error) => ativo && setErro(e.message))
    return () => {
      ativo = false
    }
  }, [idUsuario, periodo])

  if (erro) return <Alert tipo="erro">{erro}</Alert>
  if (!resumo) return <p className="text-textSecondary">Carregando...</p>

  const nomeCategoria = (id: number) => categorias.find((c) => c.idCategoria === id)?.nmCategoria ?? 'Sem categoria'
  const gastos = resumo.gastosPorCategoria.slice(0, 5)
  const percentualMetas = resumo.totalObjetivo > 0 ? (resumo.totalGuardado / resumo.totalObjetivo) * 100 : 0
  const oculta = (valor: number) => (saldoOculto ? 'R$ ••••' : moeda(valor))
  const total = patrimonio(contas, investimentos)

  // primeiros passos: some quando o usuário já tem conta, categorias e pelo menos uma transação
  const passos = [
    { feito: contas.length > 0, texto: 'Cadastre uma conta (onde está o seu dinheiro)', href: '/contas' },
    { feito: categorias.length > 0, texto: 'Crie as categorias (lazer, gastos fixos...)', href: '/gastos?aba=categorias' },
    { feito: totalTransacoes > 0, texto: 'Registre o seu primeiro gasto ou receita', href: '/gastos' },
  ]
  const comecando = passos.some((p) => !p.feito)
  const alertas = alertasOrcamento(categorias, resumo.gastosPorCategoria)

  return (
    <div className="space-y-6">
      {comecando && (
        <section className="card p-6 border-primary/30 bg-soft/40">
          <h3 className="text-lg font-semibold mb-1">Primeiros passos</h3>
          <p className="text-sm text-textSecondary mb-4">Faltam poucos passos para o seu painel ganhar vida.</p>
          <ol className="space-y-2">
            {passos.map((p) => (
              <li key={p.href} className="flex items-center gap-3">
                <i className={`ph ${p.feito ? 'ph-check-circle text-primary' : 'ph-circle text-textSecondary'} text-xl`}></i>
                {p.feito ? (
                  <span className="line-through text-textSecondary">{p.texto}</span>
                ) : (
                  <Link href={p.href} className="font-medium text-primary hover:underline">
                    {p.texto}
                  </Link>
                )}
              </li>
            ))}
          </ol>
        </section>
      )}

      {alertas.length > 0 && (
        <section className="card p-5 border-warning/40 bg-warning/10" aria-label="Alertas de orçamento">
          <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
            <i className="ph ph-warning text-xl text-warning"></i> Atenção aos limites do mês
          </h3>
          <ul className="space-y-3">
            {alertas.map((a) => (
              <li key={a.idCategoria}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="font-medium">{a.categoria}</span>
                  <span className={a.estourou ? 'text-error font-semibold' : 'text-textSecondary'}>
                    {moeda(a.gasto)} de {moeda(a.limite)} ({Math.round(a.percentual)}%){a.estourou && ' · limite estourado'}
                  </span>
                </div>
                <ProgressBar percentual={a.percentual} cor={a.estourou ? 'bg-error' : 'bg-warning'} />
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="flex justify-end">
        <SeletorMes mes={periodo.mes} ano={periodo.ano} onChange={(mes, ano) => setPeriodo({ mes, ano })} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
        <div className="card p-5 bg-soft/60 border-primary/20">
          <div className="flex items-start justify-between">
            <div>
              <p className="flex items-center gap-2 text-sm font-medium">
                Saldo disponível
                <button onClick={() => setSaldoOculto((v) => !v)} aria-label={saldoOculto ? 'Mostrar saldo' : 'Ocultar saldo'}>
                  <i className={`ph ${saldoOculto ? 'ph-eye-slash' : 'ph-eye'}`}></i>
                </button>
              </p>
              <p className="text-3xl font-bold text-primary mt-3">{oculta(resumo.saldoDisponivel)}</p>
            </div>
            <span className="w-12 h-12 rounded-xl bg-card border border-cardBorder flex items-center justify-center">
              <i className="ph ph-wallet text-2xl"></i>
            </span>
          </div>
          <p className="text-xs text-textSecondary mt-4 flex items-center gap-2">
            <span className={`px-2 py-0.5 rounded-md font-medium ${resumo.variacaoSaldo >= 0 ? 'bg-soft text-primary' : 'bg-error/10 text-error'}`}>
              <i className={`ph ${resumo.variacaoSaldo >= 0 ? 'ph-arrow-up' : 'ph-arrow-down'}`}></i> {percentual(Math.abs(resumo.variacaoSaldo))}
            </span>
            em relação ao mês passado
          </p>
        </div>

        <div className="card p-5 flex items-start justify-between">
          <div>
            <p className="text-sm font-medium">Total de receitas</p>
            <p className="text-2xl font-bold mt-3">{moeda(resumo.totalReceitas)}</p>
            <p className="mt-4">
              <Variacao atual={resumo.totalReceitas} anterior={anterior?.totalReceitas} />
            </p>
          </div>
          <span className="w-10 h-10 rounded-full bg-soft text-primary flex items-center justify-center">
            <i className="ph ph-arrow-down text-xl"></i>
          </span>
        </div>

        <div className="card p-5 flex items-start justify-between">
          <div>
            <p className="text-sm font-medium">Total de despesas</p>
            <p className="text-2xl font-bold mt-3">{moeda(resumo.totalDespesas)}</p>
            <p className="mt-4">
              <Variacao atual={resumo.totalDespesas} anterior={anterior?.totalDespesas} invertida />
            </p>
          </div>
          <span className="w-10 h-10 rounded-full bg-error/10 text-error flex items-center justify-center">
            <i className="ph ph-arrow-up text-xl"></i>
          </span>
        </div>

        <div className="card p-5 flex items-start justify-between">
          <div>
            <p className="text-sm font-medium">Economia do mês</p>
            <p className={`text-2xl font-bold mt-3 ${resumo.economia >= 0 ? 'text-primary' : 'text-error'}`}>{moeda(resumo.economia)}</p>
            <p className="text-xs text-textSecondary mt-4">{percentual(resumo.percentualEconomia)} da receita</p>
          </div>
          <span className="w-10 h-10 rounded-full bg-soft text-primary flex items-center justify-center">
            <i className="ph ph-trend-up text-xl"></i>
          </span>
        </div>
      </div>

      <section className="card p-6 flex flex-col md:flex-row md:items-center gap-6">
        <div className="flex items-center gap-4">
          <span className="w-12 h-12 rounded-xl bg-soft text-primary flex items-center justify-center">
            <i className="ph ph-bank text-2xl"></i>
          </span>
          <div>
            <p className="text-sm text-textSecondary">Patrimônio total</p>
            <p className="text-2xl font-bold">{oculta(total.total)}</p>
          </div>
        </div>
        <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <Link href="/contas" className="rounded-xl border border-cardBorder p-3 hover:bg-soft/60">
            <p className="text-textSecondary">Em contas ({contas.length})</p>
            <p className="font-semibold">{oculta(total.contas)}</p>
          </Link>
          <Link href="/investimentos" className="rounded-xl border border-cardBorder p-3 hover:bg-soft/60">
            <p className="text-textSecondary">Investido ({investimentos.length}), com o rendimento estimado</p>
            <p className="font-semibold">{oculta(total.investimentos)}</p>
          </Link>
        </div>
      </section>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <section className="card p-6">
          <h3 className="text-lg font-semibold mb-5">Gastos por categoria</h3>
          {gastos.length === 0 ? (
            <p className="text-textSecondary py-8 text-center">Nenhuma despesa neste mês.</p>
          ) : (
            <div className="flex flex-col sm:flex-row items-center gap-8">
              <DonutChart
                fatias={gastos.map((g, i) => ({ rotulo: g.categoria, valor: g.valor, cor: corDaCategoria(categorias, g.idCategoria, i) }))}
              />
              <ul className="flex-1 w-full space-y-2.5 text-sm">
                {gastos.map((g, i) => {
                  const antes = anterior?.gastosPorCategoria.find((a) => a.idCategoria === g.idCategoria)?.valor
                  const v = antes === undefined ? null : variacao(g.valor, antes)
                  return (
                    <li key={g.idCategoria} className="flex items-center gap-3">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ background: corDaCategoria(categorias, g.idCategoria, i) }} />
                      <span className="flex-1">
                        {g.categoria}
                        {v !== null && (
                          <span className={`ml-2 text-xs ${v > 0 ? 'text-error' : 'text-primary'}`}>
                            {v > 0 ? '+' : v < 0 ? '-' : ''}
                            {percentual(Math.abs(v))}
                          </span>
                        )}
                      </span>
                      <span className="text-textSecondary">{moeda(g.valor)}</span>
                      <span className="w-14 text-right text-textSecondary">{percentual(g.percentual)}</span>
                    </li>
                  )
                })}
              </ul>
            </div>
          )}
          <div className="flex items-center justify-between mt-5">
            <Link href="/relatorios" className="inline-flex items-center gap-1 text-sm font-medium text-primary">
              Ver todas as categorias <i className="ph ph-caret-right"></i>
            </Link>
            {gastos.length > 0 && <span className="text-xs text-textSecondary">variação em relação ao mês anterior</span>}
          </div>
        </section>

        <section className="card p-6">
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-lg font-semibold">Evolução das suas metas</h3>
            <Link href="/metas" className="text-sm font-medium text-primary">
              Ver metas
            </Link>
          </div>
          <div className="flex flex-col sm:flex-row gap-6">
            <div className="sm:w-48 shrink-0">
              <p className="text-sm text-textSecondary">Total guardado</p>
              <p className="text-2xl font-bold text-primary mt-1">{moeda(resumo.totalGuardado)}</p>
              <p className="text-xs text-textSecondary mt-2">de {moeda(resumo.totalObjetivo)}</p>
              <div className="flex items-center gap-2 mt-3">
                <ProgressBar percentual={percentualMetas} />
                <span className="text-xs text-textSecondary">{Math.round(percentualMetas)}%</span>
              </div>
            </div>
            <div className="flex-1 min-w-0">
              <BarChart dados={resumo.evolucaoMetas.map((e) => ({ rotulo: abreviacaoMes(e.mes), valor: e.valor }))} />
            </div>
          </div>
        </section>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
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

        <section className="card p-6">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-lg font-semibold">Transações recentes</h3>
            <Link href="/transacoes" className="text-sm font-medium text-primary">
              Ver todas
            </Link>
          </div>
          {recentes.length === 0 ? (
            <p className="text-textSecondary py-8 text-center">Nenhuma transação neste mês.</p>
          ) : (
            <ul className="divide-y divide-cardBorder">
              {recentes.map((t) => (
                <li key={t.idTransacao} className="flex items-center gap-4 py-3">
                  <span className="w-10 h-10 rounded-xl bg-soft text-primary flex items-center justify-center">
                    <i className={`ph ${iconeCategoria(nomeCategoria(t.idCategoria))} text-xl`}></i>
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{t.dsTransacao}</p>
                    <p className="text-xs text-textSecondary">{nomeCategoria(t.idCategoria)}</p>
                  </div>
                  <span className="hidden sm:block text-sm text-textSecondary">{data(t.dtTransacao)}</span>
                  <span className={`font-semibold whitespace-nowrap ${t.tpTransacao === 'RECEITA' ? 'text-primary' : 'text-error'}`}>
                    {t.tpTransacao === 'RECEITA' ? '+ ' : '- '}
                    {moeda(t.vlTransacao)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}

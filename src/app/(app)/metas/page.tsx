'use client'

import { useCallback, useEffect, useState } from 'react'
import Alert from '../../../components/Alert'
import ConfirmDialog from '../../../components/ConfirmDialog'
import CrudPage from '../../../components/CrudPage'
import DonutChart from '../../../components/DonutChart'
import FormModal from '../../../components/FormModal'
import MenuAcoes from '../../../components/MenuAcoes'
import PageHeader from '../../../components/PageHeader'
import SimuladorMeta from '../../../components/SimuladorMeta'
import ProgressBar from '../../../components/ProgressBar'
import StatCard from '../../../components/StatCard'
import Tabs from '../../../components/Tabs'
import { useAuth } from '../../../context/AuthContext'
import { contasApi, contribuicoesApi, doUsuario, metasApi } from '../../../services/recursos'
import type { Campo, Coluna, Conta, Contribuicao, Meta } from '../../../types'
import { iconeMeta } from '../../../utils/categorias'
import { data, hojeISO, moeda } from '../../../utils/format'
import { progressoMeta, ROTULO_STATUS, statusMeta, type StatusMeta } from '../../../utils/metas'
import { aporteSugerido, mesesDisponiveis } from '../../../utils/simulacao'

const camposMetaBase: Campo[] = [
  { nome: 'nmMeta', rotulo: 'Nome da meta' },
  { nome: 'dsMeta', rotulo: 'Descrição', opcional: true },
  { nome: 'vlObjetivo', rotulo: 'Valor do objetivo (R$)', tipo: 'number' },
  { nome: 'dtPrazo', rotulo: 'Prazo', tipo: 'date' },
]

const camposContribuicao: Campo[] = [
  { nome: 'vlContribuicao', rotulo: 'Valor (R$)', tipo: 'number' },
  { nome: 'dtContribuicao', rotulo: 'Data', tipo: 'date' },
]

const COR_STATUS: Record<StatusMeta, string> = {
  CONCLUIDA: 'bg-success',
  ATRASADA: 'bg-warning',
  ANDAMENTO: 'bg-success',
  NAO_INICIADA: 'bg-cardBorder',
}

export default function MetasPage() {
  const { usuario } = useAuth()
  const idUsuario = usuario?.idUsuario
  const [aba, setAba] = useState('geral')
  const [metas, setMetas] = useState<Meta[]>([])
  const [contribuicoes, setContribuicoes] = useState<Contribuicao[]>([])
  const [contas, setContas] = useState<Conta[]>([])
  const [carregado, setCarregado] = useState(false)
  const [filtro, setFiltro] = useState('TODAS')
  const [erro, setErro] = useState('')
  const [sucesso, setSucesso] = useState('')
  const [formMeta, setFormMeta] = useState<{ item: Meta | null } | null>(null)
  const [contribuindo, setContribuindo] = useState<Meta | null>(null)
  const [simulando, setSimulando] = useState<Meta | null>(null)
  const [excluindo, setExcluindo] = useState<Meta | null>(null)

  const carregar = useCallback(async () => {
    if (idUsuario === undefined) return
    try {
      const [ms, cs, contasTodas] = await Promise.all([doUsuario.metas(idUsuario), doUsuario.contribuicoes(idUsuario), contasApi.listar()])
      setMetas(ms)
      setContribuicoes(cs)
      setContas(contasTodas.filter((c) => c.idUsuario === idUsuario))
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Erro inesperado')
    } finally {
      setCarregado(true)
    }
  }, [idUsuario])

  useEffect(() => {
    carregar()
  }, [carregar])

  async function salvarMeta(valores: Record<string, unknown>) {
    const dados = {
      ...valores,
      vlObjetivo: Number(valores.vlObjetivo),
      idConta: valores.idConta ? Number(valores.idConta) : null,
      idUsuario,
    } as unknown as Partial<Meta>
    if (formMeta?.item) {
      await metasApi.atualizar(formMeta.item.idMeta, dados)
      setSucesso('Meta atualizada com sucesso')
    } else {
      await metasApi.criar(dados)
      setSucesso('Meta criada com sucesso')
    }
    setFormMeta(null)
    carregar()
  }

  async function salvarContribuicao(valores: Record<string, unknown>) {
    if (!contribuindo) return
    await contribuicoesApi.criar({
      idMeta: contribuindo.idMeta,
      vlContribuicao: Number(valores.vlContribuicao),
      dtContribuicao: String(valores.dtContribuicao),
    })
    setSucesso(`Contribuição registrada em "${contribuindo.nmMeta}"`)
    setContribuindo(null)
    carregar()
  }

  async function excluirMeta() {
    const meta = excluindo
    if (!meta) return
    setExcluindo(null)
    try {
      const resposta = await metasApi.remover(meta.idMeta)
      setSucesso(resposta?.mensagem ?? 'Meta deletada com sucesso')
      carregar()
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Erro inesperado')
    }
  }

  // com conta escolhida, cada contribuição sai do saldo dela
  const camposMeta: Campo[] = [
    ...camposMetaBase,
    {
      nome: 'idConta',
      rotulo: 'Conta de onde saem os aportes (opcional)',
      tipo: 'select',
      numerico: true,
      opcional: true,
      opcoes: contas.map((c) => ({ valor: String(c.idConta), rotulo: c.nmConta })),
      dica: () => 'Ao contribuir, o valor é descontado dessa conta. Sem conta, a meta é só um controle.',
    },
  ]

  if (!carregado) return <p className="text-textSecondary">Carregando...</p>

  const status = (m: Meta) => statusMeta(m)
  const guardado = metas.reduce((soma, m) => soma + m.vlAtual, 0)
  const objetivo = metas.reduce((soma, m) => soma + m.vlObjetivo, 0)
  const concluidas = metas.filter((m) => status(m) === 'CONCLUIDA')
  const emAndamento = metas.filter((m) => status(m) === 'ANDAMENTO')
  const atrasadas = metas.filter((m) => status(m) === 'ATRASADA')
  const taxaSucesso = metas.length ? Math.round(((metas.length - atrasadas.length) / metas.length) * 100) : 0
  const somaGuardado = (lista: Meta[]) => lista.reduce((soma, m) => soma + m.vlAtual, 0)
  const faltaGuardar = Math.max(0, objetivo - guardado)

  const resumo = [
    { rotulo: 'Concluídas', valor: somaGuardado(concluidas), cor: '#1B7F2B' },
    { rotulo: 'Em andamento', valor: somaGuardado(metas.filter((m) => ['ANDAMENTO', 'NAO_INICIADA'].includes(status(m)))), cor: '#8FD66F' },
    { rotulo: 'Em atraso', valor: somaGuardado(atrasadas), cor: '#F5C400' },
    { rotulo: 'Falta guardar', valor: faltaGuardar, cor: '#D9DED6' },
  ]
  const nomeMeta = (id: number) => metas.find((m) => m.idMeta === id)?.nmMeta ?? 'Meta removida'
  const filtradas = metas.filter((m) => filtro === 'TODAS' || status(m) === filtro)
  const recentes = contribuicoes.slice(0, 3)

  const colunasMetas: Coluna<Meta>[] = [
    { chave: 'idMeta', rotulo: 'ID' },
    { chave: 'nmMeta', rotulo: 'Meta' },
    { chave: 'dtPrazo', rotulo: 'Prazo', formatar: data },
    { chave: 'vlAtual', rotulo: 'Guardado', formatar: moeda },
    { chave: 'vlObjetivo', rotulo: 'Objetivo', formatar: moeda },
    { chave: 'idMeta', rotulo: 'Status', formatar: (_, meta) => ROTULO_STATUS[status(meta)] },
  ]

  const colunasContribuicoes: Coluna<Contribuicao>[] = [
    { chave: 'idContribuicao', rotulo: 'ID' },
    { chave: 'idMeta', rotulo: 'Meta', formatar: (id) => nomeMeta(Number(id)) },
    { chave: 'dtContribuicao', rotulo: 'Data', formatar: data },
    { chave: 'vlContribuicao', rotulo: 'Valor', formatar: (v) => <span className="font-semibold text-primary">+ {moeda(v)}</span> },
  ]

  const idsMetas = new Set(metas.map((m) => m.idMeta))

  return (
    <div>
      <PageHeader titulo="Metas">
        <button onClick={() => { setSucesso(''); setFormMeta({ item: null }) }} className="btn-primary">
          <i className="ph ph-plus text-xl"></i> Nova meta
        </button>
      </PageHeader>

      {sucesso && <Alert tipo="sucesso" onFechar={() => setSucesso('')}>{sucesso}</Alert>}
      {erro && <Alert tipo="erro" onFechar={() => setErro('')}>{erro}</Alert>}

      <Tabs
        abas={[
          { id: 'geral', rotulo: 'Visão geral' },
          { id: 'todas', rotulo: 'Todas as metas' },
          { id: 'contribuicoes', rotulo: 'Contribuições' },
        ]}
        ativa={aba}
        onChange={setAba}
      />

      {aba === 'geral' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
            <StatCard rotulo="Total guardado" valor={moeda(guardado)} subtexto={`de ${moeda(objetivo)}`} icone="ph-piggy-bank" corValor="text-primary" />
            <StatCard rotulo="Metas concluídas" valor={concluidas.length} subtexto={`de ${metas.length} metas`} icone="ph-check-circle" cor="info" />
            <StatCard rotulo="Em andamento" valor={emAndamento.length} subtexto="metas ativas" icone="ph-clock" cor="warning" />
            <StatCard rotulo="Taxa de sucesso" valor={`${taxaSucesso}%`} subtexto="das metas no prazo" icone="ph-seal-check" cor="secondary" />
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
            <section className="card p-6 xl:col-span-2">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">Suas metas</h3>
                <select className="input w-auto py-2" value={filtro} onChange={(e) => setFiltro(e.target.value)} aria-label="Filtrar metas">
                  <option value="TODAS">Todas</option>
                  {(Object.keys(ROTULO_STATUS) as StatusMeta[]).map((s) => (
                    <option key={s} value={s}>{ROTULO_STATUS[s]}</option>
                  ))}
                </select>
              </div>

              {filtradas.length === 0 ? (
                <p className="text-textSecondary text-center py-10">
                  {metas.length === 0 ? 'Você ainda não criou nenhuma meta. Clique em "Nova meta".' : 'Nenhuma meta com esse status.'}
                </p>
              ) : (
                <ul className="space-y-3">
                  {filtradas.map((meta) => {
                    const st = status(meta)
                    const pct = progressoMeta(meta)
                    return (
                      <li key={meta.idMeta} className="border border-cardBorder rounded-xl p-4">
                        <div className="flex items-center gap-4">
                        <span className="w-11 h-11 rounded-xl bg-soft text-primary flex items-center justify-center shrink-0">
                          <i className={`ph ${iconeMeta(meta.nmMeta)} text-xl`}></i>
                        </span>
                        <div className="w-40 shrink-0 min-w-0">
                          <p className="font-medium truncate">{meta.nmMeta}</p>
                          <p className="text-xs text-textSecondary truncate">{meta.dsMeta || `Até ${data(meta.dtPrazo)}`}</p>
                          {st !== 'CONCLUIDA' && mesesDisponiveis(meta.dtPrazo) > 0 && (
                            <p className="text-xs text-primary truncate">
                              Dica: guarde {moeda(aporteSugerido(meta.vlObjetivo - meta.vlAtual, mesesDisponiveis(meta.dtPrazo)))}/mês
                            </p>
                          )}
                        </div>
                        <div className="flex-1 hidden sm:block">
                          <ProgressBar percentual={pct} cor={COR_STATUS[st]} />
                        </div>
                        <div className="text-right text-xs text-textSecondary w-36 shrink-0">
                          <p className={`text-base font-semibold ${st === 'ATRASADA' ? 'text-warning' : 'text-primary'}`}>{Math.round(pct)}%</p>
                          <p>{moeda(meta.vlAtual)}</p>
                          <p>de {moeda(meta.vlObjetivo)}</p>
                        </div>
                        {st === 'CONCLUIDA' ? (
                          <span className="px-2.5 py-1 rounded-md text-xs font-medium bg-soft text-primary">Concluída</span>
                        ) : null}
                        <MenuAcoes
                          itens={[
                            { rotulo: 'Editar', icone: 'ph-pencil-simple', onClick: () => { setSucesso(''); setFormMeta({ item: meta }) } },
                            { rotulo: 'Excluir', icone: 'ph-trash', perigo: true, onClick: () => setExcluindo(meta) },
                          ]}
                        />
                        </div>
                        {st !== 'CONCLUIDA' && (
                          <div className="flex flex-wrap justify-end gap-2 mt-3 pt-3 border-t border-cardBorder">
                            <button
                              onClick={() => setSimulando(meta)}
                              className="btn-outline py-2 text-sm"
                            >
                              <i className="ph ph-chart-line-up text-lg"></i> Simular
                            </button>
                            <button
                              onClick={() => { setSucesso(''); setContribuindo(meta) }}
                              className="btn-primary py-2 text-sm"
                            >
                              <i className="ph ph-plus-circle text-lg"></i> Contribuir
                            </button>
                          </div>
                        )}
                      </li>
                    )
                  })}
                </ul>
              )}
              <p className="text-center text-xs text-textSecondary mt-4">
                Mostrando {filtradas.length} de {metas.length} metas
              </p>
            </section>

            <div className="space-y-5">
              <section className="card p-6">
                <h3 className="text-lg font-semibold mb-4">Resumo das metas</h3>
                <div className="flex justify-center mb-5">
                  <DonutChart fatias={resumo} tamanho={170} espessura={20}>
                    <span className="text-lg font-bold text-primary">{moeda(guardado)}</span>
                    <span className="text-xs text-textSecondary">de {moeda(objetivo)}</span>
                  </DonutChart>
                </div>
                <ul className="space-y-2 text-sm">
                  {resumo.map((r) => (
                    <li key={r.rotulo} className="flex items-center gap-3">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ background: r.cor }} />
                      <span className="flex-1">{r.rotulo}</span>
                      <span className="text-textSecondary">{moeda(r.valor)}</span>
                      <span className="w-10 text-right text-textSecondary">{objetivo > 0 ? Math.round((r.valor / objetivo) * 100) : 0}%</span>
                    </li>
                  ))}
                </ul>
              </section>

              <section className="card p-6">
                <h3 className="text-lg font-semibold mb-3">Contribuições recentes</h3>
                {recentes.length === 0 ? (
                  <p className="text-textSecondary text-sm py-4 text-center">Nenhuma contribuição ainda.</p>
                ) : (
                  <ul className="divide-y divide-cardBorder">
                    {recentes.map((c) => (
                      <li key={c.idContribuicao} className="flex items-center gap-3 py-3">
                        <span className="w-9 h-9 rounded-lg bg-soft text-primary flex items-center justify-center">
                          <i className={`ph ${iconeMeta(nomeMeta(c.idMeta))} text-lg`}></i>
                        </span>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{nomeMeta(c.idMeta)}</p>
                          <p className="text-xs text-textSecondary">{data(c.dtContribuicao)}</p>
                        </div>
                        <span className="text-sm font-semibold text-primary">+ {moeda(c.vlContribuicao)}</span>
                      </li>
                    ))}
                  </ul>
                )}
                <button onClick={() => setAba('contribuicoes')} className="mt-3 text-sm font-medium text-primary inline-flex items-center gap-1">
                  Ver todas as contribuições <i className="ph ph-caret-right"></i>
                </button>
              </section>
            </div>
          </div>
        </div>
      )}

      {aba === 'todas' && (
        <CrudPage<Meta>
          compacto
          titulo="Metas"
          rotuloSingular="Meta"
          feminino
          recurso={metasApi}
          campos={camposMeta}
          colunas={colunasMetas}
          chaveId="idMeta"
          escopoUsuario
          padrao={{ dtPrazo: hojeISO() }}
          aposMudar={carregar}
        />
      )}

      {aba === 'contribuicoes' && (
        <CrudPage<Contribuicao>
          compacto
          titulo="Contribuições"
          rotuloSingular="Contribuição"
          feminino
          recurso={contribuicoesApi}
          campos={[
            {
              nome: 'idMeta',
              rotulo: 'Meta',
              tipo: 'select',
              numerico: true,
              opcoes: metas.map((m) => ({ valor: String(m.idMeta), rotulo: m.nmMeta })),
            },
            ...camposContribuicao,
          ]}
          colunas={colunasContribuicoes}
          chaveId="idContribuicao"
          filtrar={(c) => idsMetas.has(c.idMeta)}
          padrao={{ dtContribuicao: hojeISO() }}
          aposMudar={carregar}
        />
      )}

      {formMeta && (
        <FormModal
          titulo={formMeta.item ? 'Editar meta' : 'Nova meta'}
          campos={camposMeta}
          valoresIniciais={formMeta.item ? { ...formMeta.item } : { dtPrazo: hojeISO() }}
          onSalvar={salvarMeta}
          onCancelar={() => setFormMeta(null)}
        />
      )}

      {contribuindo && (
        <FormModal
          titulo={`Contribuir para "${contribuindo.nmMeta}"`}
          campos={camposContribuicao}
          valoresIniciais={{ dtContribuicao: hojeISO() }}
          onSalvar={salvarContribuicao}
          onCancelar={() => setContribuindo(null)}
          rotuloSalvar="Contribuir"
        />
      )}

      {simulando && <SimuladorMeta meta={simulando} onFechar={() => setSimulando(null)} />}

      {excluindo && (
        <ConfirmDialog
          texto={`Deseja realmente excluir a meta "${excluindo.nmMeta}"? As contribuições dela também serão removidas.`}
          onConfirmar={excluirMeta}
          onCancelar={() => setExcluindo(null)}
        />
      )}
    </div>
  )
}

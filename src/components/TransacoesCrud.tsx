'use client'

import Link from 'next/link'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { contasApi, doUsuario, transacoesApi } from '../services/recursos'
import type { Campo, Categoria, Coluna, Conta, Transacao, TipoMovimento } from '../types'
import { criarCategoriasPadrao, iconeCategoria } from '../utils/categorias'
import { data, hojeISO, moeda, noPeriodo } from '../utils/format'
import Alert from './Alert'
import CrudPage from './CrudPage'
import SeletorMes from './SeletorMes'
import Tabs from './Tabs'

/*
 * CRUD de transações. Com tipoFixo (ex.: DESPESA, na tela de Gastos) só aparece esse tipo
 * e o formulário não pergunta o tipo; sem ele, a tela mostra um filtro Todas / Receitas / Despesas.
 */
interface TransacoesCrudProps {
  titulo: string
  subtitulo: string
  tipoFixo?: TipoMovimento
  aposMudar?: () => void
  compacto?: boolean // sem o título grande (quando a tela já tem o próprio cabeçalho)
  aoMudarPeriodo?: (mes: number, ano: number) => void // avisa a tela quando o usuário troca de mês
  aoAbrirCategorias?: () => void // se informado, o aviso de "falta categoria" chama isto em vez de ir para outra tela
}

const FORMA_VISTA = 'À vista'
const FORMA_PARCELADO = 'Parcelado'
const FORMA_FIXO = 'Fixo (todo mês)'
const APLICAR_ESTE = 'Só este lançamento'
const APLICAR_PROXIMOS = 'Este e os próximos meses'

// Converte as respostas do formulário no que a API espera
export function prepararDados(dados: Record<string, unknown>): Record<string, unknown> {
  const { forma, aplicarA, ...resto } = dados
  if (resto.idTransacao !== undefined) {
    // edição: só decide se a mudança vale também para os próximos meses
    return aplicarA === APLICAR_PROXIMOS ? { ...resto, __consulta: 'proximas=true' } : resto
  }
  if (forma === FORMA_FIXO) return { ...resto, nrParcelas: 1, flFixo: true }
  if (resto.tpTransacao !== 'DESPESA' || !forma || forma === FORMA_VISTA) return { ...resto, nrParcelas: 1, flFixo: false }
  const parcelas = Number(resto.nrParcelas)
  if (!Number.isInteger(parcelas) || parcelas < 2) throw new Error('Informe pelo menos 2 parcelas')
  return { ...resto, nrParcelas: parcelas, flFixo: false }
}

// Ao excluir uma parcela ou um gasto fixo, oferece apagar também os próximos meses
function opcaoExclusao(t: Transacao): string | null {
  if (t.flFixo) return 'Excluir também os próximos meses (encerra o gasto fixo)'
  if (t.nrParcelas > 1) return 'Excluir também as parcelas dos próximos meses'
  return null
}

export default function TransacoesCrud({ titulo, subtitulo, tipoFixo, aposMudar, compacto, aoAbrirCategorias, aoMudarPeriodo }: TransacoesCrudProps) {
  const { usuario } = useAuth()
  const idUsuario = usuario?.idUsuario
  const [contas, setContas] = useState<Conta[]>([])
  const [categorias, setCategorias] = useState<Categoria[]>([])
  const [pronto, setPronto] = useState(false)
  const [filtro, setFiltro] = useState('TODAS')
  const hoje = new Date()
  const [periodo, setPeriodo] = useState({ mes: hoje.getMonth() + 1, ano: hoje.getFullYear() })
  const [criandoPadrao, setCriandoPadrao] = useState(false)
  const [erroPadrao, setErroPadrao] = useState('')

  const carregarApoio = useCallback(() => {
    if (idUsuario === undefined) return Promise.resolve()
    return Promise.all([contasApi.listar(), doUsuario.categorias(idUsuario)])
      .then(([cs, cats]) => {
        setContas(cs.filter((c) => c.idUsuario === idUsuario))
        setCategorias(cats)
      })
      .catch(() => {
        // a própria lista de transações mostra o erro de conexão
      })
      .finally(() => setPronto(true))
  }, [idUsuario])

  useEffect(() => {
    carregarApoio()
  }, [carregarApoio])

  async function criarPadrao() {
    if (idUsuario === undefined) return
    setCriandoPadrao(true)
    setErroPadrao('')
    try {
      await criarCategoriasPadrao(idUsuario)
      await carregarApoio()
    } catch (e) {
      setErroPadrao(e instanceof Error ? e.message : 'Erro inesperado')
    } finally {
      setCriandoPadrao(false)
    }
  }

  const campos = useMemo<Campo[]>(() => {
    const lista: Campo[] = [
      { nome: 'dsTransacao', rotulo: 'Descrição' },
      { nome: 'vlTransacao', rotulo: 'Valor (R$)', tipo: 'number' },
    ]
    if (!tipoFixo) lista.push({ nome: 'tpTransacao', rotulo: 'Tipo', tipo: 'select', opcoes: ['RECEITA', 'DESPESA'] })
    lista.push(
      {
        nome: 'idCategoria',
        rotulo: 'Categoria',
        tipo: 'select',
        numerico: true,
        // só as categorias do mesmo tipo da transação
        opcoes: (valores) =>
          categorias
            .filter((c) => c.tpCategoria === (tipoFixo ?? valores.tpTransacao ?? c.tpCategoria))
            .map((c) => ({ valor: String(c.idCategoria), rotulo: c.nmCategoria })),
      },
      {
        nome: 'idConta',
        rotulo: 'Conta',
        tipo: 'select',
        numerico: true,
        opcoes: contas.map((c) => ({ valor: String(c.idConta), rotulo: c.nmConta })),
      },
      { nome: 'dtTransacao', rotulo: 'Data (da compra, ou da 1ª parcela)', tipo: 'date' },
    )
    // forma do gasto: só ao criar uma despesa (editar mexe numa ocorrência só)
    const ehDespesa = (v: Record<string, unknown>) => (tipoFixo ?? v.tpTransacao) === 'DESPESA'
    const podeRepetir = (v: Record<string, unknown>) => v.idTransacao === undefined
    lista.push(
      {
        nome: 'forma',
        rotulo: tipoFixo === 'DESPESA' ? 'Como foi o gasto?' : 'Como se repete?',
        tipo: 'select',
        opcoes: (v) => (ehDespesa(v) ? [FORMA_VISTA, FORMA_PARCELADO, FORMA_FIXO] : [FORMA_VISTA, FORMA_FIXO]),
        visivel: podeRepetir,
        dica: (v) =>
          v.forma === FORMA_FIXO
            ? 'O mesmo valor aparece todo mês a partir da data informada (ex.: Netflix, salário). O sistema mantém os próximos 12 meses lançados e renova sozinho.'
            : '',
      },
      {
        nome: 'nrParcelas',
        rotulo: 'Número de parcelas',
        tipo: 'number',
        passo: '1',
        min: 2,
        visivel: (v) => podeRepetir(v) && ehDespesa(v) && v.forma === FORMA_PARCELADO,
        dica: (v) => {
          const n = Number(v.nrParcelas)
          const total = Number(v.vlTransacao)
          return n >= 2 && total > 0
            ? `${n} parcelas de ${moeda(total / n)}, uma por mês a partir da data informada (o valor acima é o total).`
            : 'O valor informado acima é o total e será dividido igualmente entre as parcelas, uma por mês.'
        },
      },
    )
    lista.push({
      nome: 'aplicarA',
      rotulo: 'Aplicar a',
      tipo: 'select',
      opcoes: [APLICAR_ESTE, APLICAR_PROXIMOS],
      opcional: true,
      visivel: (v) => v.idTransacao !== undefined && Boolean(v.idGrupo),
      dica: () => 'Vale para o valor, a categoria e a conta. A data de cada mês não muda.',
    })
    return lista
  }, [categorias, contas, tipoFixo])

  const colunas = useMemo<Coluna<Transacao>[]>(() => {
    const nomeCategoria = (id: unknown) => categorias.find((c) => c.idCategoria === id)?.nmCategoria ?? '-'
    const nomeConta = (id: unknown) => contas.find((c) => c.idConta === id)?.nmConta ?? '-'
    return [
      { chave: 'idTransacao', rotulo: 'ID' },
      { chave: 'dsTransacao', rotulo: 'Descrição' },
      {
        chave: 'idCategoria',
        rotulo: 'Categoria',
        formatar: (id) => (
          <span className="inline-flex items-center gap-2">
            <i className={`ph ${iconeCategoria(nomeCategoria(id))} text-primary text-lg`}></i>
            {nomeCategoria(id)}
          </span>
        ),
      },
      { chave: 'idConta', rotulo: 'Conta', formatar: nomeConta },
      {
        chave: 'dtTransacao',
        rotulo: 'Data',
        formatar: (valor) => (
          <span className="inline-flex items-center gap-2 whitespace-nowrap">
            {data(valor)}
            {String(valor) > hojeISO() && (
              <span className="px-2 py-0.5 rounded-md text-xs font-medium bg-warning/15 text-warning">Prevista</span>
            )}
          </span>
        ),
      },
      {
        chave: 'nrParcela',
        rotulo: 'Tipo',
        formatar: (_, linha) => (linha.flFixo ? 'Fixo' : linha.nrParcelas > 1 ? `Parcela ${linha.nrParcela}/${linha.nrParcelas}` : 'À vista'),
      },
      {
        chave: 'vlTransacao',
        rotulo: 'Valor',
        formatar: (valor, linha) => (
          <span className={`font-semibold whitespace-nowrap ${linha.tpTransacao === 'RECEITA' ? 'text-primary' : 'text-error'}`}>
            {linha.tpTransacao === 'RECEITA' ? '+ ' : '- '}
            {moeda(valor)}
          </span>
        ),
      },
    ]
  }, [categorias, contas])

  if (!pronto) return <p className="text-textSecondary">Carregando...</p>

  // sem categoria do tipo que o formulário usa (em Gastos, só as de despesa)
  const semCategorias = !categorias.some((c) => !tipoFixo || c.tpCategoria === tipoFixo)

  return (
    <div>
      <div className="flex justify-end mb-4">
        <SeletorMes
          mes={periodo.mes}
          ano={periodo.ano}
          onChange={(mes, ano) => {
            setPeriodo({ mes, ano })
            aoMudarPeriodo?.(mes, ano)
          }}
        />
      </div>

      {erroPadrao && <Alert tipo="erro" onFechar={() => setErroPadrao('')}>{erroPadrao}</Alert>}

      {contas.length === 0 && (
        <div className="card p-4 mb-4 flex items-center gap-3 text-sm bg-warning/10 border-warning/30">
          <i className="ph ph-info text-xl text-warning"></i>
          <p>
            Você ainda não tem nenhuma conta. Cadastre uma em{' '}
            <Link href="/contas" className="font-semibold text-primary">Contas</Link> para registrar lançamentos.
          </p>
        </div>
      )}

      {semCategorias && (
        <div className="card p-4 mb-4 flex flex-wrap items-center gap-3 text-sm bg-warning/10 border-warning/30">
          <i className="ph ph-info text-xl text-warning"></i>
          <p className="flex-1">
            Você ainda não tem categorias (como lazer e gastos fixos), então não há o que escolher no formulário. Crie as
            padrão com um clique ou monte as suas na{' '}
            <Link href="/gastos?aba=categorias" onClick={aoAbrirCategorias} className="font-semibold text-primary">aba Categorias</Link> da tela de Gastos.
          </p>
          <button onClick={criarPadrao} disabled={criandoPadrao} className="btn-primary py-2">
            {criandoPadrao ? 'Criando...' : 'Criar categorias padrão'}
          </button>
        </div>
      )}

      {!tipoFixo && (
        <Tabs
          abas={[
            { id: 'TODAS', rotulo: 'Todas' },
            { id: 'RECEITA', rotulo: 'Receitas' },
            { id: 'DESPESA', rotulo: 'Despesas' },
          ]}
          ativa={filtro}
          onChange={setFiltro}
        />
      )}

      <CrudPage<Transacao>
        key={`${filtro}-${periodo.mes}-${periodo.ano}`}
        compacto={compacto}
        titulo={titulo}
        subtitulo={subtitulo}
        rotuloSingular={tipoFixo === 'DESPESA' ? 'Gasto' : 'Transação'}
        feminino={tipoFixo !== 'DESPESA'}
        recurso={transacoesApi}
        campos={campos}
        colunas={colunas}
        chaveId="idTransacao"
        escopoUsuario
        filtrar={(t) =>
          noPeriodo(t.dtTransacao, periodo.mes, periodo.ano) &&
          (tipoFixo ? t.tpTransacao === tipoFixo : filtro === 'TODAS' || t.tpTransacao === filtro)
        }
        valoresFixos={tipoFixo ? { tpTransacao: tipoFixo } : undefined}
        padrao={{ dtTransacao: hojeISO(), tpTransacao: tipoFixo ?? 'DESPESA', forma: FORMA_VISTA }}
        prepararDados={prepararDados}
        opcaoExclusao={opcaoExclusao}
        busca={(t) => `${categorias.find((c) => c.idCategoria === t.idCategoria)?.nmCategoria ?? ""} ${contas.find((c) => c.idConta === t.idConta)?.nmConta ?? ""}`}
        aposMudar={aposMudar}
      />
    </div>
  )
}

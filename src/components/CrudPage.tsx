'use client'

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import type { Recurso } from '../services/recursos'
import type { Campo, Coluna } from '../types'
import { lerCampo } from '../utils/registro'
import { compararValores, normalizar, paginar, textoDaLinha } from '../utils/tabela'
import Alert from './Alert'
import ConfirmDialog from './ConfirmDialog'
import DataTable, { type Ordem } from './DataTable'
import FormModal from './FormModal'
import { inputClass } from './FormField'
import PageHeader from './PageHeader'

const POR_PAGINA = 10
const PRAZO_DESFAZER = 6000 // milissegundos para o usuário desfazer uma exclusão

/*
 * Página de CRUD completa (consultar, inserir, atualizar e remover) para um controller do backend.
 *  - recurso: chamadas da API (services/recursos.ts); campos: formulário; colunas: tabela
 *  - escopoUsuario: se true, mostra e grava só os registros do usuário logado (campo idUsuario)
 *  - filtrar: filtro extra sobre a lista (ex.: só despesas)
 *  - busca: texto extra pesquisável de cada linha (ex.: nome da categoria), além dos valores do registro
 *  - valoresFixos: campos enviados sempre com o mesmo valor (ex.: tpTransacao = DESPESA)
 *  - compacto: sem o título grande (para usar dentro de abas)
 *  - aposExcluir: função opcional chamada depois de excluir um item
 * A tabela tem busca por texto, ordenação pelo título da coluna e paginação. Excluir pode ser desfeito por 6 segundos.
 */
interface CrudPageProps<T extends object> {
  titulo: string
  subtitulo?: string
  rotuloSingular: string
  feminino?: boolean // concordância das mensagens: "criada" ou "criado"
  recurso: Recurso<T>
  campos: Campo[]
  colunas: Coluna<T>[]
  chaveId: keyof T & string
  escopoUsuario?: boolean
  filtrar?: (item: T) => boolean
  busca?: (item: T) => string
  valoresFixos?: Record<string, unknown>
  compacto?: boolean
  vazio?: ReactNode // mostrado no lugar da tabela quando não há registros
  padrao?: Record<string, unknown> // valores já preenchidos no formulário de novo registro
  aposMudar?: () => void // chamada depois de criar, atualizar ou excluir
  aposExcluir?: (item: T) => void
  opcaoExclusao?: (item: T) => string | null // texto de uma caixa "apagar também os próximos" (ou null se não se aplica)
  prepararDados?: (dados: Record<string, unknown>) => Record<string, unknown> // ajusta o que vai para a API antes de salvar (pode lançar Error para recusar)
}

interface Pendente<T> {
  item: T
  proximas: boolean
  timer: ReturnType<typeof setTimeout>
}

export default function CrudPage<T extends object>({
  titulo,
  subtitulo,
  rotuloSingular,
  feminino = false,
  recurso,
  campos,
  colunas,
  chaveId,
  escopoUsuario = false,
  filtrar,
  busca,
  valoresFixos,
  compacto = false,
  vazio,
  padrao,
  aposMudar,
  aposExcluir,
  prepararDados,
  opcaoExclusao,
}: CrudPageProps<T>) {
  const { usuario } = useAuth()
  const { avisar } = useToast()
  const idUsuario = usuario?.idUsuario

  const [itens, setItens] = useState<T[]>([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')
  const [formulario, setFormulario] = useState<{ item: T | null } | null>(null) // null = fechado
  const [excluindo, setExcluindo] = useState<T | null>(null)
  const [apagarProximas, setApagarProximas] = useState(false)
  const [textoBusca, setTextoBusca] = useState('')
  const [ordem, setOrdem] = useState<Ordem | null>(null)
  const [pagina, setPagina] = useState(0)
  const [ocultos, setOcultos] = useState<Set<number>>(new Set()) // excluídos que ainda podem ser desfeitos

  // o filtro costuma ser criado a cada renderização da página; a ref evita recarregar a lista sem necessidade
  const filtrarRef = useRef(filtrar)
  filtrarRef.current = filtrar
  const buscaRef = useRef(busca)
  buscaRef.current = busca
  const pendentes = useRef(new Map<number, Pendente<T>>())

  const sufixo = feminino ? 'a' : 'o'
  const idDe = (item: T) => Number(lerCampo(item, chaveId))

  const doUsuario = useCallback(
    (lista: T[]) => {
      const meus = escopoUsuario ? lista.filter((i) => lerCampo(i, 'idUsuario') === idUsuario) : lista
      return filtrarRef.current ? meus.filter(filtrarRef.current) : meus
    },
    [escopoUsuario, idUsuario],
  )

  const carregar = useCallback(async () => {
    setCarregando(true)
    setErro('')
    try {
      setItens(doUsuario(await recurso.listar()))
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Erro inesperado')
    } finally {
      setCarregando(false)
    }
  }, [recurso, doUsuario])

  useEffect(() => {
    carregar()
  }, [carregar])

  // ao sair da tela, as exclusões que ainda esperavam o "desfazer" são feitas na hora
  useEffect(() => {
    const aguardando = pendentes.current
    return () => {
      aguardando.forEach((p, id) => {
        clearTimeout(p.timer)
        void recurso.remover(id, p.proximas ? 'proximas=true' : undefined).catch(() => undefined)
      })
    }
  }, [recurso])

  // busca por texto, depois ordenação; a página volta ao início quando algo muda
  const visiveis = useMemo(() => {
    const termo = normalizar(textoBusca.trim())
    let lista = itens.filter((i) => !ocultos.has(Number(lerCampo(i, chaveId))))
    if (termo) lista = lista.filter((i) => textoDaLinha(i, buscaRef.current?.(i)).includes(termo))
    if (ordem) {
      const sentido = ordem.asc ? 1 : -1
      lista = [...lista].sort((a, b) => sentido * compararValores(lerCampo(a, ordem.chave), lerCampo(b, ordem.chave)))
    }
    return lista
  }, [itens, ocultos, textoBusca, ordem, chaveId])

  useEffect(() => setPagina(0), [textoBusca, ordem])

  const totalPaginas = Math.max(1, Math.ceil(visiveis.length / POR_PAGINA))
  const paginaAtual = Math.min(pagina, totalPaginas - 1)

  function ordenarPor(chave: string) {
    setOrdem((atual) => (atual?.chave === chave ? (atual.asc ? { chave, asc: false } : null) : { chave, asc: true }))
  }

  async function salvar(valores: Record<string, unknown>) {
    let dados: Record<string, unknown> = { ...valores, ...valoresFixos }
    campos
      .filter((c) => (c.tipo === 'number' || c.numerico) && dados[c.nome] !== undefined && dados[c.nome] !== '')
      .forEach((c) => (dados[c.nome] = Number(dados[c.nome])))
    if (escopoUsuario) dados.idUsuario = idUsuario
    if (prepararDados) dados = prepararDados(dados)

    const editando = formulario?.item
    if (editando) {
      // prepararDados pode pedir parâmetros extras na URL pelo campo especial __consulta (ex.: "proximas=true")
      const { __consulta: consulta, ...corpo } = dados
      await recurso.atualizar(idDe(editando), corpo as unknown as Partial<T>, consulta as string | undefined)
      avisar(`${rotuloSingular} atualizad${sufixo} com sucesso`)
    } else {
      await recurso.criar(dados as unknown as Partial<T>)
      avisar(`${rotuloSingular} criad${sufixo} com sucesso`)
    }
    setFormulario(null)
    aposMudar?.()
    carregar()
  }

  async function efetivarExclusao(item: T, proximas: boolean) {
    const id = idDe(item)
    pendentes.current.delete(id)
    try {
      await recurso.remover(id, proximas ? 'proximas=true' : undefined)
      aposExcluir?.(item)
      aposMudar?.()
    } catch (e) {
      avisar(e instanceof Error ? e.message : 'Erro inesperado', { tipo: 'erro' })
    }
    setOcultos((atual) => {
      const novo = new Set(atual)
      novo.delete(id)
      return novo
    })
    carregar()
  }

  // some da lista na hora; a exclusão de verdade só acontece depois do prazo de desfazer
  function excluir() {
    const item = excluindo
    if (!item) return
    setExcluindo(null)
    const id = idDe(item)
    const proximas = Boolean(apagarProximas && opcaoExclusao?.(item))
    setOcultos((atual) => new Set(atual).add(id))
    const timer = setTimeout(() => efetivarExclusao(item, proximas), PRAZO_DESFAZER)
    pendentes.current.set(id, { item, proximas, timer })
    avisar(`${rotuloSingular} excluíd${sufixo}`, {
      duracao: PRAZO_DESFAZER,
      acao: {
        rotulo: 'Desfazer',
        onClick: () => {
          clearTimeout(timer)
          pendentes.current.delete(id)
          setOcultos((atual) => {
            const novo = new Set(atual)
            novo.delete(id)
            return novo
          })
        },
      },
    })
  }

  const botaoNovo = (
    <button onClick={() => setFormulario({ item: null })} className="btn-primary">
      <i className="ph ph-plus text-xl"></i>
      <span>{feminino ? 'Nova' : 'Novo'} {rotuloSingular.toLowerCase()}</span>
    </button>
  )

  return (
    <section>
      {!compacto && (
        <PageHeader titulo={titulo} subtitulo={subtitulo}>
          {botaoNovo}
        </PageHeader>
      )}

      {erro && <Alert tipo="erro" onFechar={() => setErro('')}>{erro}</Alert>}

      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="relative w-full max-w-md">
          <i className="ph ph-magnifying-glass absolute left-4 top-1/2 -translate-y-1/2 text-xl text-textSecondary"></i>
          <input
            className={`${inputClass} pl-12`}
            type="search"
            placeholder="Buscar (descrição, nome, categoria, valor...)"
            aria-label="Buscar"
            value={textoBusca}
            onChange={(e) => setTextoBusca(e.target.value)}
          />
        </div>
        {compacto && botaoNovo}
      </div>

      {carregando ? (
        <p className="text-textSecondary">Carregando...</p>
      ) : itens.length === 0 && vazio ? (
        vazio
      ) : (
        <>
          <DataTable
            colunas={colunas}
            linhas={paginar(visiveis, paginaAtual, POR_PAGINA)}
            chaveId={chaveId}
            ordem={ordem}
            onOrdenar={ordenarPor}
            onEditar={(item) => setFormulario({ item })}
            onExcluir={(item) => {
              setApagarProximas(false)
              setExcluindo(item)
            }}
          />
          {visiveis.length > POR_PAGINA && (
            <div className="flex items-center justify-between mt-4 text-sm text-textSecondary">
              <span>
                Mostrando {paginaAtual * POR_PAGINA + 1}-{Math.min(visiveis.length, (paginaAtual + 1) * POR_PAGINA)} de {visiveis.length}
              </span>
              <div className="flex items-center gap-2">
                <button onClick={() => setPagina(paginaAtual - 1)} disabled={paginaAtual === 0} className="btn-outline py-1.5 px-3" aria-label="Página anterior">
                  <i className="ph ph-caret-left"></i>
                </button>
                <span>
                  {paginaAtual + 1} / {totalPaginas}
                </span>
                <button onClick={() => setPagina(paginaAtual + 1)} disabled={paginaAtual >= totalPaginas - 1} className="btn-outline py-1.5 px-3" aria-label="Próxima página">
                  <i className="ph ph-caret-right"></i>
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {formulario && (
        <FormModal
          titulo={formulario.item ? `Editar ${rotuloSingular.toLowerCase()}` : `Nov${sufixo} ${rotuloSingular.toLowerCase()}`}
          campos={campos}
          valoresIniciais={formulario.item ? { ...(formulario.item as Record<string, unknown>) } : { ...padrao }}
          onSalvar={salvar}
          onCancelar={() => setFormulario(null)}
        />
      )}

      {excluindo && (
        <ConfirmDialog
          texto={`Deseja realmente excluir ${rotuloSingular.toLowerCase()} de ID ${String(lerCampo(excluindo, chaveId))}? Você poderá desfazer por alguns segundos.`}
          onConfirmar={excluir}
          onCancelar={() => setExcluindo(null)}
          opcao={
            opcaoExclusao?.(excluindo)
              ? { rotulo: opcaoExclusao(excluindo) as string, marcada: apagarProximas, onChange: setApagarProximas }
              : undefined
          }
        />
      )}
    </section>
  )
}

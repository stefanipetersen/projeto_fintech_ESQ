'use client'

import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { useAuth } from '../context/AuthContext'
import type { Recurso } from '../services/recursos'
import type { Campo, Coluna } from '../types'
import { lerCampo } from '../utils/registro'
import Alert from './Alert'
import ConfirmDialog from './ConfirmDialog'
import DataTable from './DataTable'
import FormModal from './FormModal'
import { inputClass } from './FormField'
import PageHeader from './PageHeader'

/*
 * Página de CRUD completa (consultar, inserir, atualizar e remover) para um controller do backend.
 *  - recurso: chamadas da API (services/recursos.ts); campos: formulário; colunas: tabela
 *  - escopoUsuario: se true, mostra e grava só os registros do usuário logado (campo idUsuario)
 *  - aposExcluir: função opcional chamada depois de excluir um item
 */
interface CrudPageProps<T extends object> {
  titulo: string
  subtitulo: string
  rotuloSingular: string
  recurso: Recurso<T>
  campos: Campo[]
  colunas: Coluna<T>[]
  chaveId: keyof T & string
  escopoUsuario?: boolean
  aposExcluir?: (item: T) => void
}

export default function CrudPage<T extends object>({
  titulo,
  subtitulo,
  rotuloSingular,
  recurso,
  campos,
  colunas,
  chaveId,
  escopoUsuario = false,
  aposExcluir,
}: CrudPageProps<T>) {
  const { usuario } = useAuth()
  const idUsuario = usuario?.idUsuario

  const [itens, setItens] = useState<T[]>([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')
  const [sucesso, setSucesso] = useState('')
  const [formulario, setFormulario] = useState<{ item: T | null } | null>(null) // null = fechado
  const [excluindo, setExcluindo] = useState<T | null>(null)
  const [buscaId, setBuscaId] = useState('')

  const doUsuario = useCallback(
    (lista: T[]) => (escopoUsuario ? lista.filter((i) => lerCampo(i, 'idUsuario') === idUsuario) : lista),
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

  async function buscarPorId(evento: FormEvent) {
    evento.preventDefault()
    if (!buscaId.trim()) return carregar()
    setErro('')
    setSucesso('')
    try {
      const encontrado = doUsuario([await recurso.buscar(buscaId.trim())])
      if (encontrado.length === 0) throw new Error(`${rotuloSingular} não encontrado(a)`)
      setItens(encontrado)
    } catch (e) {
      setItens([])
      setErro(e instanceof Error ? e.message : 'Erro inesperado')
    }
  }

  async function salvar(valores: Record<string, unknown>) {
    const dados: Record<string, unknown> = { ...valores }
    campos.filter((c) => c.tipo === 'number').forEach((c) => (dados[c.nome] = Number(dados[c.nome])))
    if (escopoUsuario) dados.idUsuario = idUsuario

    const editando = formulario?.item
    if (editando) {
      await recurso.atualizar(Number(lerCampo(editando, chaveId)), dados as unknown as Partial<T>)
      setSucesso(`${rotuloSingular} atualizado(a) com sucesso`)
    } else {
      await recurso.criar(dados as unknown as Partial<T>)
      setSucesso(`${rotuloSingular} criado(a) com sucesso`)
    }
    setFormulario(null)
    setBuscaId('')
    carregar()
  }

  async function excluir() {
    const item = excluindo
    if (!item) return
    setExcluindo(null)
    setErro('')
    try {
      const resposta = await recurso.remover(Number(lerCampo(item, chaveId)))
      setSucesso(resposta?.mensagem ?? `${rotuloSingular} deletado(a) com sucesso`)
      aposExcluir?.(item)
      carregar()
    } catch (e) {
      setSucesso('')
      setErro(e instanceof Error ? e.message : 'Erro inesperado')
    }
  }

  return (
    <section>
      <PageHeader titulo={titulo} subtitulo={subtitulo}>
        <button
          onClick={() => {
            setSucesso('')
            setFormulario({ item: null })
          }}
          className="flex items-center gap-2 bg-primary text-background font-bold py-3 px-6 rounded-xl transition-all shadow-[0_0_20px_rgba(0,240,255,0.4)] hover:bg-white"
        >
          <i className="ph ph-plus-circle text-xl"></i>
          <span>Novo</span>
        </button>
      </PageHeader>

      {sucesso && <Alert tipo="sucesso" onFechar={() => setSucesso('')}>{sucesso}</Alert>}
      {erro && <Alert tipo="erro" onFechar={() => setErro('')}>{erro}</Alert>}

      <form onSubmit={buscarPorId} className="flex gap-3 mb-6 max-w-md">
        <input
          className={inputClass}
          type="number"
          min="1"
          placeholder="Buscar por ID (vazio lista todos)"
          value={buscaId}
          onChange={(e) => setBuscaId(e.target.value)}
        />
        <button type="submit" className="px-5 rounded-xl glass text-primary hover:border-primary/50 transition-all">
          <i className="ph ph-magnifying-glass text-xl"></i>
        </button>
      </form>

      {carregando ? (
        <p className="text-textSecondary">Carregando...</p>
      ) : (
        <DataTable
          colunas={colunas}
          linhas={itens}
          chaveId={chaveId}
          onEditar={(item) => {
            setSucesso('')
            setFormulario({ item })
          }}
          onExcluir={setExcluindo}
        />
      )}

      {formulario && (
        <FormModal
          titulo={formulario.item ? `Editar ${rotuloSingular}` : `Novo(a) ${rotuloSingular}`}
          campos={campos}
          valoresIniciais={formulario.item ? { ...(formulario.item as Record<string, unknown>) } : {}}
          onSalvar={salvar}
          onCancelar={() => setFormulario(null)}
        />
      )}

      {excluindo && (
        <ConfirmDialog
          texto={`Deseja realmente excluir ${rotuloSingular} de ID ${String(lerCampo(excluindo, chaveId))}?`}
          onConfirmar={excluir}
          onCancelar={() => setExcluindo(null)}
        />
      )}
    </section>
  )
}

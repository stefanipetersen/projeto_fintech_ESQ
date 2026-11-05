'use client'

import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { categoriasApi } from '../services/recursos'
import type { Campo, Categoria, Coluna } from '../types'
import { criarCategoriasPadrao, iconeCategoria } from '../utils/categorias'
import { moeda } from '../utils/format'
import Alert from './Alert'
import CrudPage from './CrudPage'

const campos: Campo[] = [
  { nome: 'nmCategoria', rotulo: 'Nome da categoria' },
  { nome: 'tpCategoria', rotulo: 'Tipo', tipo: 'select', opcoes: ['DESPESA', 'RECEITA'] },
  {
    nome: 'vlLimite',
    rotulo: 'Limite mensal (R$, opcional)',
    tipo: 'number',
    opcional: true,
    visivel: (v) => v.tpCategoria !== 'RECEITA',
    dica: () => 'Quando os gastos da categoria chegarem a 80% do limite, o Início avisa.',
  },
  { nome: 'cdCor', rotulo: 'Cor nos gráficos', tipo: 'color', opcional: true },
]

// limite vazio vai como nulo, e receita nunca tem limite
function prepararDados(dados: Record<string, unknown>): Record<string, unknown> {
  const semLimite = dados.vlLimite === '' || dados.vlLimite === undefined || dados.tpCategoria === 'RECEITA'
  return { ...dados, vlLimite: semLimite ? null : dados.vlLimite }
}

const colunas: Coluna<Categoria>[] = [
  { chave: 'idCategoria', rotulo: 'ID' },
  {
    chave: 'nmCategoria',
    rotulo: 'Nome',
    formatar: (nome, linha) => (
      <span className="inline-flex items-center gap-2">
        <span className="w-3 h-3 rounded-full" style={{ background: linha.cdCor || '#2FB344' }} />
        <i className={`ph ${iconeCategoria(String(nome))} text-primary text-lg`}></i>
        {String(nome)}
      </span>
    ),
  },
  {
    chave: 'vlLimite',
    rotulo: 'Limite mensal',
    formatar: (v) => (v ? moeda(v) : '-'),
  },
  {
    chave: 'tpCategoria',
    rotulo: 'Tipo',
    formatar: (tipo) => (
      <span className={`px-2.5 py-1 rounded-md text-xs font-medium ${tipo === 'RECEITA' ? 'bg-soft text-primary' : 'bg-error/10 text-error'}`}>
        {tipo === 'RECEITA' ? 'Receita' : 'Despesa'}
      </span>
    ),
  },
]

// Categorias dos gastos (lazer, gastos fixos...) e das receitas; é a aba "Categorias" da tela de Gastos
export default function CategoriasCrud() {
  const { usuario } = useAuth()
  const [versao, setVersao] = useState(0) // muda para a lista recarregar depois de criar as categorias padrão
  const [criando, setCriando] = useState(false)
  const [erro, setErro] = useState('')

  async function criarPadrao() {
    if (!usuario) return
    setCriando(true)
    setErro('')
    try {
      await criarCategoriasPadrao(usuario.idUsuario)
      setVersao((v) => v + 1)
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Erro inesperado')
    } finally {
      setCriando(false)
    }
  }

  return (
    <>
      {erro && <Alert tipo="erro" onFechar={() => setErro('')}>{erro}</Alert>}
      <CrudPage<Categoria>
        key={versao}
        compacto
        titulo="Categorias"
        rotuloSingular="Categoria"
        feminino
        recurso={categoriasApi}
        campos={campos}
        colunas={colunas}
        chaveId="idCategoria"
        escopoUsuario
        padrao={{ tpCategoria: 'DESPESA', cdCor: '#2FB344' }}
        prepararDados={prepararDados}
        vazio={
          <div className="card p-8 text-center space-y-4">
            <p className="text-textSecondary">Você ainda não tem categorias.</p>
            <button onClick={criarPadrao} disabled={criando} className="btn-primary">
              {criando ? 'Criando...' : 'Criar categorias padrão'}
            </button>
          </div>
        }
      />
    </>
  )
}

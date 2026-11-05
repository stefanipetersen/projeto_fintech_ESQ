'use client'

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { configuracoesApi, doUsuario } from '../services/recursos'
import type { Configuracao } from '../types'
import { definirFormatacao } from '../utils/format'
import { useAuth } from './AuthContext'

type Preferencias = Omit<Configuracao, 'idConfiguracao' | 'idUsuario'>

const PADRAO: Preferencias = {
  cdMoeda: 'BRL',
  cdFormatoData: 'DD/MM/AAAA',
  flTemaClaro: true,
  flResumoEmail: true,
  flDicas: true,
}

interface PreferenciasValor {
  preferencias: Preferencias
  pronto: boolean // false enquanto as configurações do usuário estão sendo buscadas
  versao: number // muda quando moeda ou formato de data mudam, para as telas se redesenharem
  salvar: (mudancas: Partial<Preferencias>) => Promise<void>
}

const PreferenciasContext = createContext<PreferenciasValor | null>(null)
const CHAVE_TEMA = 'esq.tema'

function aplicarTema(claro: boolean) {
  document.documentElement.classList.toggle('dark', !claro)
  try {
    localStorage.setItem(CHAVE_TEMA, claro ? 'claro' : 'escuro')
  } catch {
    // sem localStorage o tema só vale até recarregar
  }
}

export function PreferenciasProvider({ children }: { children: ReactNode }) {
  const { usuario } = useAuth()
  const idUsuario = usuario?.idUsuario
  const [config, setConfig] = useState<Configuracao | null>(null)
  const [preferencias, setPreferencias] = useState<Preferencias>(PADRAO)
  const [pronto, setPronto] = useState(false)
  const [versao, setVersao] = useState(0)

  // evita o "pisca" de tema na tela de login: usa o último tema salvo no navegador
  useEffect(() => {
    try {
      if (localStorage.getItem(CHAVE_TEMA) === 'escuro') document.documentElement.classList.add('dark')
    } catch {
      // sem localStorage fica no tema claro
    }
  }, [])

  // ao logar, busca as configurações do usuário (e cria as padrão na primeira vez)
  useEffect(() => {
    if (idUsuario === undefined) {
      setConfig(null)
      setPronto(false)
      return
    }
    let ativo = true
    doUsuario
      .configuracoes(idUsuario)
      .then(async (lista) => lista[0] ?? configuracoesApi.criar({ ...PADRAO, idUsuario }))
      .then((encontrada) => {
        if (ativo) setConfig(encontrada)
      })
      .catch(() => {
        // sem backend o app continua com as preferências padrão
      })
      .finally(() => {
        if (ativo) setPronto(true)
      })
    return () => {
      ativo = false
    }
  }, [idUsuario])

  useEffect(() => {
    const atual = config ?? PADRAO
    definirFormatacao(atual.cdMoeda, atual.cdFormatoData)
    aplicarTema(atual.flTemaClaro)
    setPreferencias({
      cdMoeda: atual.cdMoeda,
      cdFormatoData: atual.cdFormatoData,
      flTemaClaro: atual.flTemaClaro,
      flResumoEmail: atual.flResumoEmail,
      flDicas: atual.flDicas,
    })
  }, [config])

  const salvar = useCallback(
    async (mudancas: Partial<Preferencias>) => {
      if (!config) return
      const atualizada = await configuracoesApi.atualizar(config.idConfiguracao, { ...config, ...mudancas })
      if (atualizada.cdMoeda !== config.cdMoeda || atualizada.cdFormatoData !== config.cdFormatoData)
        setVersao((v) => v + 1)
      setConfig(atualizada)
    },
    [config],
  )

  return (
    <PreferenciasContext.Provider value={{ preferencias, pronto, versao, salvar }}>
      {children}
    </PreferenciasContext.Provider>
  )
}

export function usePreferencias(): PreferenciasValor {
  const contexto = useContext(PreferenciasContext)
  if (!contexto) throw new Error('usePreferencias precisa estar dentro do PreferenciasProvider')
  return contexto
}

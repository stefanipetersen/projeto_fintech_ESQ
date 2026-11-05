'use client'

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { authApi } from '../services/recursos'
import type { Usuario } from '../types'

interface AuthContextValor {
  usuario: Usuario | null
  carregado: boolean // false até lermos o localStorage no navegador
  login: (email: string, senha: string) => Promise<void>
  logout: () => void
  atualizarUsuario: (atualizado: Usuario) => void // depois de editar o perfil
}

const AuthContext = createContext<AuthContextValor | null>(null)
const CHAVE = 'esq.usuario'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(null)
  const [carregado, setCarregado] = useState(false)

  useEffect(() => {
    try {
      const salvo = localStorage.getItem(CHAVE)
      if (salvo) setUsuario(JSON.parse(salvo) as Usuario)
    } catch {
      localStorage.removeItem(CHAVE)
    }
    setCarregado(true)
  }, [])

  async function login(email: string, senha: string) {
    const logado = await authApi.login(email, senha)
    localStorage.setItem(CHAVE, JSON.stringify(logado))
    setUsuario(logado)
  }

  function logout() {
    localStorage.removeItem(CHAVE)
    setUsuario(null)
  }

  function atualizarUsuario(atualizado: Usuario) {
    localStorage.setItem(CHAVE, JSON.stringify(atualizado))
    setUsuario(atualizado)
  }

  return (
    <AuthContext.Provider value={{ usuario, carregado, login, logout, atualizarUsuario }}>{children}</AuthContext.Provider>
  )
}

// hook para qualquer componente acessar o usuário logado
export function useAuth(): AuthContextValor {
  const contexto = useContext(AuthContext)
  if (!contexto) throw new Error('useAuth precisa estar dentro do AuthProvider')
  return contexto
}

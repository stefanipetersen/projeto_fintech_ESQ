'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState, type FormEvent } from 'react'
import Alert from '../../components/Alert'
import { inputClass } from '../../components/FormField'
import { useAuth } from '../../context/AuthContext'

export default function LoginPage() {
  const { usuario, login } = useAuth()
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState('')
  const [carregando, setCarregando] = useState(false)
  const [cadastrado, setCadastrado] = useState(false)

  useEffect(() => {
    // a tela de cadastro redireciona para /login?cadastro=ok
    setCadastrado(new URLSearchParams(window.location.search).get('cadastro') === 'ok')
  }, [])

  useEffect(() => {
    if (usuario) router.replace('/')
  }, [usuario, router])

  async function entrar(evento: FormEvent) {
    evento.preventDefault()
    setErro('')
    setCarregando(true)
    try {
      await login(email, senha)
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Erro inesperado')
      setCarregando(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <form onSubmit={entrar} className="glass rounded-2xl p-10 w-full max-w-md space-y-6">
        <h1 className="text-5xl font-bold tracking-widest uppercase text-center">
          ESQ<span className="text-primary">.</span>
        </h1>
        <p className="text-center text-textSecondary">Entre na sua conta</p>

        {cadastrado && <Alert tipo="sucesso">Cadastro realizado com sucesso! Faça login.</Alert>}
        {erro && <Alert tipo="erro">{erro}</Alert>}

        <label className="block">
          <span className="block text-sm text-textSecondary mb-2">E-mail</span>
          <input className={inputClass} type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label className="block">
          <span className="block text-sm text-textSecondary mb-2">Senha</span>
          <input className={inputClass} type="password" required value={senha} onChange={(e) => setSenha(e.target.value)} />
        </label>

        <button
          type="submit"
          disabled={carregando}
          className="w-full py-3 rounded-xl bg-primary text-background font-bold hover:bg-white transition-all disabled:opacity-50"
        >
          {carregando ? 'Entrando...' : 'Entrar'}
        </button>

        <p className="text-center text-textSecondary text-sm">
          Ainda não tem conta?{' '}
          <Link href="/cadastro" className="text-primary hover:underline">Cadastre-se</Link>
        </p>
      </form>
    </div>
  )
}

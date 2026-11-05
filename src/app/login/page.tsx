'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState, type FormEvent } from 'react'
import Alert from '../../components/Alert'
import AuthInput from '../../components/AuthInput'
import AuthLayout from '../../components/AuthLayout'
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
    <AuthLayout aba="entrar" titulo="Bem-vindo de volta!" subtitulo="Entre para acompanhar as suas finanças.">
      <form onSubmit={entrar} className="space-y-4">
        {cadastrado && <Alert tipo="sucesso">Cadastro realizado com sucesso! Faça login.</Alert>}
        {erro && <Alert tipo="erro">{erro}</Alert>}

        <AuthInput icone="ph-envelope-simple" type="email" placeholder="E-mail" autoComplete="email" value={email} onChange={setEmail} />
        <AuthInput icone="ph-lock-simple" type="password" placeholder="Senha" autoComplete="current-password" value={senha} onChange={setSenha} />

        <button type="submit" disabled={carregando} className="btn bg-primaryDark text-white w-full py-3.5 justify-between px-6 hover:opacity-90">
          <span className="flex-1 text-center">{carregando ? 'Entrando...' : 'Entrar'}</span>
          <i className="ph ph-arrow-right text-xl"></i>
        </button>
      </form>


      <p className="text-center text-textSecondary text-sm mt-6">
        Ainda não tem conta?{' '}
        <Link href="/cadastro" className="text-primaryDark font-medium hover:underline">
          Criar conta
        </Link>
      </p>
    </AuthLayout>
  )
}

'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState, type FormEvent } from 'react'
import Alert from '../../components/Alert'
import AuthInput from '../../components/AuthInput'
import AuthLayout from '../../components/AuthLayout'
import { usuariosApi } from '../../services/recursos'

export default function CadastroPage() {
  const router = useRouter()
  const [form, setForm] = useState({ nmUsuario: '', dsEmail: '', hashSenha: '', confirmacao: '' })
  const [aceitou, setAceitou] = useState(false)
  const [erro, setErro] = useState('')
  const [carregando, setCarregando] = useState(false)

  function alterar(campo: keyof typeof form) {
    return (valor: string) => setForm((atual) => ({ ...atual, [campo]: valor }))
  }

  async function cadastrar(evento: FormEvent) {
    evento.preventDefault()
    setErro('')
    if (form.hashSenha !== form.confirmacao) {
      setErro('As senhas não coincidem')
      return
    }
    if (!aceitou) {
      setErro('Aceite os Termos de Uso e a Política de Privacidade para continuar')
      return
    }
    setCarregando(true)
    try {
      await usuariosApi.criar({ nmUsuario: form.nmUsuario, dsEmail: form.dsEmail, hashSenha: form.hashSenha })
      router.push('/login?cadastro=ok')
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Erro inesperado')
      setCarregando(false)
    }
  }

  return (
    <AuthLayout aba="cadastrar" titulo="Vamos criar sua conta" subtitulo="É rápido, fácil e seguro.">
      <form onSubmit={cadastrar} className="space-y-4">
        {erro && <Alert tipo="erro">{erro}</Alert>}

        <AuthInput icone="ph-user" placeholder="Nome completo" autoComplete="name" value={form.nmUsuario} onChange={alterar('nmUsuario')} />
        <AuthInput icone="ph-envelope-simple" type="email" placeholder="E-mail" autoComplete="email" value={form.dsEmail} onChange={alterar('dsEmail')} />
        <AuthInput icone="ph-lock-simple" type="password" placeholder="Senha" autoComplete="new-password" value={form.hashSenha} onChange={alterar('hashSenha')} />
        <AuthInput icone="ph-lock-simple" type="password" placeholder="Confirmar senha" autoComplete="new-password" value={form.confirmacao} onChange={alterar('confirmacao')} />

        <label className="flex items-center gap-3 text-sm text-textSecondary">
          <input type="checkbox" checked={aceitou} onChange={(e) => setAceitou(e.target.checked)} className="w-4 h-4 accent-primaryDark" />
          <span>
            Li e aceito os <span className="text-primaryDark">Termos de Uso</span> e a{' '}
            <span className="text-primaryDark">Política de Privacidade</span>.
          </span>
        </label>

        <button type="submit" disabled={carregando} className="btn bg-primaryDark text-white w-full py-3.5 justify-between px-6 hover:opacity-90">
          <span className="flex-1 text-center">{carregando ? 'Criando...' : 'Criar conta'}</span>
          <i className="ph ph-arrow-right text-xl"></i>
        </button>
      </form>


      <p className="text-center text-textSecondary text-sm mt-6">
        Já tem uma conta?{' '}
        <Link href="/login" className="text-primaryDark font-medium hover:underline">
          Entrar
        </Link>
      </p>
    </AuthLayout>
  )
}

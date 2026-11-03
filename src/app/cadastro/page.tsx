'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState, type FormEvent } from 'react'
import Alert from '../../components/Alert'
import { inputClass } from '../../components/FormField'
import { usuariosApi } from '../../services/recursos'

export default function CadastroPage() {
  const router = useRouter()
  const [form, setForm] = useState({ nmUsuario: '', dsEmail: '', hashSenha: '' })
  const [erro, setErro] = useState('')
  const [carregando, setCarregando] = useState(false)

  function alterar(campo: string, valor: string) {
    setForm((atual) => ({ ...atual, [campo]: valor }))
  }

  async function cadastrar(evento: FormEvent) {
    evento.preventDefault()
    setErro('')
    setCarregando(true)
    try {
      await usuariosApi.criar(form)
      router.push('/login?cadastro=ok')
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Erro inesperado')
      setCarregando(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <form onSubmit={cadastrar} className="glass rounded-2xl p-10 w-full max-w-md space-y-6">
        <h1 className="text-5xl font-bold tracking-widest uppercase text-center">
          ESQ<span className="text-primary">.</span>
        </h1>
        <p className="text-center text-textSecondary">Crie a sua conta</p>

        {erro && <Alert tipo="erro">{erro}</Alert>}

        <label className="block">
          <span className="block text-sm text-textSecondary mb-2">Nome</span>
          <input className={inputClass} required value={form.nmUsuario} onChange={(e) => alterar('nmUsuario', e.target.value)} />
        </label>
        <label className="block">
          <span className="block text-sm text-textSecondary mb-2">E-mail</span>
          <input className={inputClass} type="email" required value={form.dsEmail} onChange={(e) => alterar('dsEmail', e.target.value)} />
        </label>
        <label className="block">
          <span className="block text-sm text-textSecondary mb-2">Senha</span>
          <input className={inputClass} type="password" required value={form.hashSenha} onChange={(e) => alterar('hashSenha', e.target.value)} />
        </label>

        <button
          type="submit"
          disabled={carregando}
          className="w-full py-3 rounded-xl bg-primary text-background font-bold hover:bg-white transition-all disabled:opacity-50"
        >
          {carregando ? 'Cadastrando...' : 'Cadastrar'}
        </button>

        <p className="text-center text-textSecondary text-sm">
          Já tem conta? <Link href="/login" className="text-primary hover:underline">Entrar</Link>
        </p>
      </form>
    </div>
  )
}

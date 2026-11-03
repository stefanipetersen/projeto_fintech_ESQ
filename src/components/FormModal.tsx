'use client'

import { useState, type FormEvent } from 'react'
import type { Campo } from '../types'
import Alert from './Alert'
import FormField from './FormField'

interface FormModalProps {
  titulo: string
  campos: Campo[]
  valoresIniciais: Record<string, unknown>
  onSalvar: (valores: Record<string, unknown>) => Promise<void>
  onCancelar: () => void
}

export default function FormModal({ titulo, campos, valoresIniciais, onSalvar, onCancelar }: FormModalProps) {
  const [valores, setValores] = useState<Record<string, unknown>>(valoresIniciais)
  const [salvando, setSalvando] = useState(false)
  const [erro, setErro] = useState('')

  function alterar(nome: string, valor: string) {
    setValores((atual) => ({ ...atual, [nome]: valor }))
  }

  async function enviar(evento: FormEvent) {
    evento.preventDefault()
    setSalvando(true)
    setErro('')
    try {
      await onSalvar(valores)
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Erro inesperado')
      setSalvando(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70">
      <form onSubmit={enviar} className="glass rounded-2xl p-8 w-full max-w-md space-y-5">
        <h3 className="text-2xl font-bold">{titulo}</h3>
        {erro && <Alert tipo="erro">{erro}</Alert>}

        {campos.map((campo) => (
          <FormField key={campo.nome} campo={campo} valor={String(valores[campo.nome] ?? '')} onChange={alterar} />
        ))}

        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onCancelar}
            className="px-5 py-3 rounded-xl text-textSecondary hover:text-white hover:bg-white/5 transition-all"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={salvando}
            className="px-6 py-3 rounded-xl bg-primary text-background font-bold hover:bg-white transition-all disabled:opacity-50"
          >
            {salvando ? 'Salvando...' : 'Salvar'}
          </button>
        </div>
      </form>
    </div>
  )
}

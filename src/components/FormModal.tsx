'use client'

import { useState, type FormEvent } from 'react'
import type { Campo } from '../types'
import Alert from './Alert'
import FormField from './FormField'
import Modal from './Modal'

interface FormModalProps {
  titulo: string
  campos: Campo[]
  valoresIniciais: Record<string, unknown>
  onSalvar: (valores: Record<string, unknown>) => Promise<void>
  onCancelar: () => void
  rotuloSalvar?: string
}

export default function FormModal({
  titulo,
  campos,
  valoresIniciais,
  onSalvar,
  onCancelar,
  rotuloSalvar = 'Salvar',
}: FormModalProps) {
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
    <Modal onFechar={onCancelar}>
      <form onSubmit={enviar} className="space-y-5">
        <h3 className="text-2xl font-bold">{titulo}</h3>
        {erro && <Alert tipo="erro">{erro}</Alert>}

        {campos.filter((campo) => !campo.visivel || campo.visivel(valores)).map((campo) => (
          <FormField
            key={campo.nome}
            campo={campo}
            valor={String(valores[campo.nome] ?? '')}
            valores={valores}
            onChange={alterar}
          />
        ))}

        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onCancelar} className="btn-outline">
            Cancelar
          </button>
          <button type="submit" disabled={salvando} className="btn-primary">
            {salvando ? 'Salvando...' : rotuloSalvar}
          </button>
        </div>
      </form>
    </Modal>
  )
}

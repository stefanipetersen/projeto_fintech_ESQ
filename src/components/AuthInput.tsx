'use client'

import { useState } from 'react'

interface AuthInputProps {
  icone: string // classe do Phosphor
  placeholder: string
  value: string
  onChange: (valor: string) => void
  type?: 'text' | 'email' | 'password'
  autoComplete?: string
}

// Campo dos formulários de login e cadastro: ícone à esquerda e, nas senhas, botão de mostrar/ocultar
export default function AuthInput({ icone, placeholder, value, onChange, type = 'text', autoComplete }: AuthInputProps) {
  const [visivel, setVisivel] = useState(false)
  const ehSenha = type === 'password'

  return (
    <div className="relative">
      <i className={`ph ${icone} absolute left-4 top-1/2 -translate-y-1/2 text-xl text-textSecondary`}></i>
      <input
        className="input pl-12 pr-12 py-3.5"
        type={ehSenha && visivel ? 'text' : type}
        placeholder={placeholder}
        aria-label={placeholder}
        autoComplete={autoComplete}
        required
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      {ehSenha && (
        <button
          type="button"
          onClick={() => setVisivel((v) => !v)}
          aria-label={visivel ? 'Ocultar senha' : 'Mostrar senha'}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-textSecondary hover:text-textPrimary"
        >
          <i className={`ph ${visivel ? 'ph-eye-slash' : 'ph-eye'} text-xl`}></i>
        </button>
      )}
    </div>
  )
}

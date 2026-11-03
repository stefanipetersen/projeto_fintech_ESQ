import { describe, expect, it } from 'vitest'
import { extrairMensagem } from './api'

describe('extrairMensagem', () => {
  it('usa o campo erro quando existe', () => {
    expect(extrairMensagem({ erro: 'Conta não encontrada' })).toBe('Conta não encontrada')
  })

  it('junta as mensagens de validação por campo', () => {
    expect(extrairMensagem({ dsEmail: 'E-mail inválido', nmUsuario: 'Nome é obrigatório' })).toBe(
      'E-mail inválido | Nome é obrigatório',
    )
  })

  it('devolve null quando não há mensagem', () => {
    expect(extrairMensagem(null)).toBeNull()
  })
})

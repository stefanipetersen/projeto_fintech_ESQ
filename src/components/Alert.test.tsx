import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import Alert from './Alert'

describe('Alert', () => {
  afterEach(cleanup)

  it('mostra a mensagem recebida por props', () => {
    render(<Alert tipo="sucesso">Conta deletada com sucesso</Alert>)
    expect(screen.getByText('Conta deletada com sucesso')).toBeTruthy()
  })

  it('usa o papel alert para acessibilidade', () => {
    render(<Alert>Algo deu errado</Alert>)
    expect(screen.getByRole('alert')).toBeTruthy()
  })
})

import { describe, expect, it } from 'vitest'
import type { Meta } from '../types'
import { progressoMeta, statusMeta } from './metas'

const meta = (mudancas: Partial<Meta>): Meta => ({
  idMeta: 1,
  nmMeta: 'Viagem',
  vlObjetivo: 1000,
  vlAtual: 0,
  dtPrazo: '2999-12-31',
  idUsuario: 1,
  ...mudancas,
})

describe('statusMeta', () => {
  it('conclui quando o valor guardado chega ao objetivo', () => {
    expect(statusMeta(meta({ vlAtual: 1000 }))).toBe('CONCLUIDA')
  })

  it('marca como atrasada quando o prazo passou e falta guardar', () => {
    expect(statusMeta(meta({ vlAtual: 100, dtPrazo: '2000-01-01' }))).toBe('ATRASADA')
  })

  it('não iniciada quando nada foi guardado', () => {
    expect(statusMeta(meta({}))).toBe('NAO_INICIADA')
  })

  it('em andamento quando já guardou algo dentro do prazo', () => {
    expect(statusMeta(meta({ vlAtual: 250 }))).toBe('ANDAMENTO')
  })
})

describe('progressoMeta', () => {
  it('calcula a porcentagem guardada', () => {
    expect(progressoMeta(meta({ vlAtual: 250 }))).toBe(25)
  })

  it('não passa de 100%', () => {
    expect(progressoMeta(meta({ vlAtual: 5000 }))).toBe(100)
  })
})

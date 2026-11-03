import { describe, expect, it } from 'vitest'
import { data, moeda } from './format'

describe('moeda', () => {
  it('formata em reais', () => {
    expect(moeda(1500)).toMatch(/R\$\s?1\.500,00/)
  })

  it('trata valor vazio como zero', () => {
    expect(moeda(undefined)).toMatch(/R\$\s?0,00/)
  })
})

describe('data', () => {
  it('converte yyyy-mm-dd para dd/mm/yyyy', () => {
    expect(data('2026-11-01')).toBe('01/11/2026')
  })

  it('devolve traço quando não há data', () => {
    expect(data(null)).toBe('-')
  })
})

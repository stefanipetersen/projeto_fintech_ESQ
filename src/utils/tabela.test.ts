import { describe, expect, it } from 'vitest'
import { compararValores, normalizar, paginar, textoDaLinha } from './tabela'

describe('normalizar', () => {
  it('tira acento e maiúsculas', () => {
    expect(normalizar('Alimentação')).toBe('alimentacao')
  })
})

describe('textoDaLinha', () => {
  it('junta os valores simples e o texto extra', () => {
    const texto = textoDaLinha({ dsTransacao: 'Netflix', vlTransacao: 39.9, ativo: true }, 'Lazer')
    expect(texto).toContain('netflix')
    expect(texto).toContain('39.9')
    expect(texto).toContain('lazer')
    expect(texto).not.toContain('true')
  })
})

describe('compararValores', () => {
  it('ordena números pelo valor', () => {
    expect([10, 2, 33].sort(compararValores)).toEqual([2, 10, 33])
  })

  it('ordena textos em português', () => {
    expect(['Zé', 'Ana', 'Álvaro'].sort(compararValores)).toEqual(['Álvaro', 'Ana', 'Zé'])
  })
})

describe('paginar', () => {
  it('devolve só a página pedida', () => {
    expect(paginar([1, 2, 3, 4, 5], 1, 2)).toEqual([3, 4])
  })
})

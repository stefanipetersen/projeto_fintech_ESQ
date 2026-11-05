import { describe, expect, it } from 'vitest'
import type { Conta, Investimento } from '../types'
import type { Categoria } from '../types'
import { alertasOrcamento, patrimonio, variacao } from './resumo'

describe('variacao', () => {
  it('calcula a porcentagem em relação ao anterior', () => {
    expect(variacao(120, 100)).toBe(20)
    expect(variacao(50, 100)).toBe(-50)
  })

  it('sem base de comparação devolve null', () => {
    expect(variacao(100, 0)).toBeNull()
  })
})

describe('patrimonio', () => {
  it('soma contas e investimentos com o rendimento estimado', () => {
    const contas = [{ vlSaldoConta: 1000 }, { vlSaldoConta: 500 }] as Conta[]
    const investimentos = [{ vlInicialInvestimento: 1000, pcRendimento: 10 }] as Investimento[]
    expect(patrimonio(contas, investimentos)).toEqual({ contas: 1500, investimentos: 1100, total: 2600 })
  })
})

describe('alertasOrcamento', () => {
  const categorias = [
    { idCategoria: 1, nmCategoria: 'Lazer', vlLimite: 300 },
    { idCategoria: 2, nmCategoria: 'Mercado', vlLimite: 1000 },
    { idCategoria: 3, nmCategoria: 'Saúde' },
  ] as Categoria[]

  it('avisa quando chega a 80% do limite ou passa dele', () => {
    const alertas = alertasOrcamento(categorias, [
      { idCategoria: 1, valor: 330 },
      { idCategoria: 2, valor: 500 },
      { idCategoria: 3, valor: 9999 },
    ])
    expect(alertas).toHaveLength(1)
    expect(alertas[0]).toMatchObject({ categoria: 'Lazer', estourou: true })
  })

  it('80% exatos já geram alerta, sem estourar', () => {
    const [alerta] = alertasOrcamento(categorias, [{ idCategoria: 1, valor: 240 }])
    expect(alerta).toMatchObject({ percentual: 80, estourou: false })
  })
})

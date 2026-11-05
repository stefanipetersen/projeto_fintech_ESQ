import { describe, expect, it } from 'vitest'
import { aporteSugerido, mesesDisponiveis, simular } from './simulacao'

const hoje = new Date(2026, 10, 4) // 4 de novembro de 2026

describe('mesesDisponiveis', () => {
  it('conta o mês atual até o mês do prazo', () => {
    expect(mesesDisponiveis('2027-04-30', hoje)).toBe(6)
  })

  it('prazo neste mês dá 1 mês', () => {
    expect(mesesDisponiveis('2026-11-30', hoje)).toBe(1)
  })

  it('prazo que já passou dá 0', () => {
    expect(mesesDisponiveis('2026-10-31', hoje)).toBe(0)
  })
})

describe('aporteSugerido', () => {
  it('divide o que falta pelos meses disponíveis', () => {
    expect(aporteSugerido(3000, 6)).toBe(500)
  })

  it('arredonda para cima em centavos', () => {
    expect(aporteSugerido(1000, 3)).toBe(333.34)
  })

  it('não precisa guardar nada se já atingiu', () => {
    expect(aporteSugerido(0, 6)).toBe(0)
  })
})

describe('simular (sofá de R$ 3.000)', () => {
  it('guardando 500 por mês atinge em 6 meses (abril de 2027)', () => {
    const r = simular(0, 3000, 500, 0, hoje)
    expect(r).toMatchObject({ meses: 6, mes: 4, ano: 2027, totalAportado: 3000, rendimento: 0 })
  })

  it('guardando 700 por mês atinge em 5 meses', () => {
    expect(simular(0, 3000, 700, 0, hoje)?.meses).toBe(5)
  })

  it('considera o que já foi guardado', () => {
    expect(simular(1000, 3000, 500, 0, hoje)?.meses).toBe(4)
  })

  it('com rendimento chega mais cedo e informa quanto rendeu', () => {
    expect(simular(0, 3000, 480, 0, hoje)?.meses).toBe(7)
    const r = simular(0, 3000, 480, 2, hoje)
    expect(r!.meses).toBe(6)
    expect(r!.rendimento).toBeGreaterThan(0)
  })

  it('sem aporte não dá para atingir', () => {
    expect(simular(0, 3000, 0, 0, hoje)).toBeNull()
  })
})

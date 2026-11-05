import { describe, expect, it } from 'vitest'
import { prepararDados } from './TransacoesCrud'

describe('prepararDados (gasto parcelado)', () => {
  const base = { dsTransacao: 'Notebook', vlTransacao: 3000, tpTransacao: 'DESPESA' }

  it('à vista envia 1 parcela e não é fixo', () => {
    expect(prepararDados({ ...base, forma: 'À vista' })).toEqual({ ...base, nrParcelas: 1, flFixo: false })
  })

  it('fixo marca flFixo e não parcela', () => {
    expect(prepararDados({ ...base, forma: 'Fixo (todo mês)' })).toEqual({ ...base, nrParcelas: 1, flFixo: true })
  })

  it('parcelado envia o número de parcelas', () => {
    expect(prepararDados({ ...base, forma: 'Parcelado', nrParcelas: 10 })).toEqual({ ...base, nrParcelas: 10, flFixo: false })
  })

  it('recusa parcelado com menos de 2 parcelas', () => {
    expect(() => prepararDados({ ...base, forma: 'Parcelado', nrParcelas: 1 })).toThrow('pelo menos 2 parcelas')
  })

  it('receita pode ser fixa (salário)', () => {
    expect(prepararDados({ ...base, tpTransacao: 'RECEITA', forma: 'Fixo (todo mês)' }).flFixo).toBe(true)
  })

  it('receita não é parcelada', () => {
    expect(prepararDados({ ...base, tpTransacao: 'RECEITA', forma: 'Parcelado', nrParcelas: 5 })).toMatchObject({ nrParcelas: 1, flFixo: false })
  })

  it('editar para os próximos meses pede proximas=true', () => {
    const edicao = { ...base, idTransacao: 7, idGrupo: 3, aplicarA: 'Este e os próximos meses' }
    expect(prepararDados(edicao)).toMatchObject({ __consulta: 'proximas=true' })
  })

  it('na edição não mexe nas parcelas', () => {
    const edicao = { ...base, idTransacao: 7, nrParcela: 3, nrParcelas: 10 }
    expect(prepararDados(edicao)).toEqual(edicao)
  })
})

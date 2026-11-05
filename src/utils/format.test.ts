import { describe, expect, it } from 'vitest'
import { abreviacaoMes, data, definirFormatacao, hojeISO, moeda, noPeriodo, percentual } from './format'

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

describe('percentual', () => {
  it('usa vírgula e uma casa decimal', () => {
    expect(percentual(51.6)).toBe('51,6%')
  })
})

describe('abreviacaoMes', () => {
  it('abrevia o nome do mês', () => {
    expect(abreviacaoMes(6)).toBe('Jun')
  })
})

describe('preferências de exibição', () => {
  it('muda o formato da data e a moeda', () => {
    definirFormatacao('USD', 'MM/DD/AAAA')
    expect(data('2026-11-01')).toBe('11/01/2026')
    expect(moeda(10)).toContain('US$')
    definirFormatacao('BRL', 'DD/MM/AAAA')
  })
})

describe('noPeriodo', () => {
  const hoje = hojeISO()
  const [ano, mes] = hoje.split('-').map(Number)
  const proximoMes = mes === 12 ? { mes: 1, ano: ano + 1 } : { mes: mes + 1, ano }
  const pad = (n: number) => String(n).padStart(2, '0')

  it('mostra o que já aconteceu no mês escolhido', () => {
    expect(noPeriodo(hoje, mes, ano)).toBe(true)
  })

  it('não mostra datas de outro mês', () => {
    expect(noPeriodo('2000-01-15', mes, ano)).toBe(false)
  })

  it('esconde o que ainda vai acontecer no mês atual', () => {
    const amanha = new Date()
    amanha.setDate(amanha.getDate() + 1)
    const iso = `${amanha.getFullYear()}-${pad(amanha.getMonth() + 1)}-${pad(amanha.getDate())}`
    // se amanhã já é outro mês, ele cai no teste do mês futuro
    if (iso.startsWith(`${ano}-${pad(mes)}`)) expect(noPeriodo(iso, mes, ano)).toBe(false)
  })

  it('num mês futuro mostra tudo como previsto', () => {
    expect(noPeriodo(`${proximoMes.ano}-${pad(proximoMes.mes)}-28`, proximoMes.mes, proximoMes.ano)).toBe(true)
  })

  it('mês passado mostra tudo o que aconteceu', () => {
    expect(noPeriodo('2000-01-15', 1, 2000)).toBe(true)
  })
})

import type { Categoria, Conta, Investimento } from '../types'

// Quanto subiu ou desceu em % em relação ao período anterior (null quando não há base para comparar)
export function variacao(atual: number, anterior: number): number | null {
  if (anterior <= 0) return null
  return ((atual - anterior) / anterior) * 100
}

// Patrimônio = saldo das contas + investimentos (valor aplicado mais o rendimento estimado em %)
export function patrimonio(contas: Conta[], investimentos: Investimento[]) {
  const emContas = contas.reduce((soma, c) => soma + c.vlSaldoConta, 0)
  const investido = investimentos.reduce((soma, i) => soma + i.vlInicialInvestimento * (1 + (i.pcRendimento ?? 0) / 100), 0)
  return { contas: emContas, investimentos: investido, total: emContas + investido }
}

export interface AlertaOrcamento {
  idCategoria: number
  categoria: string
  gasto: number
  limite: number
  percentual: number
  estourou: boolean
}

// Categorias com limite mensal que já chegaram a 80% dele (ou passaram), da mais perto do limite para a mais folgada
export function alertasOrcamento(
  categorias: Categoria[],
  gastos: Array<{ idCategoria: number; valor: number }>,
): AlertaOrcamento[] {
  return categorias
    .filter((c) => c.vlLimite && c.vlLimite > 0)
    .map((c) => {
      const gasto = gastos.find((g) => g.idCategoria === c.idCategoria)?.valor ?? 0
      const limite = c.vlLimite as number
      return { idCategoria: c.idCategoria, categoria: c.nmCategoria, gasto, limite, percentual: (gasto / limite) * 100, estourou: gasto > limite }
    })
    .filter((a) => a.percentual >= 80)
    .sort((a, b) => b.percentual - a.percentual)
}

import { nomeMes } from './format'

// Meses que dá para guardar até o prazo, contando o mês atual (0 se o prazo já passou)
export function mesesDisponiveis(prazoISO: string, hoje: Date = new Date()): number {
  const [ano, mes, dia] = prazoISO.split('T')[0].split('-').map(Number)
  const inicio = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate())
  if (new Date(ano, mes - 1, dia) < inicio) return 0
  return (ano - hoje.getFullYear()) * 12 + (mes - 1 - hoje.getMonth()) + 1
}

// Quanto guardar por mês para chegar ao objetivo dentro do prazo (arredondado para cima, em centavos)
export function aporteSugerido(falta: number, meses: number): number {
  if (falta <= 0) return 0
  return Math.ceil((falta / Math.max(1, meses)) * 100) / 100
}

export interface ResultadoSimulacao {
  meses: number // quantos meses guardando
  mes: number // mês em que a meta é atingida
  ano: number
  totalAportado: number
  rendimento: number // quanto veio do rendimento (0 se a taxa for 0)
}

/*
 * Simula guardar "aporte" todo mês, começando neste mês, com rendimento opcional de taxaMensalPct (% ao mês).
 * Devolve quando a meta é atingida, ou null se não der (aporte zerado ou mais de 50 anos).
 */
export function simular(
  guardado: number,
  objetivo: number,
  aporte: number,
  taxaMensalPct = 0,
  hoje: Date = new Date(),
): ResultadoSimulacao | null {
  if (aporte <= 0 || guardado >= objetivo) return null
  const taxa = taxaMensalPct / 100
  let saldo = guardado
  for (let n = 1; n <= 600; n++) {
    saldo = saldo * (1 + taxa) + aporte
    if (saldo >= objetivo - 1e-6) {
      const quando = new Date(hoje.getFullYear(), hoje.getMonth() + n - 1, 1)
      const totalAportado = aporte * n
      return {
        meses: n,
        mes: quando.getMonth() + 1,
        ano: quando.getFullYear(),
        totalAportado,
        rendimento: Math.max(0, saldo - guardado - totalAportado),
      }
    }
  }
  return null
}

export function rotuloMes(mes: number, ano: number): string {
  return `${nomeMes(mes)} de ${ano}`
}

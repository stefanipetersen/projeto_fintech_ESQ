// Preferências de exibição do usuário (moeda e formato de data), atualizadas pelo PreferenciasProvider
let moedaAtual = 'BRL'
let formatoDataAtual = 'DD/MM/AAAA'

export function definirFormatacao(cdMoeda: string, cdFormatoData: string) {
  moedaAtual = cdMoeda
  formatoDataAtual = cdFormatoData
}

export function moeda(valor: unknown): string {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: moedaAtual }).format(Number(valor ?? 0))
}

// valor abreviado para eixos de gráfico, ex.: 3000 -> "R$ 3 mil"
export function moedaCurta(valor: number): string {
  if (Math.abs(valor) >= 1000) return `${moeda(valor / 1000).replace(/,00$/, '')} mil`
  return moeda(valor)
}

// recebe "2026-11-01" e devolve a data no formato escolhido (sem usar Date, para não deslocar o fuso)
export function data(iso: unknown): string {
  if (!iso) return '-'
  const [ano, mes, dia] = String(iso).split('T')[0].split('-')
  if (formatoDataAtual === 'MM/DD/AAAA') return `${mes}/${dia}/${ano}`
  if (formatoDataAtual === 'AAAA-MM-DD') return `${ano}-${mes}-${dia}`
  return `${dia}/${mes}/${ano}`
}

// 51.6 -> "51,6%"
export function percentual(valor: number): string {
  return `${Number(valor ?? 0).toFixed(1).replace('.', ',')}%`
}

const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro']

export function nomeMes(mes: number): string {
  return MESES[mes - 1] ?? ''
}

export function abreviacaoMes(mes: number): string {
  const nome = nomeMes(mes)
  return nome.charAt(0).toUpperCase() + nome.slice(1, 3)
}

// Uma data (yyyy-mm-dd) entra na lista do mês escolhido? Em mês passado ou atual só entra o que já aconteceu
// (parcelas e gastos fixos que ainda vão chegar ficam escondidos); num mês futuro aparecem todos, como previstos.
export function noPeriodo(dataISO: string, mes: number, ano: number): boolean {
  const prefixo = `${ano}-${String(mes).padStart(2, '0')}`
  if (!String(dataISO).startsWith(prefixo)) return false
  const hoje = hojeISO()
  return prefixo > hoje.slice(0, 7) || String(dataISO) <= hoje
}

// data de hoje no formato yyyy-mm-dd (hora local)
export function hojeISO(): string {
  const d = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

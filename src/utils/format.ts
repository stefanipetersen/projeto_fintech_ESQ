export function moeda(valor: unknown): string {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(Number(valor ?? 0))
}

// recebe "2026-11-01" e devolve "01/11/2026" (sem usar Date, para não deslocar o fuso)
export function data(iso: unknown): string {
  if (!iso) return '-'
  const [ano, mes, dia] = String(iso).split('T')[0].split('-')
  return `${dia}/${mes}/${ano}`
}

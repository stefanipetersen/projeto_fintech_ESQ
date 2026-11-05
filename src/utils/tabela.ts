// Busca, ordenação e paginação das tabelas (feitas no navegador, a lista já vem inteira da API)

// minúsculas e sem acento: "Alimentação" casa com "alimentacao"
export function normalizar(texto: string): string {
  return texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
}

// todo o texto pesquisável de uma linha: valores simples do registro + um texto extra (ex.: nome da categoria)
export function textoDaLinha(linha: object, extra = ''): string {
  const valores = Object.values(linha as Record<string, unknown>).filter(
    (v) => typeof v === 'string' || typeof v === 'number',
  )
  return normalizar([...valores, extra].join(' '))
}

export function compararValores(a: unknown, b: unknown): number {
  if (typeof a === 'number' && typeof b === 'number') return a - b
  return String(a ?? '').localeCompare(String(b ?? ''), 'pt-BR', { numeric: true })
}

export function paginar<T>(lista: T[], pagina: number, tamanho: number): T[] {
  return lista.slice(pagina * tamanho, pagina * tamanho + tamanho)
}

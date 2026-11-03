const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8080'

export class ApiError extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

// O backend devolve {"erro": "..."} ou, na validação (400), {"campo": "mensagem"}
export function extrairMensagem(dados: unknown): string | null {
  if (!dados || typeof dados !== 'object') return null
  const objeto = dados as Record<string, unknown>
  if (typeof objeto.erro === 'string') return objeto.erro
  const mensagens = Object.values(objeto).filter((v): v is string => typeof v === 'string')
  return mensagens.length ? mensagens.join(' | ') : null
}

async function request<T>(caminho: string, opcoes: RequestInit = {}): Promise<T> {
  let resposta: Response
  try {
    resposta = await fetch(BASE_URL + caminho, {
      headers: { 'Content-Type': 'application/json' },
      ...opcoes,
    })
  } catch {
    throw new ApiError('Não foi possível conectar ao servidor. Verifique se o backend está rodando.', 0)
  }

  const texto = await resposta.text()
  let dados: unknown = null
  try {
    dados = texto ? JSON.parse(texto) : null
  } catch {
    dados = null
  }

  if (!resposta.ok) {
    throw new ApiError(extrairMensagem(dados) ?? `Erro ${resposta.status}`, resposta.status)
  }
  return dados as T
}

export const api = {
  get: <T>(caminho: string) => request<T>(caminho),
  post: <T>(caminho: string, corpo: unknown) => request<T>(caminho, { method: 'POST', body: JSON.stringify(corpo) }),
  put: <T>(caminho: string, corpo: unknown) => request<T>(caminho, { method: 'PUT', body: JSON.stringify(corpo) }),
  delete: <T>(caminho: string) => request<T>(caminho, { method: 'DELETE' }),
}

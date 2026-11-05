import type {
  Categoria,
  Configuracao,
  Conta,
  Contribuicao,
  Investimento,
  MensagemResposta,
  Meta,
  Transferencia,
  ResumoRelatorio,
  Transacao,
  Usuario,
} from '../types'
import { api } from './api'

// As 5 operações de cada controller do backend (GET lista, GET por id, POST, PUT, DELETE)
export interface Recurso<T> {
  listar(): Promise<T[]>
  buscar(id: number | string): Promise<T>
  criar(dados: Partial<T>): Promise<T>
  atualizar(id: number, dados: Partial<T>, consulta?: string): Promise<T>
  remover(id: number, consulta?: string): Promise<MensagemResposta> // consulta: parâmetros extras, ex.: "proximas=true"
}

function criarRecurso<T>(rota: string): Recurso<T> {
  return {
    listar: () => api.get<T[]>(rota),
    buscar: (id) => api.get<T>(`${rota}/${id}`),
    criar: (dados) => api.post<T>(rota, dados),
    atualizar: (id, dados, consulta) => api.put<T>(`${rota}/${id}${consulta ? `?${consulta}` : ''}`, dados),
    remover: (id, consulta) => api.delete<MensagemResposta>(`${rota}/${id}${consulta ? `?${consulta}` : ''}`),
  }
}

export const usuariosApi = criarRecurso<Usuario>('/usuarios')
export const contasApi = criarRecurso<Conta>('/contas')
export const investimentosApi = criarRecurso<Investimento>('/investimentos')
export const categoriasApi = criarRecurso<Categoria>('/categorias')
export const transacoesApi = criarRecurso<Transacao>('/transacoes')
export const metasApi = criarRecurso<Meta>('/metas')
export const transferenciasApi = criarRecurso<Transferencia>('/transferencias')
export const contribuicoesApi = criarRecurso<Contribuicao>('/contribuicoes')
export const configuracoesApi = criarRecurso<Configuracao>('/configuracoes')

export const authApi = {
  login: (dsEmail: string, senha: string) => api.post<Usuario>('/auth/login', { dsEmail, senha }),
}

// Listagens filtradas pelo usuário logado (o backend aceita ?idUsuario=)
export const doUsuario = {
  categorias: (idUsuario: number) => api.get<Categoria[]>(`/categorias?idUsuario=${idUsuario}`),
  transacoes: (idUsuario: number) => api.get<Transacao[]>(`/transacoes?idUsuario=${idUsuario}`),
  metas: (idUsuario: number) => api.get<Meta[]>(`/metas?idUsuario=${idUsuario}`),
  contribuicoes: (idUsuario: number) => api.get<Contribuicao[]>(`/contribuicoes?idUsuario=${idUsuario}`),
  configuracoes: (idUsuario: number) => api.get<Configuracao[]>(`/configuracoes?idUsuario=${idUsuario}`),
}

export const perfilApi = {
  atualizar: (
    idUsuario: number,
    dados: { nmUsuario: string; dsEmail: string; nrTelefone: string | null; dtNascimento: string | null },
  ) => api.put<Usuario>(`/usuarios/${idUsuario}/perfil`, dados),
  alterarSenha: (idUsuario: number, senhaAtual: string, novaSenha: string) =>
    api.put<MensagemResposta>(`/usuarios/${idUsuario}/senha`, { senhaAtual, novaSenha }),
}

export const relatoriosApi = {
  resumo: (idUsuario: number, mes: number, ano: number) =>
    api.get<ResumoRelatorio>(`/relatorios/resumo?idUsuario=${idUsuario}&mes=${mes}&ano=${ano}`),
}

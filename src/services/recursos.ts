import type { Conta, Investimento, MensagemResposta, Usuario } from '../types'
import { api } from './api'

// As 5 operações de cada controller do backend (GET lista, GET por id, POST, PUT, DELETE)
export interface Recurso<T> {
  listar(): Promise<T[]>
  buscar(id: number | string): Promise<T>
  criar(dados: Partial<T>): Promise<T>
  atualizar(id: number, dados: Partial<T>): Promise<T>
  remover(id: number): Promise<MensagemResposta>
}

function criarRecurso<T>(rota: string): Recurso<T> {
  return {
    listar: () => api.get<T[]>(rota),
    buscar: (id) => api.get<T>(`${rota}/${id}`),
    criar: (dados) => api.post<T>(rota, dados),
    atualizar: (id, dados) => api.put<T>(`${rota}/${id}`, dados),
    remover: (id) => api.delete<MensagemResposta>(`${rota}/${id}`),
  }
}

export const usuariosApi = criarRecurso<Usuario>('/usuarios')
export const contasApi = criarRecurso<Conta>('/contas')
export const investimentosApi = criarRecurso<Investimento>('/investimentos')

export const authApi = {
  login: (dsEmail: string, senha: string) => api.post<Usuario>('/auth/login', { dsEmail, senha }),
}

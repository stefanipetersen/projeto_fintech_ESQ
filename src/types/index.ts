// Tipos que espelham as entidades do backend ESQ

export interface Usuario {
  idUsuario: number
  nmUsuario: string
  dsEmail: string
  dtCadastro: string
  hashSenha?: string // só é enviado ao backend, nunca volta nas respostas
}

export interface Conta {
  idConta: number
  nmConta: string
  tpConta: string
  vlSaldoConta: number
  idUsuario: number
}

export interface Investimento {
  idInvestimento: number
  strTipo: string
  vlInicialInvestimento: number
  vlRendimento: number
  dtAplicacao: string
  idUsuario: number
}

export interface MensagemResposta {
  mensagem: string
}

export interface Campo {
  nome: string
  rotulo: string
  tipo?: 'text' | 'email' | 'password' | 'number' | 'date' | 'select'
  opcoes?: string[]
}

export interface Coluna<T> {
  chave: keyof T & string
  rotulo: string
  formatar?: (valor: unknown) => string
}

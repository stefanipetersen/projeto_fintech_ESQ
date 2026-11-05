import type { ReactNode } from 'react'

// Tipos que espelham as entidades do backend ESQ

export interface Usuario {
  idUsuario: number
  nmUsuario: string
  dsEmail: string
  dtCadastro: string
  nrTelefone?: string | null
  dtNascimento?: string | null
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
  pcRendimento: number
  dtAplicacao: string
  idUsuario: number
}

export type TipoMovimento = 'RECEITA' | 'DESPESA'

export interface Categoria {
  idCategoria: number
  nmCategoria: string
  tpCategoria: TipoMovimento
  idUsuario: number
  vlLimite?: number | null // limite mensal de gasto (alerta no Início)
  cdCor?: string | null // cor nos gráficos (#RRGGBB)
}

export interface Transacao {
  idTransacao: number
  dsTransacao: string
  vlTransacao: number
  tpTransacao: TipoMovimento
  dtTransacao: string
  idCategoria: number
  idConta: number
  idUsuario: number
  nrParcela: number // 1 quando é à vista
  nrParcelas: number
  flAplicada: boolean // false enquanto a parcela é futura
  flFixo: boolean // gasto fixo: se repete todo mês
  idGrupo?: number | null // liga as parcelas / meses do mesmo gasto
}

export interface Meta {
  idMeta: number
  nmMeta: string
  dsMeta?: string | null
  vlObjetivo: number
  vlAtual: number
  dtPrazo: string
  idUsuario: number
  idConta?: number | null // conta de onde saem os aportes (opcional)
}

export interface Transferencia {
  idTransferencia: number
  idContaOrigem: number
  idContaDestino: number
  vlTransferencia: number
  dtTransferencia: string
  dsTransferencia?: string | null
  idUsuario: number
}

export interface Contribuicao {
  idContribuicao: number
  vlContribuicao: number
  dtContribuicao: string
  idMeta: number
}

export interface Configuracao {
  idConfiguracao: number
  cdMoeda: string
  cdFormatoData: string
  flTemaClaro: boolean
  flResumoEmail: boolean
  flDicas: boolean
  idUsuario: number
}

export interface GastoCategoria {
  idCategoria: number
  categoria: string
  valor: number
  percentual: number
}

export interface FluxoDia {
  dia: number
  receitas: number
  despesas: number
}

export interface EvolucaoMes {
  ano: number
  mes: number
  valor: number
}

// Resposta de GET /relatorios/resumo (alimenta o dashboard e os relatórios)
export interface ResumoRelatorio {
  mes: number
  ano: number
  saldoDisponivel: number
  variacaoSaldo: number
  totalReceitas: number
  totalDespesas: number
  economia: number
  percentualEconomia: number
  gastosPorCategoria: GastoCategoria[]
  fluxoCaixa: FluxoDia[]
  totalGuardado: number
  totalObjetivo: number
  evolucaoMetas: EvolucaoMes[]
}

export interface MensagemResposta {
  mensagem: string
}

export interface Opcao {
  valor: string
  rotulo: string
}

export interface Campo {
  nome: string
  rotulo: string
  tipo?: 'text' | 'email' | 'password' | 'number' | 'date' | 'select' | 'color'
  // lista fixa ou calculada a partir dos valores já preenchidos (ex.: categorias do tipo escolhido)
  opcoes?: Array<string | Opcao> | ((valores: Record<string, unknown>) => Array<string | Opcao>)
  numerico?: boolean // select cujo valor é um número (ex.: id da conta)
  opcional?: boolean
  passo?: string // step do campo numérico (padrão 0.01; use "1" para números inteiros)
  min?: number
  visivel?: (valores: Record<string, unknown>) => boolean // esconde o campo conforme o que já foi preenchido
  dica?: (valores: Record<string, unknown>) => string // texto de ajuda abaixo do campo
}

export interface Coluna<T> {
  chave: keyof T & string
  rotulo: string
  formatar?: (valor: unknown, linha: T) => ReactNode
}

import { categoriasApi } from '../services/recursos'
import type { Categoria } from '../types'

// Cores das fatias dos gráficos por categoria (tons de verde e amarelo, como no desenho)
export const CORES_CATEGORIAS = ['#1B7F2B', '#2FB344', '#F5C400', '#C3D84A', '#8FD66F', '#4C9F70', '#9BCB5E']

// Ícone (classe do Phosphor) de cada categoria, escolhido pelo nome
const ICONES: Array<[RegExp, string]> = [
  [/aliment|mercado|restaurante/i, 'ph-shopping-cart'],
  [/transporte|uber|combust|carro/i, 'ph-car'],
  [/moradia|casa|aluguel/i, 'ph-house'],
  [/lazer|netflix|diversão|diversao/i, 'ph-film-slate'],
  [/saúde|saude|farm/i, 'ph-heartbeat'],
  [/educa|curso|escola/i, 'ph-graduation-cap'],
  [/sal[áa]rio|renda|receita/i, 'ph-wallet'],
  [/invest/i, 'ph-chart-line-up'],
  [/viagem/i, 'ph-airplane-tilt'],
]

export function iconeCategoria(nome: string): string {
  return ICONES.find(([regex]) => regex.test(nome))?.[1] ?? 'ph-tag'
}

// Ícone das metas (mesma ideia, pelo nome da meta)
const ICONES_META: Array<[RegExp, string]> = [
  [/casa|im[óo]vel|apartamento/i, 'ph-house'],
  [/viagem|f[ée]rias/i, 'ph-airplane-tilt'],
  [/educa|curso|faculdade/i, 'ph-graduation-cap'],
  [/carro|moto|ve[íi]culo/i, 'ph-car'],
  [/emerg[êe]ncia|reserva/i, 'ph-siren'],
  [/presente|natal|anivers/i, 'ph-gift'],
]

export function iconeMeta(nome: string): string {
  return ICONES_META.find(([regex]) => regex.test(nome))?.[1] ?? 'ph-target'
}

// Categorias sugeridas na primeira vez que o usuário abre a tela de categorias
export const CATEGORIAS_PADRAO: Array<{ nmCategoria: string; tpCategoria: 'RECEITA' | 'DESPESA' }> = [
  { nmCategoria: 'Gastos fixos', tpCategoria: 'DESPESA' },
  { nmCategoria: 'Moradia', tpCategoria: 'DESPESA' },
  { nmCategoria: 'Transporte', tpCategoria: 'DESPESA' },
  { nmCategoria: 'Alimentação', tpCategoria: 'DESPESA' },
  { nmCategoria: 'Lazer', tpCategoria: 'DESPESA' },
  { nmCategoria: 'Saúde', tpCategoria: 'DESPESA' },
  { nmCategoria: 'Educação', tpCategoria: 'DESPESA' },
  { nmCategoria: 'Outros', tpCategoria: 'DESPESA' },
  { nmCategoria: 'Salário', tpCategoria: 'RECEITA' },
  { nmCategoria: 'Investimentos', tpCategoria: 'RECEITA' },
]

// Cria as categorias padrão para o usuário (uma por vez, para parar no primeiro erro)
export async function criarCategoriasPadrao(idUsuario: number): Promise<void> {
  for (const categoria of CATEGORIAS_PADRAO) {
    await categoriasApi.criar({ ...categoria, idUsuario })
  }
}

// Cor escolhida para a categoria; sem escolha, usa a paleta padrão pela posição
export function corDaCategoria(categorias: Categoria[], idCategoria: number, indice: number): string {
  return categorias.find((c) => c.idCategoria === idCategoria)?.cdCor || CORES_CATEGORIAS[indice % CORES_CATEGORIAS.length]
}

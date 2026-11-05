import type { Meta } from '../types'
import { hojeISO } from './format'

export type StatusMeta = 'CONCLUIDA' | 'ATRASADA' | 'ANDAMENTO' | 'NAO_INICIADA'

// O status não vem do backend: é calculado pelo valor guardado e pelo prazo
export function statusMeta(meta: Meta): StatusMeta {
  if (meta.vlAtual >= meta.vlObjetivo) return 'CONCLUIDA'
  if (meta.dtPrazo < hojeISO()) return 'ATRASADA'
  if (meta.vlAtual <= 0) return 'NAO_INICIADA'
  return 'ANDAMENTO'
}

export const ROTULO_STATUS: Record<StatusMeta, string> = {
  CONCLUIDA: 'Concluída',
  ATRASADA: 'Em atraso',
  ANDAMENTO: 'Em andamento',
  NAO_INICIADA: 'Não iniciada',
}

export function progressoMeta(meta: Meta): number {
  return meta.vlObjetivo > 0 ? Math.min(100, (meta.vlAtual / meta.vlObjetivo) * 100) : 0
}

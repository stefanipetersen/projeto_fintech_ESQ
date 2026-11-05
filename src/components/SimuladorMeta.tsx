'use client'

import { useState } from 'react'
import type { Meta } from '../types'
import { data, moeda } from '../utils/format'
import { aporteSugerido, mesesDisponiveis, rotuloMes, simular } from '../utils/simulacao'
import Modal from './Modal'

/*
 * Simulação de uma meta: o usuário diz quanto consegue guardar por mês e vê em que mês atinge o objetivo.
 * Também mostra quanto guardar para chegar no prazo e algumas alternativas.
 */
export default function SimuladorMeta({ meta, onFechar }: { meta: Meta; onFechar: () => void }) {
  const falta = Math.max(0, meta.vlObjetivo - meta.vlAtual)
  const meses = mesesDisponiveis(meta.dtPrazo)
  const sugerido = aporteSugerido(falta, meses || 1)
  const [aporte, setAporte] = useState(String(sugerido))
  const [taxa, setTaxa] = useState('')

  const taxaNumero = Number(taxa) || 0
  const valor = Number(aporte)
  const resultado = simular(meta.vlAtual, meta.vlObjetivo, valor, taxaNumero)
  const mesPrazo = Number(meta.dtPrazo.slice(0, 4)) * 12 + Number(meta.dtPrazo.slice(5, 7))
  const atrasoMeses = resultado ? resultado.ano * 12 + resultado.mes - mesPrazo : 0

  // alternativas em torno do valor sugerido (metade, sugerido, 1,5x e dobro)
  const alternativas = [0.5, 1, 1.5, 2]
    .map((fator) => Math.ceil(sugerido * fator * 100) / 100)
    .map((v) => ({ valor: v, resultado: simular(meta.vlAtual, meta.vlObjetivo, v, taxaNumero) }))

  return (
    <Modal onFechar={onFechar} largura="max-w-xl">
      <div className="space-y-5">
        <div>
          <h3 className="text-2xl font-bold">Simulador: {meta.nmMeta}</h3>
          <p className="text-sm text-textSecondary mt-1">
            Objetivo {moeda(meta.vlObjetivo)} · já guardado {moeda(meta.vlAtual)} · faltam {moeda(falta)}
          </p>
        </div>

        <div className="rounded-xl bg-soft p-4 text-sm">
          {meses > 0 ? (
            <p>
              <i className="ph ph-lightbulb text-primary mr-1"></i>
              Para chegar até <strong>{data(meta.dtPrazo)}</strong> ({meses} {meses === 1 ? 'mês' : 'meses'}), guarde{' '}
              <strong>{moeda(sugerido)}</strong> por mês.
            </p>
          ) : (
            <p>
              <i className="ph ph-warning text-warning mr-1"></i>O prazo desta meta já passou. Edite o prazo ou escolha abaixo um
              valor mensal para ver quando você chega lá.
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block">
            <span className="block text-sm font-medium text-textSecondary mb-2">Quanto guardar por mês (R$)</span>
            <input className="input" type="number" min="0" step="0.01" value={aporte} onChange={(e) => setAporte(e.target.value)} />
          </label>
          <label className="block">
            <span className="block text-sm font-medium text-textSecondary mb-2">Rendimento esperado (% ao mês, opcional)</span>
            <input className="input" type="number" min="0" step="0.01" placeholder="0" value={taxa} onChange={(e) => setTaxa(e.target.value)} />
          </label>
        </div>

        <div className="rounded-xl border border-cardBorder p-4" aria-live="polite">
          {resultado ? (
            <div className="space-y-1">
              <p>
                Guardando <strong>{moeda(valor)}</strong> todo mês, você atinge a meta em{' '}
                <strong className="text-primary">{rotuloMes(resultado.mes, resultado.ano)}</strong> ({resultado.meses}{' '}
                {resultado.meses === 1 ? 'mês' : 'meses'}).
              </p>
              <p className="text-sm text-textSecondary">
                {meses > 0 && atrasoMeses <= 0 && 'Dentro do prazo. '}
                {meses > 0 && atrasoMeses > 0 && `${atrasoMeses} ${atrasoMeses === 1 ? 'mês' : 'meses'} depois do prazo. `}
                Total guardado por você: {moeda(resultado.totalAportado)}
                {resultado.rendimento > 0 && ` + ${moeda(resultado.rendimento)} de rendimento`}.
              </p>
            </div>
          ) : (
            <p className="text-textSecondary">
              {falta <= 0 ? 'Esta meta já foi atingida.' : 'Informe um valor mensal maior que zero para simular.'}
            </p>
          )}
        </div>

        {falta > 0 && (
          <div>
            <p className="text-sm font-medium text-textSecondary mb-2">Outros valores</p>
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs uppercase tracking-wider text-textSecondary">
                  <th className="py-1 font-semibold">Por mês</th>
                  <th className="py-1 font-semibold">Meses</th>
                  <th className="py-1 font-semibold">Atinge em</th>
                </tr>
              </thead>
              <tbody>
                {alternativas.map((a) => (
                  <tr key={a.valor} className="border-t border-cardBorder">
                    <td className="py-2">{moeda(a.valor)}</td>
                    <td className="py-2">{a.resultado?.meses ?? '-'}</td>
                    <td className="py-2">{a.resultado ? rotuloMes(a.resultado.mes, a.resultado.ano) : '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex justify-end">
          <button onClick={onFechar} className="btn-outline">
            Fechar
          </button>
        </div>
      </div>
    </Modal>
  )
}

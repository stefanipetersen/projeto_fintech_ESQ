'use client'

import { useCallback, useEffect, useState } from 'react'
import CategoriasCrud from '../../../components/CategoriasCrud'
import PageHeader from '../../../components/PageHeader'
import StatCard from '../../../components/StatCard'
import Tabs from '../../../components/Tabs'
import TransacoesCrud from '../../../components/TransacoesCrud'
import { useAuth } from '../../../context/AuthContext'
import { relatoriosApi } from '../../../services/recursos'
import type { ResumoRelatorio } from '../../../types'
import { moeda, nomeMes, percentual } from '../../../utils/format'

export default function GastosPage() {
  const { usuario } = useAuth()
  const idUsuario = usuario?.idUsuario
  const hoje = new Date()
  const [periodo, setPeriodo] = useState({ mes: hoje.getMonth() + 1, ano: hoje.getFullYear() })
  const [aba, setAba] = useState('gastos')
  const [resumo, setResumo] = useState<ResumoRelatorio | null>(null)

  // /gastos?aba=categorias abre direto na aba de categorias (usado pelo aviso das transações)
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('aba') === 'categorias') setAba('categorias')
  }, [])

  const carregarResumo = useCallback(() => {
    if (idUsuario === undefined) return
    relatoriosApi
      .resumo(idUsuario, periodo.mes, periodo.ano)
      .then(setResumo)
      .catch(() => setResumo(null))
  }, [idUsuario, periodo])

  useEffect(carregarResumo, [carregarResumo])

  const maior = resumo?.gastosPorCategoria[0]

  return (
    <div>
      <PageHeader titulo="Gastos" subtitulo="Registre as suas despesas e organize-as em categorias, como lazer e gastos fixos" />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6">
        <StatCard rotulo={`Gasto em ${nomeMes(periodo.mes)}`} valor={moeda(resumo?.totalDespesas ?? 0)} icone="ph-receipt" cor="error" />
        <StatCard
          rotulo="Maior categoria"
          valor={maior ? maior.categoria : '-'}
          subtexto={maior ? `${moeda(maior.valor)} (${percentual(maior.percentual)})` : 'Sem despesas no mês'}
          icone="ph-squares-four"
          cor="warning"
        />
        <StatCard
          rotulo={`Receitas em ${nomeMes(periodo.mes)}`}
          valor={moeda(resumo?.totalReceitas ?? 0)}
          subtexto={`Economia de ${percentual(resumo?.percentualEconomia ?? 0)}`}
          icone="ph-trend-up"
        />
      </div>

      <Tabs
        abas={[
          { id: 'gastos', rotulo: 'Gastos' },
          { id: 'categorias', rotulo: 'Categorias' },
        ]}
        ativa={aba}
        onChange={(nova) => {
          setAba(nova)
          // a lista de gastos volta a abrir no mês atual, então o resumo acompanha
          setPeriodo({ mes: hoje.getMonth() + 1, ano: hoje.getFullYear() })
          carregarResumo()
        }}
      />

      {aba === 'gastos' ? (
        <TransacoesCrud
          compacto
          titulo="Gastos"
          subtitulo="Consulte, registre, atualize e remova as suas despesas"
          tipoFixo="DESPESA"
          aposMudar={carregarResumo}
          aoMudarPeriodo={(mes, ano) => setPeriodo({ mes, ano })}
          aoAbrirCategorias={() => setAba('categorias')}
        />
      ) : (
        <CategoriasCrud />
      )}
    </div>
  )
}

'use client'

import { useRouter } from 'next/navigation'
import { useEffect, type ReactNode } from 'react'
import AppShell from '../../components/AppShell'
import { useAuth } from '../../context/AuthContext'

// Todas as páginas dentro de (app) exigem login; quem não está logado vai para /login
export default function AreaLogadaLayout({ children }: { children: ReactNode }) {
  const { usuario, carregado } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (carregado && !usuario) router.replace('/login')
  }, [carregado, usuario, router])

  if (!carregado || !usuario) return null

  return <AppShell>{children}</AppShell>
}

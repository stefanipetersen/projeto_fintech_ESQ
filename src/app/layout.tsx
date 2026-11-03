import type { Metadata } from 'next'
import Script from 'next/script'
import type { ReactNode } from 'react'
import { AuthProvider } from '../context/AuthContext'
import './globals.css'

export const metadata: Metadata = {
  title: 'ESQ Finance',
  description: 'Frontend do projeto Fintech ESQ',
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="bg-background text-textPrimary selection:bg-primary selection:text-background">
        <AuthProvider>{children}</AuthProvider>
        {/* Ícones Phosphor */}
        <Script src="https://unpkg.com/@phosphor-icons/web" strategy="afterInteractive" />
      </body>
    </html>
  )
}

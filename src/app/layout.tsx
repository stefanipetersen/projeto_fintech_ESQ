import type { Metadata } from 'next'
import Script from 'next/script'
import type { ReactNode } from 'react'
import { AuthProvider } from '../context/AuthContext'
import { PreferenciasProvider } from '../context/PreferenciasContext'
import { ToastProvider } from '../context/ToastContext'
import './globals.css'

export const metadata: Metadata = {
  title: 'ESQ Finance',
  description: 'Organize. Planeje. Conquiste. O controle inteligente das suas finanças.',
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <body className="bg-background text-textPrimary selection:bg-primary selection:text-white">
        <AuthProvider>
          <PreferenciasProvider>
            <ToastProvider>{children}</ToastProvider>
          </PreferenciasProvider>
        </AuthProvider>
        {/* Ícones Phosphor */}
        <Script src="https://unpkg.com/@phosphor-icons/web" strategy="afterInteractive" />
      </body>
    </html>
  )
}

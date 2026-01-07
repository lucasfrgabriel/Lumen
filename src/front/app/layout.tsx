import type { Metadata } from 'next'
import './globals.css'
import { Providers } from '@/app/components/providers'
export const metadata: Metadata = {
  title: 'Lúmen',
  description: 'Sistema de gestão de obras de energia solar',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="pt-BR">
      <body>
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  )
}
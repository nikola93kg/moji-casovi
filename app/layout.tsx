import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import MuiRegistry from '@/lib/mui/registry'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Moji Casovi - Upravljanje časovima',
  description: 'Aplikacija za praćenje plaćanja časova',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="sr-Latn">
      <body className={inter.className} suppressHydrationWarning>
        <MuiRegistry>{children}</MuiRegistry>
      </body>
    </html>
  )
}


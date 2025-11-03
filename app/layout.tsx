import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Monopoly Clone',
  description: 'A fun Monopoly game with animations',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="bg-gradient-to-br from-green-900 via-green-700 to-green-900">{children}</body>
    </html>
  )
}

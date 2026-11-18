import type { Metadata } from 'next'
import '@fontsource-variable/rethink-sans'
import '@fontsource/space-mono/400.css'
import 'katex/dist/katex.min.css'
import './globals.css'
export const metadata: Metadata = { title: 'SiPrioCCTV — AHP–TOPSIS Decision Support', description: 'Sistem pendukung keputusan penempatan CCTV di kawasan permukiman mahasiswa Jatinangor.' }
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="id">
    <body>
      {children}
    </body>
  </html>
}

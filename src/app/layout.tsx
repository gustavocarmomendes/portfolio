import type { Metadata, Viewport } from 'next'
import '@fontsource-variable/inter/wght.css'
import '@fontsource/ibm-plex-mono/latin-400.css'
import './globals.css'
import './journey.css'
import './cinema.css'
import { person } from '@/data/profile'

const site = process.env.SITE_URL?.replace(/\/$/, '')
const description = `Portfólio de ${person.name}, desenvolvedor back-end em Curitiba. Conheça minha trajetória, da programação em Java aos projetos com C#, .NET e Python na Multiloja.`
export const metadata: Metadata = {
  title: person.name + ' | ' + person.role.pt,
  description,
  authors: [{ name: person.name }],
  alternates: site ? { canonical: site + '/' } : undefined,
  openGraph: {
    type: 'profile',
    locale: 'pt_BR',
    url: site,
    images: site
      ? [
          {
            url: site + '/portfolio.jpg',
            width: 1440,
            height: 810,
            alt: 'Portfólio de ' + person.name,
          },
        ]
      : undefined,
    title: person.name + ' | ' + person.role.pt,
    description,
  },
}
export const viewport: Viewport = { themeColor: '#08090c' }

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'Person',
              name: person.name,
              jobTitle: person.role.pt,
              url: site,
              sameAs: ['https://github.com/' + person.github, person.linkedin],
            }).replace(/</g, '\\u003c'),
          }}
        />
        {children}
      </body>
    </html>
  )
}

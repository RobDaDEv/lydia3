import './globals.css'
import type { Metadata } from 'next'
import { JetBrains_Mono } from 'next/font/google'

const jetbrainsMono = JetBrains_Mono({ 
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jetbrains-mono'
})

export const metadata: Metadata = {
  title: 'Lydia AI | Matrix-born Meme Coin Concierge on Solana',
  description: 'Meet Lydia AI, your Matrix-born meme coin concierge on Solana. Talk to Lydia, join the community, and discover the future of AI-driven crypto.',
  keywords: 'Lydia AI, meme coin, Solana, AI concierge, cryptocurrency, blockchain, Matrix',
  authors: [{ name: 'Lydia AI Team' }],
  creator: 'Lydia AI',
  publisher: 'Lydia AI',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL('https://lydiaai.vercel.app'),
  openGraph: {
    title: 'Lydia AI | Matrix-born Meme Coin Concierge',
    description: 'Meet Lydia AI, your Matrix-born meme coin concierge on Solana.',
    url: 'https://lydiaai.vercel.app',
    siteName: 'Lydia AI',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Lydia AI - Matrix-born Meme Coin Concierge',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Lydia AI | Matrix-born Meme Coin Concierge',
    description: 'Meet Lydia AI, your Matrix-born meme coin concierge on Solana.',
    images: ['/og-image.png'],
    creator: '@lydiaai_onsol',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  verification: {
    // google: 'verification_token', // Add when you have Google Search Console
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={jetbrainsMono.variable}>
      <head>
        <link rel="icon" href="/favicon.ico" />
        <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
        <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
        <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />
        <link rel="manifest" href="/site.webmanifest" />
      </head>
      <body className={jetbrainsMono.className}>
        {children}
      </body>
    </html>
  )
}
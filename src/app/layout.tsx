import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ClientProviders } from "./client-providers";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL('https://checkmate-arena.com'),
  alternates: {
    canonical: 'https://checkmate-arena.com',
  },
  title: {
    default: 'Checkmate Arena - Compete. Win. Earn.',
    template: '%s | Checkmate Arena',
  },
  description: 'The skill-based chess platform where your moves make money. Compete in real-money matches, climb the leaderboard, and cash out your winnings with crypto.',
  keywords: ['chess', 'crypto', 'competitive chess', 'skill-based gaming', 'blockchain', 'web3 chess', 'earn crypto'],
  authors: [{ name: 'Checkmate Arena' }],
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://checkmate-arena.com',
    siteName: 'Checkmate Arena',
    title: 'Checkmate Arena - Compete. Win. Earn.',
    description: 'The skill-based chess platform where your moves make money. Compete in real-money matches and cash out with crypto.',
    images: [{ url: '/og-image.png', width: 1200, height: 630, alt: 'Checkmate Arena' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Checkmate Arena - Compete. Win. Earn.',
    description: 'The skill-based chess platform where your moves make money. Compete in real-money matches and cash out with crypto.',
    images: ['/og-image.png'],
  },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: '32x32' },
      { url: '/favicon-48x48.png', sizes: '48x48', type: 'image/png' },
      { url: '/icon-192x192.png', sizes: '192x192', type: 'image/png' },
      { url: '/favicon.svg', type: 'image/svg+xml' },
    ],
    apple: '/apple-touch-icon.png',
  },
  manifest: '/manifest.json',
  robots: {
    index: true,
    follow: true,
  },
  verification: {
    google: 'google6328acaaad5a2f92',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    'name': 'Checkmate Arena',
    'url': 'https://checkmate-arena.com',
    'description': 'The skill-based chess platform where your moves make money. Compete in real-money matches, climb the leaderboard, and cash out your winnings with crypto.',
    'publisher': {
      '@type': 'Organization',
      'name': 'Checkmate Arena',
      'url': 'https://checkmate-arena.com',
    },
  };

  return (
    <html lang="en">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      </head>
      <body className={`${inter.variable} antialiased font-sans`}>
        <ClientProviders>{children}</ClientProviders>
      </body>
    </html>
  );
}

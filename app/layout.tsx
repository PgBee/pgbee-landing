import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: {
    default: 'PgBee | Find verified PGs and hostels near your college',
    template: '%s | PgBee',
  },
  description: 'Compare verified PGs, hostels and rooms near your college with PgBee.',
  metadataBase: new URL('https://pgbee.co.in'),
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: 'PgBee | Find your perfect student stay',
    description: 'Compare verified PGs, hostels and rooms near your college with PgBee.',
    url: 'https://pgbee.co.in',
    siteName: 'PgBee',
    type: 'website',
    locale: 'en_IN',
    images: [
      {
        url: '/hero-image.png',
        width: 798,
        height: 1125,
        alt: 'PgBee student accommodation search app',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'PgBee | Find your perfect student stay',
    description: 'Compare verified PGs, hostels and rooms near your college with PgBee.',
    images: ['/hero-image.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Red+Hat+Display:ital,wght@0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,400&family=Unbounded:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}

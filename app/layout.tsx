import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { SiteFooter } from '@/components/site-footer'
import { SiteNavbar } from '@/components/site-navbar'
import './globals.css'
import Script from "next/script"

export const metadata: Metadata = {
  title: 'The Antiquity Shop | Curated Antiques & Vintage Finds',
  description: 'Discover antiques, vintage furniture, collectibles, and one-of-a-kind finds at The Antiquity Shop in Caledon, Ontario.',
  generator: 'v0.app',
  icons: {
    icon: [
      {
        url: '/icon-light-32x32.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/icon-dark-32x32.png',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/icon.svg',
        type: 'image/svg+xml',
      },
    ],
    apple: '/apple-icon.png',
  },
}

export const viewport: Viewport = {
  colorScheme: 'light',
  themeColor: '#faf8f5',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        <SiteNavbar />
        {children}
        <SiteFooter />
        {process.env.NODE_ENV === 'production' && <Analytics />}
        <Script id="tawk-to" strategy="afterInteractive">
          {`
              var Tawk_API = Tawk_API || {}, Tawk_LoadStart = new Date();
              (function () {
                var s1 = document.createElement("script"),
                    s0 = document.getElementsByTagName("script")[0];
                s1.async = true;
                s1.src='https://embed.tawk.to/6b1f685d93cf07440963280b/1k9pavc39';
                s1.charset = 'UTF-8';
                s1.setAttribute('crossorigin', '*');
                s0.parentNode.insertBefore(s1, s0);
              })();
            `}
        </Script>
      </body>
    </html>
  )
}

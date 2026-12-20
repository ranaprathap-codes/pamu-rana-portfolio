import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import {
  JetBrains_Mono,
  Newsreader,
  Playfair_Display,
  Plus_Jakarta_Sans,
  Space_Grotesk,
} from 'next/font/google';
import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';
import { Toaster } from 'sonner';
import './globals.css';
import { ThemeProvider } from '@/components/providers/ThemeProvider';
import { LenisProvider } from '@/components/providers/LenisProvider';
import { CustomCursor } from '@/components/ui/CustomCursor';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { PageTransition } from '@/components/layout/PageTransition';
import { getProfile, getSearchIndexData } from '@/lib/data';

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-space-grotesk',
  display: 'swap',
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-plus-jakarta',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
  display: 'swap',
});

const newsreader = Newsreader({
  subsets: ['latin'],
  variable: '--font-newsreader',
  display: 'swap',
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://pamu-rana-portfolio.vercel.app';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Pamu Rana Prathap — Personal Digital Universe',
    template: '%s | Pamu Rana Prathap',
  },
  description:
    'B.Tech CSE student at CBIT Hyderabad | Software Engineer in the Making | Portfolio, 3D Showcase, Engineering Blog, and Personal Chronicle.',
  openGraph: {
    title: 'Pamu Rana Prathap — Personal Digital Universe',
    description:
      'Computer Science and Engineering student passionate about software engineering, problem solving, AI, cloud computing, and practical technology products.',
    url: siteUrl,
    siteName: 'Pamu Rana Prathap',
    type: 'website',
  },
  alternates: {
    types: {
      'application/rss+xml': '/rss.xml',
    },
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [profile, searchData] = await Promise.all([getProfile(), getSearchIndexData()]);

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`dark ${spaceGrotesk.variable} ${plusJakarta.variable} ${jetbrainsMono.variable} ${playfair.variable} ${newsreader.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <ThemeProvider>
          <LenisProvider>
            <CustomCursor />
            <Suspense fallback={<div className="h-16 border-b border-[var(--border-subtle)] bg-[var(--bg-primary)]/80" />}>
              <Navbar
                searchData={searchData}
                social={{
                  email: profile.email,
                  github_url: profile.github_url,
                  linkedin_url: profile.linkedin_url,
                  leetcode_url: profile.leetcode_url,
                }}
              />
            </Suspense>
            <main id="main-content" className="flex-1">
              <Suspense fallback={children}>
                <PageTransition>{children}</PageTransition>
              </Suspense>
            </main>
            <Footer profile={profile} />
            <Toaster position="bottom-right" richColors />
          </LenisProvider>
        </ThemeProvider>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}

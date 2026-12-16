import type { Metadata } from 'next';
import { Noto_Sans_JP, Plus_Jakarta_Sans, Shippori_Mincho } from 'next/font/google';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { SaveWarning } from '@/components/SaveWarning';
import { UserProgressProvider } from '@/components/UserProgressProvider';
import { getAllHacks } from '@/lib/hacks';
import './globals.css';

// 和文は分割配信されるため preload しない
const shippori = Shippori_Mincho({
  weight: ['600', '700'],
  subsets: ['latin'],
  variable: '--font-shippori',
  display: 'swap',
  preload: false,
});
const noto = Noto_Sans_JP({
  subsets: ['latin'],
  variable: '--font-noto',
  display: 'swap',
  preload: false,
});
const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-jakarta',
  display: 'swap',
});

export const metadata: Metadata = {
  title: { default: '暮らしの知恵帖 | 毎日使えるライフハック辞典', template: '%s | 暮らしの知恵帖' },
  description:
    '掃除、料理、収納、時短、節約、デジタルの実践的な工夫を、手順チェックリスト付きでまとめた辞典です。',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const slugs = getAllHacks().map((hack) => hack.slug);
  return (
    <html lang="ja" className={`${shippori.variable} ${noto.variable} ${jakarta.variable}`}>
      <body className="flex min-h-dvh flex-col antialiased">
        <UserProgressProvider>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded-sm focus:bg-card focus:px-4 focus:py-3 print:hidden"
          >
            本文へ移動
          </a>
          <SiteHeader slugs={slugs} />
          <SaveWarning />
          <main id="main" className="flex-1">
            {children}
          </main>
          <SiteFooter />
        </UserProgressProvider>
      </body>
    </html>
  );
}

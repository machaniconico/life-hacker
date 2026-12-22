import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { HackExplorer } from '@/components/hacks/HackExplorer';
import { container } from '@/components/ui';
import { sortHacks } from '@/lib/filter';
import { getHackSummaries } from '@/lib/hacks';

export const metadata: Metadata = { title: '辞典一覧' };

export default function HacksPage() {
  const hacks = sortHacks(getHackSummaries(), 'recommended');
  const tags = [...new Set(hacks.flatMap((hack) => hack.tags))].sort((a, b) => a.localeCompare(b, 'ja'));

  return (
    <div className={`${container} py-10`}>
      <h1 className="section-title font-serif text-3xl font-bold sm:text-4xl">辞典一覧</h1>
      <div aria-hidden="true" className="spectrum enter-photo mb-8 mt-4 h-1.5 print:hidden" />
      <Suspense
        fallback={
          // 静的 HTML と JavaScript 読込前にも全記事へ移動できるようにする
          <ul className="divide-y divide-line">
            {hacks.map((hack) => (
              <li key={hack.slug}>
                <Link href={`/hacks/${hack.slug}/`} className="flex min-h-11 items-center py-2">
                  {hack.title}
                </Link>
              </li>
            ))}
          </ul>
        }
      >
        <HackExplorer hacks={hacks} tags={tags} />
      </Suspense>
    </div>
  );
}

import type { Metadata } from 'next';
import { SavedNotebook } from '@/components/saved/SavedNotebook';
import { container } from '@/components/ui';
import { getHackSummaries } from '@/lib/hacks';

export const metadata: Metadata = { title: 'マイ手帖' };

export default function SavedPage() {
  return (
    <div className={`${container} py-10`}>
      <h1 className="section-title font-serif text-3xl font-bold sm:text-4xl">マイ手帖</h1>
      <div aria-hidden="true" className="spectrum enter-photo mb-8 mt-4 h-1.5 print:hidden" />
      <SavedNotebook hacks={getHackSummaries()} />
    </div>
  );
}

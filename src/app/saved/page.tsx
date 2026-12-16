import type { Metadata } from 'next';
import { SavedNotebook } from '@/components/saved/SavedNotebook';
import { container } from '@/components/ui';
import { getHackSummaries } from '@/lib/hacks';

export const metadata: Metadata = { title: 'マイ手帖' };

export default function SavedPage() {
  return (
    <div className={`${container} py-10`}>
      <h1 className="mb-8 font-serif text-3xl font-bold">マイ手帖</h1>
      <SavedNotebook hacks={getHackSummaries()} />
    </div>
  );
}

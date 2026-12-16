import { CategoryIcon } from '@/components/CategoryIcon';
import { CATEGORIES, DIFFICULTY_LABELS, type HackSummary } from '@/types/hack';

export function Duration({ minutes }: { minutes: number }) {
  return (
    <span>
      <span className="font-num font-semibold tabular-nums">{minutes}</span>分
    </span>
  );
}

export function HackMeta({ hack }: { hack: Pick<HackSummary, 'category' | 'durationMinutes' | 'difficulty'> }) {
  return (
    <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
      <span className="inline-flex items-center gap-1.5 text-accent">
        <CategoryIcon category={hack.category} />
        {CATEGORIES[hack.category].label}
      </span>
      <Duration minutes={hack.durationMinutes} />
      <span>{DIFFICULTY_LABELS[hack.difficulty]}</span>
    </p>
  );
}

'use client';

import { Bookmark, CircleCheck } from 'lucide-react';
import { useUserProgress } from '@/components/UserProgressProvider';
import { buttonPressed, buttonSecondary } from '@/components/ui';

interface Props {
  slug: string;
  title: string;
  /** true のときはアイコンのみ表示する */
  compact?: boolean;
}

export function BookmarkToggle({ slug, title, compact }: Props) {
  const { state, toggleBookmark } = useUserProgress();
  const pressed = state.bookmarks.includes(slug);
  return (
    <button
      type="button"
      aria-pressed={pressed}
      aria-label={compact ? `お気に入り: ${title}` : undefined}
      title={compact ? 'お気に入り' : undefined}
      onClick={() => toggleBookmark(slug)}
      className={`${pressed ? buttonPressed : buttonSecondary} ${compact ? 'w-11 !px-0' : ''}`}
    >
      <Bookmark aria-hidden="true" className="size-4" fill={pressed ? 'currentColor' : 'none'} />
      {compact ? null : 'お気に入り'}
    </button>
  );
}

export function CompletedToggle({ slug, title, compact }: Props) {
  const { state, toggleCompleted } = useUserProgress();
  const pressed = state.completed.includes(slug);
  return (
    <button
      type="button"
      aria-pressed={pressed}
      aria-label={compact ? `実践済み: ${title}` : undefined}
      title={compact ? '実践済み' : undefined}
      onClick={() => toggleCompleted(slug)}
      className={`${pressed ? buttonPressed : buttonSecondary} ${compact ? 'w-11 !px-0' : ''}`}
    >
      <CircleCheck aria-hidden="true" className="size-4" />
      {compact ? null : '実践済み'}
    </button>
  );
}

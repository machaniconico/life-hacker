import { Archive, CookingPot, Laptop, PiggyBank, SprayCan, Timer, type LucideIcon } from 'lucide-react';
import type { CategoryId } from '@/types/hack';

const ICONS: Record<CategoryId, LucideIcon> = {
  cleaning: SprayCan,
  cooking: CookingPot,
  storage: Archive,
  time: Timer,
  money: PiggyBank,
  digital: Laptop,
};

export function CategoryIcon({ category, className }: { category: CategoryId; className?: string }) {
  const Icon = ICONS[category];
  return <Icon aria-hidden="true" className={className ?? 'size-4'} />;
}
